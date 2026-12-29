import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, ImageOff, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  CameraEasing,
  CameraFocus,
  InterludeEffect,
  InterludeProject,
  InterludeSlide,
  SlideSoundCue,
  TextBoxTheme,
} from '../game/interludes';

export interface InterludePlayerProps {
  project: InterludeProject;
  muted?: boolean;
  /** 'play' = full cutscene playback; 'preview' = editor controlled stage */
  mode?: 'play' | 'preview';
  /** Controlled slide index in preview mode */
  activeSlideIndex?: number;
  onActiveSlideChange?: (idx: number) => void;
  /** Whether timeline playback is active in preview mode */
  isPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Increment to restart animations & typewriter for the active slide */
  replayNonce?: number;
  /** Compact spacing for small mobile preview frames */
  compact?: boolean;
  /** Optional editor overlay selection & drag-to-move */
  selectedOverlayId?: string | null;
  onSelectOverlay?: (overlayId: string | null) => void;
  onMoveOverlay?: (overlayId: string, x: number, y: number) => void;
  /** Optional editor drag-to-reposition for the scene background image */
  onMoveSceneImage?: (x: number, y: number) => void;
  /** Optional preview scrubber time in seconds (when paused in editor) */
  previewTimeSec?: number | null;
  /** Reports live slide elapsed time in seconds while playing */
  onElapsedChange?: (sec: number) => void;
  onComplete?: () => void;
}

const THEME_STYLES: Record<
  TextBoxTheme,
  {
    panelBg: string;
    border: string;
    speaker: string;
    body: string;
    button: string;
  }
> = {
  workshop: {
    panelBg: 'bg-[#1A1228]',
    border: 'border-[#E6B86A]/75',
    speaker: 'text-amber-300',
    body: 'text-[#FFF6E5]',
    button: 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] shadow-[0_3px_0_#92400E]',
  },
  parchment: {
    panelBg: 'bg-[#2C1F14]',
    border: 'border-[#D9A760]/80',
    speaker: 'text-[#FDE68A]',
    body: 'text-[#FEF3C7]',
    button: 'bg-gradient-to-b from-[#F59E0B] to-[#D97706] text-[#1F1205] shadow-[0_3px_0_#78350F]',
  },
  starlight: {
    panelBg: 'bg-[#0F172A]',
    border: 'border-sky-300/60',
    speaker: 'text-sky-300',
    body: 'text-slate-100',
    button: 'bg-gradient-to-b from-sky-300 to-sky-500 text-[#082032] shadow-[0_3px_0_#0369A1]',
  },
  forest: {
    panelBg: 'bg-[#0E221A]',
    border: 'border-emerald-300/60',
    speaker: 'text-emerald-300',
    body: 'text-emerald-50',
    button: 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-[#052E16] shadow-[0_3px_0_#065F46]',
  },
};

const CAMERA_FOCUS_COORDS: Record<CameraFocus, { x: number; y: number }> = {
  center: { x: 50, y: 50 },
  top: { x: 50, y: 18 },
  bottom: { x: 50, y: 82 },
  left: { x: 20, y: 50 },
  right: { x: 80, y: 50 },
};

const CAMERA_EASING_CSS: Record<CameraEasing, string> = {
  smooth: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
  ease_out: 'cubic-bezier(0.16, 1, 0.3, 1)',
  ease_in: 'cubic-bezier(0.55, 0, 1, 0.45)',
  linear: 'linear',
};

const CAMERA_INTENSITY_PRESETS: Record<
  1 | 2 | 3,
  { scale: number; shiftPct: number; shakePx: number; pointerDepthPx: number; rotDeg: number }
> = {
  1: { scale: 1.12, shiftPct: 3, shakePx: 3, pointerDepthPx: 7, rotDeg: 1.6 },
  2: { scale: 1.24, shiftPct: 6, shakePx: 6, pointerDepthPx: 14, rotDeg: 2.8 },
  3: { scale: 1.42, shiftPct: 10, shakePx: 11, pointerDepthPx: 22, rotDeg: 4.5 },
};

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function playCue(cue: SlideSoundCue, muted: boolean): void {
  if (muted || cue === 'none') return;
  if (cue === 'rainbow') soundEngine.playRainbow();
  else if (cue === 'giggle') soundEngine.playFairyGiggle();
  else if (cue === 'bubble') soundEngine.playPotionBubble();
  else if (cue === 'bonus') soundEngine.playMeterBonus();
  else if (cue === 'victory') soundEngine.playVictory();
}

function computeEffectEnvelope(
  fx: InterludeEffect,
  timeSec: number,
  slideDuration: number
): { active: boolean; opacity: number } {
  const dur = Math.max(0.5, slideDuration);
  const start = Math.max(0, Math.min(dur, fx.startSec ?? 0));
  const hasEnd = typeof fx.endSec === 'number' && Number.isFinite(fx.endSec);
  const end = hasEnd ? Math.max(start, Math.min(dur, fx.endSec as number)) : dur;

  if (timeSec < start) return { active: false, opacity: 0 };
  if (hasEnd && timeSec >= end) return { active: false, opacity: 0 };

  const fadeIn = Math.max(0, Math.min(3, fx.fadeInSec ?? (start > 0 ? 0.35 : 0)));
  const fadeOut = Math.max(0, Math.min(3, fx.fadeOutSec ?? (hasEnd ? 0.35 : 0)));

  let op = 1;
  if (fadeIn > 0 && timeSec < start + fadeIn) {
    op = Math.min(op, Math.max(0, (timeSec - start) / fadeIn));
  }
  if (fadeOut > 0 && timeSec > end - fadeOut) {
    op = Math.min(op, Math.max(0, (end - timeSec) / fadeOut));
  }

  return { active: true, opacity: Number(op.toFixed(3)) };
}

interface FractalBoltSegment {
  d: string;
  coreWidth: number;
  glowWidth: number;
  opacity: number;
}

interface ProceduralLightningBolt {
  originXPct: number;
  delayRatio: number;
  durScale: number;
  segments: FractalBoltSegment[];
}

function subdivideLightningPoints(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  jitter: number,
  depth: number,
  seed: number
): Array<[number, number]> {
  if (depth <= 0) {
    return [
      [x0, y0],
      [x1, y1],
    ];
  }
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const offset = (seeded(seed) - 0.5) * 2 * jitter;
  const px = mx + nx * offset;
  const py = my + ny * offset * 0.35;

  const left = subdivideLightningPoints(x0, y0, px, py, jitter * 0.54, depth - 1, seed * 1.37 + 11.3);
  const right = subdivideLightningPoints(px, py, x1, y1, jitter * 0.54, depth - 1, seed * 1.91 + 29.7);
  return [...left.slice(0, -1), ...right];
}

function pointsToPath(pts: Array<[number, number]>): string {
  return pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' ');
}

function buildProceduralBolt(
  seed: number,
  startX: number,
  endX: number,
  endY: number,
  delayRatio: number,
  durScale: number
): ProceduralLightningBolt {
  const trunk = subdivideLightningPoints(startX, -6, endX, endY, 34, 5, seed + 3.1);
  const segments: FractalBoltSegment[] = [];

  // Split main channel into 4 tapered sections (hotter/wider at cloud base, razor-fine near tip)
  const chunkSize = Math.floor((trunk.length - 1) / 4);
  const trunkProfiles = [
    { coreWidth: 1.55, glowWidth: 5.4, opacity: 0.98 },
    { coreWidth: 1.2, glowWidth: 4.1, opacity: 0.94 },
    { coreWidth: 0.9, glowWidth: 3.0, opacity: 0.88 },
    { coreWidth: 0.62, glowWidth: 2.1, opacity: 0.78 },
  ];
  for (let c = 0; c < 4; c++) {
    const from = c * chunkSize;
    const to = c === 3 ? trunk.length : (c + 1) * chunkSize + 1;
    const slice = trunk.slice(from, to);
    if (slice.length >= 2) {
      segments.push({
        d: pointsToPath(slice),
        ...trunkProfiles[c],
      });
    }
  }

  // Organic branching forks + delicate secondary capillaries
  const branchCount = 5 + Math.floor(seeded(seed + 19.4) * 3); // 5..7 branches
  for (let b = 0; b < branchCount; b++) {
    const bs = seed + b * 41.7 + 101;
    const tIdx = Math.max(
      2,
      Math.min(trunk.length - 5, Math.floor((0.12 + seeded(bs + 1) * 0.66) * (trunk.length - 1)))
    );
    const [bx0, by0] = trunk[tIdx];
    const side = seeded(bs + 2) > 0.5 ? 1 : -1;
    const branchLen = 46 + seeded(bs + 3) * 84;
    const angle = (0.36 + seeded(bs + 4) * 0.52) * side; // downward-outward natural fork angle
    const bx1 = bx0 + Math.sin(angle) * branchLen;
    const by1 = by0 + Math.cos(angle) * branchLen;

    const branchPts = subdivideLightningPoints(bx0, by0, bx1, by1, branchLen * 0.16, 4, bs + 7);
    const mid = Math.floor(branchPts.length * 0.52);

    segments.push({
      d: pointsToPath(branchPts.slice(0, mid + 1)),
      coreWidth: 0.62,
      glowWidth: 2.2,
      opacity: Number((0.56 + seeded(bs + 9) * 0.24).toFixed(2)),
    });
    segments.push({
      d: pointsToPath(branchPts.slice(mid)),
      coreWidth: 0.36,
      glowWidth: 1.35,
      opacity: Number((0.34 + seeded(bs + 11) * 0.22).toFixed(2)),
    });

    // Tertiary micro-capillary off half of the primary branches
    if (seeded(bs + 13) > 0.35 && branchPts.length > 5) {
      const capIdx = Math.max(2, Math.floor(branchPts.length * (0.28 + seeded(bs + 15) * 0.36)));
      const [cx0, cy0] = branchPts[capIdx];
      const capLen = 22 + seeded(bs + 17) * 36;
      const capAngle = angle + (seeded(bs + 19) > 0.5 ? 0.38 : -0.32);
      const cx1 = cx0 + Math.sin(capAngle) * capLen;
      const cy1 = cy0 + Math.cos(capAngle) * capLen;
      const capPts = subdivideLightningPoints(cx0, cy0, cx1, cy1, capLen * 0.18, 3, bs + 23);
      segments.push({
        d: pointsToPath(capPts),
        coreWidth: 0.26,
        glowWidth: 0.95,
        opacity: Number((0.26 + seeded(bs + 25) * 0.22).toFixed(2)),
      });
    }
  }

  return {
    originXPct: Math.round((startX / 240) * 100),
    delayRatio,
    durScale,
    segments,
  };
}

export function EffectLayer({ effect, paused }: { effect: InterludeEffect; paused: boolean }) {
  const instanceUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const speedScale = effect.speed === 1 ? 1.35 : effect.speed === 3 ? 0.65 : 1;
  const count = effect.density === 1 ? 8 : effect.density === 3 ? 22 : 14;
  const playState: React.CSSProperties = paused ? { animationPlayState: 'paused' } : {};

  const items = useMemo(() => {
    const baseSeed = effect.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 17);
    return Array.from({ length: count }, (_, idx) => {
      const s = baseSeed + idx * 19.3;
      return {
        leftPct: Math.round(seeded(s + 1) * 94 + 3),
        topPct: Math.round(seeded(s + 2) * 86 + 6),
        size: 4 + Math.round(seeded(s + 3) * 8),
        swayPx: Math.round((seeded(s + 4) - 0.5) * 56),
        endPx: Math.round((seeded(s + 5) - 0.5) * 44),
        durSec: Number(((4.8 + seeded(s + 6) * 4.4) * speedScale).toFixed(2)),
        delaySec: Number((seeded(s + 7) * 5.2).toFixed(2)),
      };
    });
  }, [count, effect.id, speedScale]);

  const lightningBolts = useMemo(() => {
    if (effect.type !== 'lightning') return [];
    const baseSeed = effect.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 131);
    const boltCount = effect.density === 1 ? 1 : effect.density === 3 ? 3 : 2;
    const specs = [
      { startX: 68, endX: 46, endY: 315, delayRatio: 0.42, durScale: 1.0 },
      { startX: 176, endX: 196, endY: 295, delayRatio: 0.11, durScale: 1.24 },
      { startX: 122, endX: 102, endY: 345, delayRatio: 0.74, durScale: 0.89 },
    ];
    return specs.slice(0, boltCount).map((sp, idx) =>
      buildProceduralBolt(
        baseSeed + idx * 73.1,
        sp.startX,
        sp.endX,
        sp.endY,
        sp.delayRatio,
        sp.durScale
      )
    );
  }, [effect.density, effect.id, effect.type]);

  if (effect.type === 'sunbeams') {
    const beamCount = effect.density === 1 ? 2 : effect.density === 3 ? 4 : 3;
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: beamCount }, (_, i) => {
          const left = -8 + i * 26;
          const dur = (7.2 + i * 1.4) * speedScale;
          return (
            <div
              key={`${effect.id}-beam-${i}`}
              className="animate-window-ray absolute mix-blend-screen blur-lg"
              style={
                {
                  left: `${left}%`,
                  top: '-10%',
                  width: '32%',
                  height: '78%',
                  '--ray-rot': `${-22 + i * 5}deg`,
                  '--dur': `${dur.toFixed(2)}s`,
                  background: `linear-gradient(180deg, ${effect.color}70 0%, ${effect.color}28 52%, transparent 100%)`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    );
  }

  if (effect.type === 'glow') {
    const dur = (4.2 * speedScale).toFixed(2);
    const opacity = effect.density === 1 ? 0.24 : effect.density === 3 ? 0.48 : 0.36;
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center">
        <div
          className="animate-fairy-bulb-twinkle w-[84%] h-[58%] rounded-full blur-3xl mix-blend-screen"
          style={
            {
              background: `radial-gradient(circle, ${effect.color} 0%, transparent 72%)`,
              opacity,
              '--dur': `${dur}s`,
              ...playState,
            } as React.CSSProperties
          }
        />
      </div>
    );
  }

  if (effect.type === 'darken') {
    const targetOpacity = effect.density === 1 ? 0.4 : effect.density === 3 ? 0.84 : 0.62;
    const startOpacity = Math.max(0.08, Number((targetOpacity * 0.22).toFixed(2)));
    const durSec = effect.speed === 1 ? 5.2 : effect.speed === 3 ? 1.15 : 2.8;
    const tint = effect.color || '#070914';
    return (
      <div
        key={`${effect.id}-${effect.speed}-${effect.density}`}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-ie-darken absolute inset-0"
          style={
            {
              background: `radial-gradient(ellipse at 50% 44%, ${tint}B8 0%, ${tint}EB 62%, ${tint} 100%)`,
              '--dark-start': `${startOpacity}`,
              '--dark-end': `${targetOpacity}`,
              '--dur': `${durSec.toFixed(2)}s`,
              ...playState,
            } as React.CSSProperties
          }
        />
      </div>
    );
  }

  if (effect.type === 'rain') {
    const dropCount = effect.density === 1 ? 26 : effect.density === 3 ? 76 : 48;
    const baseDur = effect.speed === 1 ? 1.15 : effect.speed === 3 ? 0.46 : 0.76;
    const angleDeg = effect.speed === 3 ? 16 : effect.speed === 1 ? 8 : 12;
    const driftX = -Math.round(Math.tan((angleDeg * Math.PI) / 180) * 680);
    const baseSeed = effect.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 71);
    const rainColor = effect.color || '#BAE6FD';

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: dropCount }, (_, idx) => {
          const s = baseSeed + idx * 13.7;
          const depth = seeded(s + 1); // 0 = far, 1 = near
          const leftPct = Math.round(seeded(s + 2) * 132 - 8);
          const heightPx = Math.round(14 + depth * 24);
          const widthPx = depth > 0.72 ? 2 : 1;
          const dur = Number((baseDur * (1.28 - depth * 0.48)).toFixed(2));
          const delay = Number((seeded(s + 3) * dur * 1.4).toFixed(2));
          const op = Number((0.28 + depth * 0.56).toFixed(2));

          return (
            <span
              key={`${effect.id}-rn-${idx}`}
              className="animate-ie-rain absolute top-0 rounded-full"
              style={
                {
                  left: `${leftPct}%`,
                  width: `${widthPx}px`,
                  height: `${heightPx}px`,
                  background: `linear-gradient(180deg, transparent 0%, ${rainColor}55 38%, ${rainColor}EE 100%)`,
                  '--rain-angle': `${angleDeg}deg`,
                  '--rain-dx': `${driftX}px`,
                  '--rain-op': `${op}`,
                  '--dur': `${dur}s`,
                  animationDelay: `-${delay}s`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    );
  }

  if (effect.type === 'lightning') {
    const flashPeak = effect.density === 1 ? 0.36 : effect.density === 3 ? 0.72 : 0.54;
    const cycleDur = effect.speed === 1 ? 6.8 : effect.speed === 3 ? 2.8 : 4.6;
    const boltColor = effect.color || '#DBEAFE';
    const filterId = `ie-lt-glow-${instanceUid}-${effect.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {lightningBolts.map((bolt, idx) => {
          const dur = Number((cycleDur * bolt.durScale).toFixed(2));
          const negDelay = Number((dur * bolt.delayRatio).toFixed(2));
          return (
            <React.Fragment key={`${effect.id}-lt-${idx}`}>
              {/* Subtle global storm ambient bounce */}
              <div
                className="animate-ie-lightning-flash absolute inset-0 mix-blend-screen"
                style={
                  {
                    background: `radial-gradient(ellipse 95% 65% at ${bolt.originXPct}% 0%, ${boltColor}CC 0%, ${boltColor}42 36%, ${boltColor}12 72%, transparent 100%)`,
                    '--flash-peak': `${flashPeak}`,
                    '--dur': `${dur}s`,
                    animationDelay: `-${negDelay}s`,
                    ...playState,
                  } as React.CSSProperties
                }
              />
              {/* Intense cloud-canopy core bloom where bolt erupts */}
              <div
                className="animate-ie-lightning-bolt absolute inset-x-0 top-[-6%] h-[34%] mix-blend-screen blur-xl"
                style={
                  {
                    background: `radial-gradient(ellipse 38% 68% at ${bolt.originXPct}% 18%, #FFFFFFEE 0%, ${boltColor}99 34%, transparent 78%)`,
                    '--dur': `${dur}s`,
                    animationDelay: `-${negDelay}s`,
                    ...playState,
                  } as React.CSSProperties
                }
              />
              {/* Photorealistic fractal tapered plasma bolt */}
              <svg
                viewBox="0 0 240 420"
                preserveAspectRatio="xMidYMin slice"
                className="animate-ie-lightning-bolt absolute inset-0 w-full h-full mix-blend-screen"
                style={
                  {
                    '--dur': `${dur}s`,
                    animationDelay: `-${negDelay}s`,
                    ...playState,
                  } as React.CSSProperties
                }
              >
                <defs>
                  <filter
                    id={`${filterId}-${idx}`}
                    x="-35%"
                    y="-15%"
                    width="170%"
                    height="130%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="wideGlow" />
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2.1" result="tightGlow" />
                    <feMerge>
                      <feMergeNode in="wideGlow" />
                      <feMergeNode in="tightGlow" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Atmospheric ionized corona */}
                <g filter={`url(#${filterId}-${idx})`}>
                  {bolt.segments.map((seg, sIdx) => (
                    <path
                      key={`g-${sIdx}`}
                      d={seg.d}
                      fill="none"
                      stroke={boltColor}
                      strokeWidth={seg.glowWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={Number((seg.opacity * 0.72).toFixed(2))}
                    />
                  ))}
                </g>

                {/* Razor-sharp incandescent white plasma core */}
                <g>
                  {bolt.segments.map((seg, sIdx) => (
                    <path
                      key={`c-${sIdx}`}
                      d={seg.d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={seg.coreWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={seg.opacity}
                    />
                  ))}
                </g>
              </svg>
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((it, idx) => {
        if (effect.type === 'snow') {
          const r = Math.max(3, Math.round(it.size * 0.65));
          return (
            <span
              key={`${effect.id}-sn-${idx}`}
              className="animate-snow-fall absolute rounded-full"
              style={
                {
                  left: `${it.leftPct}%`,
                  top: '-12px',
                  width: r,
                  height: r,
                  backgroundColor: effect.color,
                  boxShadow: `0 0 8px ${effect.color}`,
                  '--drift-x': `${it.swayPx}px`,
                  '--dur': `${(it.durSec * 1.15).toFixed(2)}s`,
                  animationDelay: `-${it.delaySec}s`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect.type === 'petals') {
          return (
            <span
              key={`${effect.id}-pt-${idx}`}
              className="animate-ie-petal absolute"
              style={
                {
                  left: `${it.leftPct}%`,
                  top: '-16px',
                  width: it.size + 2,
                  height: Math.max(5, Math.round((it.size + 2) * 0.62)),
                  borderRadius: '80% 10% 80% 10%',
                  backgroundColor: effect.color,
                  boxShadow: `0 0 6px ${effect.color}88`,
                  '--sway-x': `${it.swayPx}px`,
                  '--end-x': `${it.endPx}px`,
                  '--dur': `${(it.durSec * 1.2).toFixed(2)}s`,
                  animationDelay: `-${it.delaySec}s`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect.type === 'sparkles') {
          const sz = it.size + 5;
          return (
            <svg
              key={`${effect.id}-sp-${idx}`}
              width={sz}
              height={sz}
              viewBox="-10 -10 20 20"
              className="animate-glint-twinkle absolute mix-blend-screen"
              style={
                {
                  left: `${it.leftPct}%`,
                  top: `${it.topPct}%`,
                  '--dur': `${Math.max(1.8, it.durSec * 0.55).toFixed(2)}s`,
                  animationDelay: `-${it.delaySec}s`,
                  ...playState,
                } as React.CSSProperties
              }
            >
              <path
                d="M 0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z"
                fill={effect.color}
              />
            </svg>
          );
        }

        if (effect.type === 'fireflies') {
          const r = Math.max(4, Math.round(it.size * 0.72));
          return (
            <span
              key={`${effect.id}-ff-${idx}`}
              className="animate-ember-rise absolute rounded-full"
              style={
                {
                  left: `${it.leftPct}%`,
                  bottom: '-10px',
                  width: r,
                  height: r,
                  backgroundColor: effect.color,
                  boxShadow: `0 0 10px ${effect.color}, 0 0 4px #FFFFFF`,
                  '--drift-x': `${it.swayPx}px`,
                  '--dur': `${it.durSec}s`,
                  animationDelay: `-${it.delaySec}s`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect.type === 'bubbles') {
          const sz = it.size + 4;
          return (
            <span
              key={`${effect.id}-bb-${idx}`}
              className="animate-ie-bubble absolute rounded-full border"
              style={
                {
                  left: `${it.leftPct}%`,
                  bottom: '-14px',
                  width: sz,
                  height: sz,
                  borderColor: `${effect.color}CC`,
                  background: `radial-gradient(circle at 30% 30%, #FFFFFFCC, ${effect.color}44 65%, transparent)`,
                  '--drift-x': `${it.swayPx}px`,
                  '--dur': `${(it.durSec * 1.1).toFixed(2)}s`,
                  animationDelay: `-${it.delaySec}s`,
                  ...playState,
                } as React.CSSProperties
              }
            />
          );
        }

        // 'dust'
        const r = Math.max(3, Math.round(it.size * 0.55));
        return (
          <span
            key={`${effect.id}-dt-${idx}`}
            className="animate-mote-drift absolute rounded-full"
            style={
              {
                left: `${it.leftPct}%`,
                top: `${it.topPct}%`,
                width: r,
                height: r,
                backgroundColor: effect.color,
                boxShadow: `0 0 8px ${effect.color}`,
                '--drift-x': `${Math.round(it.swayPx * 0.45)}px`,
                '--drift-y': `${-10 - Math.round(it.size * 1.4)}px`,
                '--dur': `${it.durSec}s`,
                animationDelay: `-${it.delaySec}s`,
                ...playState,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

export function InterludePlayer({
  project,
  muted = false,
  mode = 'play',
  activeSlideIndex,
  onActiveSlideChange,
  isPlaying: controlledPlaying,
  onPlayingChange,
  replayNonce = 0,
  compact = false,
  selectedOverlayId = null,
  onSelectOverlay,
  onMoveOverlay,
  onMoveSceneImage,
  previewTimeSec = null,
  onElapsedChange,
  onComplete,
}: InterludePlayerProps) {
  const slides = project.slides;
  const [internalIndex, setInternalIndex] = useState(0);
  const [internalPlaying, setInternalPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [pointerTilt, setPointerTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const elapsedSecRef = useRef(0);
  const draggingOverlayRef = useRef<{
    id: string;
    pointerId: number;
  } | null>(null);
  const draggingSceneRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPosX: number;
    startPosY: number;
    moved: boolean;
  } | null>(null);

  const slideIndex =
    mode === 'preview' && typeof activeSlideIndex === 'number'
      ? Math.max(0, Math.min(slides.length - 1, activeSlideIndex))
      : Math.max(0, Math.min(slides.length - 1, internalIndex));

  const playing =
    mode === 'preview' && typeof controlledPlaying === 'boolean'
      ? controlledPlaying
      : internalPlaying;

  const slide: InterludeSlide | undefined = slides[slideIndex];
  const theme = THEME_STYLES[project.textBoxTheme] ?? THEME_STYLES.workshop;
  const isLastSlide = slideIndex >= slides.length - 1;

  const setSlideIndex = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, next));
      if (mode === 'preview' && onActiveSlideChange) {
        onActiveSlideChange(clamped);
      } else {
        setInternalIndex(clamped);
      }
    },
    [mode, onActiveSlideChange, slides.length]
  );

  const finishWithFade = useCallback(() => {
    if (mode !== 'play' || exiting) return;
    setExiting(true);
    window.setTimeout(() => onComplete?.(), 320);
  }, [exiting, mode, onComplete]);

  // Reset per-slide timer, typewriter, parallax tilt & sound cue whenever slide or replayNonce changes
  useEffect(() => {
    if (!slide) return;
    elapsedSecRef.current = 0;
    setElapsedSec(0);
    onElapsedChange?.(0);
    setImgError(false);
    setPointerTilt({ x: 0, y: 0 });
    // In play mode or when actively playing/replaying, animate typewriter from 0;
    // when just browsing slides paused in editor, show full text immediately if replayNonce === 0
    const shouldTypeFromStart =
      slide.textAnimation === 'typewriter' && (mode === 'play' || playing || replayNonce > 0);
    setVisibleChars(shouldTypeFromStart ? 0 : slide.text.length);
    if (mode === 'play' || playing) {
      playCue(slide.soundCue, muted);
    }
  }, [mode, muted, onElapsedChange, playing, replayNonce, slide?.id, slideIndex]);

  // Reset pointer tilt if camera switches away from parallax_25d
  useEffect(() => {
    if (slide?.cameraMotion !== 'parallax_25d') {
      setPointerTilt({ x: 0, y: 0 });
    }
  }, [slide?.cameraMotion]);

  // Keep edited text visible immediately while typing in the Editor inspector
  useEffect(() => {
    if (!slide) return;
    if (slide.textAnimation !== 'typewriter') {
      setVisibleChars(slide.text.length);
    } else if (mode === 'preview' && !playing && visibleChars > 0 && visibleChars !== slide.text.length) {
      setVisibleChars(slide.text.length);
    } else if (visibleChars > slide.text.length) {
      setVisibleChars(slide.text.length);
    }
  }, [mode, playing, slide?.text, slide?.textAnimation, visibleChars]);

  const isTyping =
    !!slide && slide.textAnimation === 'typewriter' && visibleChars < slide.text.length;

  // Typewriter reveal runs in play mode AND in editor preview so user always sees the text appear
  useEffect(() => {
    if (!slide || !isTyping) return;
    const id = window.setTimeout(() => {
      setVisibleChars((c) => Math.min(slide.text.length, c + 1));
    }, 24);
    return () => window.clearTimeout(id);
  }, [isTyping, slide, visibleChars]);

  // Slide duration progress timer & auto-advance (always ticks when playing so timed effects execute)
  useEffect(() => {
    if (!slide || !playing) return;
    const duration = Math.max(1, slide.durationSec);
    const shouldAdvance = mode === 'play' ? project.autoAdvance : true;

    const stepMs = 50;
    const id = window.setInterval(() => {
      const next = Math.min(duration, elapsedSecRef.current + stepMs / 1000);
      elapsedSecRef.current = next;
      setElapsedSec(next);
      onElapsedChange?.(next);
      if (next >= duration) {
        window.clearInterval(id);
        if (!shouldAdvance) return;
        if (slideIndex < slides.length - 1) {
          setSlideIndex(slideIndex + 1);
        } else if (mode === 'play') {
          finishWithFade();
        } else {
          onPlayingChange?.(false);
          setInternalPlaying(false);
        }
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [
    finishWithFade,
    mode,
    onElapsedChange,
    onPlayingChange,
    playing,
    project.autoAdvance,
    setSlideIndex,
    slide,
    slideIndex,
    slides.length,
  ]);

  const handleAdvance = useCallback(() => {
    if (!slide) return;
    if (isTyping) {
      setVisibleChars(slide.text.length);
      return;
    }
    if (!isLastSlide) {
      setSlideIndex(slideIndex + 1);
    } else if (mode === 'play') {
      finishWithFade();
    } else {
      setSlideIndex(0);
    }
  }, [finishWithFade, isLastSlide, isTyping, mode, setSlideIndex, slide, slideIndex]);

  // Drag overlay directly on stage when in preview mode
  const handleOverlayPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, overlayId: string) => {
      if (mode !== 'preview' || !onMoveOverlay) return;
      e.stopPropagation();
      onSelectOverlay?.(overlayId);
      draggingOverlayRef.current = { id: overlayId, pointerId: e.pointerId };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    },
    [mode, onMoveOverlay, onSelectOverlay]
  );

  const handleOverlayPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = draggingOverlayRef.current;
      const stage = stageRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !stage || !onMoveOverlay) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = Math.round(Math.max(-25, Math.min(125, ((e.clientX - rect.left) / rect.width) * 100)));
      const y = Math.round(Math.max(-25, Math.min(125, ((e.clientY - rect.top) / rect.height) * 100)));
      onMoveOverlay(drag.id, x, y);
    },
    [onMoveOverlay]
  );

  const handleOverlayPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = draggingOverlayRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    draggingOverlayRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release failure
    }
  }, []);

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (mode !== 'preview' || !onMoveSceneImage || draggingOverlayRef.current || !slide) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const startPosX =
        typeof slide.imagePosX === 'number' && Number.isFinite(slide.imagePosX)
          ? slide.imagePosX
          : 0;
      const startPosY =
        typeof slide.imagePosY === 'number' && Number.isFinite(slide.imagePosY)
          ? slide.imagePosY
          : 0;
      draggingSceneRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startPosX,
        startPosY,
        moved: false,
      };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    },
    [mode, onMoveSceneImage, slide]
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const sceneDrag = draggingSceneRef.current;
      if (sceneDrag && sceneDrag.pointerId === e.pointerId && onMoveSceneImage) {
        const dxPx = e.clientX - sceneDrag.startClientX;
        const dyPx = e.clientY - sceneDrag.startClientY;
        if (!sceneDrag.moved && Math.hypot(dxPx, dyPx) > 2) {
          sceneDrag.moved = true;
        }
        const dxPct = (dxPx / rect.width) * 100;
        const dyPct = (dyPx / rect.height) * 100;
        const nextX = Math.round(Math.max(-60, Math.min(60, sceneDrag.startPosX + dxPct)));
        const nextY = Math.round(Math.max(-60, Math.min(60, sceneDrag.startPosY + dyPct)));
        onMoveSceneImage(nextX, nextY);
        return;
      }

      if (slide?.cameraMotion !== 'parallax_25d' || draggingOverlayRef.current) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      setPointerTilt({ x: nx, y: ny });
    },
    [onMoveSceneImage, slide?.cameraMotion]
  );

  const handleStagePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const sceneDrag = draggingSceneRef.current;
    if (!sceneDrag || sceneDrag.pointerId !== e.pointerId) return;
    draggingSceneRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release failure
    }
  }, []);

  const handleStagePointerLeave = useCallback(() => {
    setPointerTilt({ x: 0, y: 0 });
  }, []);

  if (!slide) {
    return (
      <div className="w-full h-full bg-[#120D1B] flex items-center justify-center text-xs text-slate-400">
        Sem cenas neste interlúdio.
      </div>
    );
  }

  const transitionClass = slide.transition !== 'none' ? `ie-tr-${slide.transition}` : '';
  const camClass = slide.cameraMotion !== 'none' ? `ie-cam-${slide.cameraMotion}` : '';
  const isParallax = slide.cameraMotion === 'parallax_25d';
  const camIntensity: 1 | 2 | 3 =
    slide.cameraIntensity === 1 || slide.cameraIntensity === 3 ? slide.cameraIntensity : 2;
  const camPreset = CAMERA_INTENSITY_PRESETS[camIntensity];
  const camFocus: CameraFocus = slide.cameraFocus ?? 'center';
  const defaultFocus = CAMERA_FOCUS_COORDS[camFocus];
  const focusX =
    typeof slide.cameraFocusX === 'number' ? Math.max(0, Math.min(100, slide.cameraFocusX)) : defaultFocus.x;
  const focusY =
    typeof slide.cameraFocusY === 'number' ? Math.max(0, Math.min(100, slide.cameraFocusY)) : defaultFocus.y;
  const camOrigin = `${focusX}% ${focusY}%`;

  const zoomStart =
    typeof slide.cameraZoomStart === 'number'
      ? Math.max(1, Math.min(2, slide.cameraZoomStart))
      : 1;
  const zoomMaxRaw =
    typeof slide.cameraZoomMax === 'number'
      ? Math.max(1.05, Math.min(2.5, slide.cameraZoomMax))
      : camPreset.scale;
  const zoomMax = Math.max(zoomStart + 0.04, zoomMaxRaw);
  const panPct =
    typeof slide.cameraPanPct === 'number'
      ? Math.max(1, Math.min(22, slide.cameraPanPct))
      : camPreset.shiftPct;
  // Auto-ensure enough scale during pans/parallax/orbit so no black borders ever appear
  const minCoverScale = 1 + (panPct * 2.15) / 100;
  const panScale = Number(Math.max(zoomMax, minCoverScale).toFixed(3));
  const kbStart = Number(Math.max(zoomStart, 1 + (panPct * 1.55) / 100).toFixed(3));
  const kbEnd = Number(Math.max(zoomMax, kbStart + 0.14).toFixed(3));
  const dollyStart = Number(Math.max(zoomStart, 1.06).toFixed(3));
  const camSpeed =
    typeof slide.cameraSpeed === 'number'
      ? Math.max(0.4, Math.min(2.5, slide.cameraSpeed))
      : 1;
  const camDelaySec =
    typeof slide.cameraDelaySec === 'number'
      ? Math.max(0, Math.min(4, slide.cameraDelaySec))
      : 0;
  const camEasingKey: CameraEasing = slide.cameraEasing ?? 'smooth';
  const camEaseCss = CAMERA_EASING_CSS[camEasingKey];
  const camLoop = Boolean(slide.cameraLoop);

  const baseCamDur = isParallax
    ? Math.max(4.5, Math.min(11, slide.durationSec * 1.15))
    : slide.cameraMotion === 'orbit'
      ? Math.max(5.5, slide.durationSec * 1.3)
      : Math.max(2, slide.durationSec);
  const camDurSec = Math.max(0.8, baseCamDur / camSpeed);
  const shakeDurSec = Math.max(0.28, 0.65 / camSpeed);
  const pointerDepthPx = Math.round(camPreset.pointerDepthPx * (panPct / Math.max(1, camPreset.shiftPct)));

  const effectiveTimeSec =
    mode === 'preview' && !playing && typeof previewTimeSec === 'number'
      ? Math.max(0, Math.min(slide.durationSec, previewTimeSec))
      : elapsedSec;
  const progressPct = Math.min(100, (effectiveTimeSec / Math.max(1, slide.durationSec)) * 100);
  const animKey = `${slide.id}-${replayNonce}`;
  const camAnimKey = [
    animKey,
    slide.cameraMotion,
    camIntensity,
    focusX,
    focusY,
    zoomStart.toFixed(2),
    zoomMax.toFixed(2),
    panPct,
    camSpeed.toFixed(2),
    camDelaySec.toFixed(1),
    camEasingKey,
    camLoop ? 1 : 0,
  ].join('-');
  const isBelowLayout = project.textBoxLayout === 'below';

  const dialogueContent = (
    <div
      onClick={handleAdvance}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAdvance();
        }
      }}
      className={`w-full cursor-pointer transition-colors ${
        isBelowLayout
          ? `${theme.panelBg} border-t-2 ${theme.border} ${
              compact ? 'px-2.5 py-2 min-h-[82px]' : 'px-4 py-3.5 min-h-[146px]'
            } flex flex-col justify-between`
          : `rounded-2xl ${theme.panelBg}/90 backdrop-blur-md border-2 ${theme.border} ${
              compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
            } shadow-[0_14px_34px_rgba(0,0,0,0.68)]`
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <div
            className={`inline-flex items-center gap-1 font-extrabold tracking-wide ${theme.speaker} ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            {slide.speaker.trim() ? (
              <>
                <Sparkles className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} opacity-85 shrink-0`} />
                <span className="truncate">{slide.speaker}</span>
              </>
            ) : (
              <span className="opacity-65">Cena {slideIndex + 1}</span>
            )}
          </div>
          <span className="text-[10px] font-bold text-white/55 tabular-nums shrink-0">
            {slideIndex + 1}/{slides.length}
          </span>
        </div>

        <p
          key={`txt-${animKey}-${slide.textAnimation}`}
          className={`font-semibold leading-snug ${theme.body} ${
            compact ? 'text-[10.5px] line-clamp-3' : 'text-[13px] leading-relaxed'
          } ${slide.textAnimation === 'fade_up' ? 'animate-intro-slide-1' : ''}`}
          style={{
            animationDelay: slide.textAnimation === 'fade_up' ? '0.08s' : undefined,
            minHeight: compact ? '38px' : isBelowLayout ? '60px' : '46px',
          }}
        >
          {slide.text.slice(0, visibleChars)}
          {isTyping && (
            <span className="inline-block w-1.5 h-3 ml-0.5 align-middle bg-amber-300 animate-pulse" />
          )}
        </p>
      </div>

      {!compact && (
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold text-white/45 tabular-nums">
            {project.autoAdvance ? `${slide.durationSec.toFixed(1)}s` : 'Toque para avançar'}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-display text-xs font-bold whitespace-nowrap ${theme.button}`}
          >
            <span>
              {isTyping
                ? 'Ler tudo'
                : isLastSlide
                  ? mode === 'play'
                    ? 'Começar'
                    : 'Rever'
                  : 'Continuar'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      )}
    </div>
  );

  // In editor preview mode, always let visual animations run so newly added effects & overlays are visible immediately
  const visualPaused = mode === 'play' ? !playing : false;

  const cameraCssVars = {
    '--cam-dur': `${camDurSec.toFixed(2)}s`,
    '--cam-shake-dur': `${shakeDurSec.toFixed(2)}s`,
    '--cam-delay': `${camDelaySec.toFixed(1)}s`,
    '--cam-ease': camEaseCss,
    '--cam-scale-start': `${zoomStart.toFixed(2)}`,
    '--cam-scale': `${zoomMax.toFixed(2)}`,
    '--cam-pan-scale': `${panScale}`,
    '--cam-kb-start': `${kbStart}`,
    '--cam-kb-end': `${kbEnd}`,
    '--cam-dolly-start': `${dollyStart}`,
    '--cam-shift': `${panPct}%`,
    '--cam-rot': `${camPreset.rotDeg}deg`,
    '--cam-shake': `${Math.max(2, Math.round(panPct * 1.1))}px`,
    '--cam-iter': camLoop ? 'infinite' : slide.cameraMotion === 'shake' ? '2' : '1',
    '--cam-dir': camLoop ? 'alternate' : 'normal',
    transformOrigin: camOrigin,
    animationPlayState: visualPaused ? 'paused' : 'running',
  } as React.CSSProperties;

  const bgPointerShift: React.CSSProperties | undefined = isParallax
    ? {
        transform: `translate3d(${(-pointerTilt.x * pointerDepthPx).toFixed(1)}px, ${(-pointerTilt.y * pointerDepthPx * 0.7).toFixed(1)}px, 0)`,
        transition: 'transform 220ms ease-out',
      }
    : undefined;

  const midPointerShift: React.CSSProperties | undefined = isParallax
    ? {
        transform: `translate3d(${(pointerTilt.x * pointerDepthPx * 0.45).toFixed(1)}px, ${(pointerTilt.y * pointerDepthPx * 0.35).toFixed(1)}px, 0)`,
        transition: 'transform 220ms ease-out',
      }
    : undefined;

  const fgPointerShift: React.CSSProperties | undefined = isParallax
    ? {
        transform: `translate3d(${(pointerTilt.x * pointerDepthPx * 1.15).toFixed(1)}px, ${(pointerTilt.y * pointerDepthPx * 0.85).toFixed(1)}px, 0)`,
        transition: 'transform 220ms ease-out',
      }
    : undefined;

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col bg-[#110B19] select-none transition-opacity duration-300 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top Story Progress Bars */}
      {project.showProgressBar && slides.length > 0 && (
        <div className="pointer-events-none absolute top-2 inset-x-2.5 z-30 flex items-center gap-1">
          {slides.map((s, idx) => {
            const fill = idx < slideIndex ? 100 : idx === slideIndex ? progressPct : 0;
            return (
              <div
                key={s.id}
                className="flex-1 h-1 rounded-full bg-black/45 overflow-hidden border border-white/15"
              >
                <div
                  className="h-full bg-amber-300 transition-[width] duration-75"
                  style={{ width: `${fill}%` }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Top-right Skip button in live play mode */}
      {mode === 'play' && (
        <button
          onClick={finishWithFade}
          className="absolute top-4 right-3 z-30 px-2.5 py-1.5 rounded-xl bg-[#160F24]/78 hover:bg-[#23183A]/92 backdrop-blur-md border border-[#E6B86A]/45 text-[11px] font-bold text-[#FCEFD5] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          aria-label="Saltar introdução"
        >
          <span>Saltar</span>
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Visual Stage (Top region in 'below' layout, or Full-bleed in 'overlay' layout) */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onPointerLeave={handleStagePointerLeave}
        onClick={() => {
          if (mode === 'preview') onSelectOverlay?.(null);
        }}
        className={`relative flex-1 min-h-0 w-full overflow-hidden bg-[#0E0A16] ${
          mode === 'preview' && onMoveSceneImage ? 'cursor-grab active:cursor-grabbing touch-none' : ''
        }`}
      >
        <div key={animKey} className={`absolute inset-0 ${transitionClass}`}>
          {/* Layer 1 (Back): Scene Image with Camera Motion & Parallax Depth */}
          <div className="absolute inset-0" style={bgPointerShift}>
            <div key={camAnimKey} className={`absolute inset-0 ${camClass}`} style={cameraCssVars}>
              {slide.imageSrc && !imgError ? (
                <img
                  src={slide.imageSrc}
                  alt={slide.speaker || `Cena ${slideIndex + 1}`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setImgError(true)}
                  style={
                    (slide.imagePosX ?? 0) !== 0 ||
                    (slide.imagePosY ?? 0) !== 0 ||
                    (slide.imageScale ?? 1) !== 1
                      ? {
                          transform: `translate3d(${Math.max(-100, Math.min(100, slide.imagePosX ?? 0))}%, ${Math.max(-100, Math.min(100, slide.imagePosY ?? 0))}%, 0) scale(${Math.max(0.5, Math.min(2.5, slide.imageScale ?? 1))})`,
                          transformOrigin: '50% 50%',
                        }
                      : undefined
                  }
                  className={`w-full h-full select-none ${
                    slide.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                  }`}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-[#1E1433] to-[#110C1D] flex flex-col items-center justify-center gap-2 text-slate-400">
                  <ImageOff className="w-8 h-8 opacity-60" />
                  <span className="text-xs font-semibold">Sem imagem nesta cena</span>
                </div>
              )}
            </div>
          </div>

          {/* Layer 2 (Mid): Custom Atmospheric Effects with Mid-depth Parallax */}
          <div className="pointer-events-none absolute inset-0" style={midPointerShift}>
            <div
              key={isParallax ? `mid-${camAnimKey}` : 'mid-static'}
              className={`absolute inset-0 ${isParallax ? 'ie-cam-parallax-mid' : ''}`}
              style={isParallax ? cameraCssVars : undefined}
            >
              {[...slide.effects]
                .sort((a, b) => {
                  const rank = (t: InterludeEffect['type']) =>
                    t === 'darken' ? 0 : t === 'lightning' ? 2 : 1;
                  return rank(a.type) - rank(b.type);
                })
                .map((fx) => {
                  const env = computeEffectEnvelope(fx, effectiveTimeSec, slide.durationSec);
                  if (!env.active) return null;
                  return (
                    <div
                      key={fx.id}
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: env.opacity,
                        transition: playing ? 'opacity 60ms linear' : undefined,
                      }}
                    >
                      <EffectLayer effect={fx} paused={visualPaused} />
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Layer 3 (Front): Appearing Overlay Image Layers with Foreground Parallax */}
          <div className="pointer-events-none absolute inset-0 z-20" style={fgPointerShift}>
            <div
              key={isParallax ? `fg-${camAnimKey}` : 'fg-static'}
              className={`absolute inset-0 ${isParallax ? 'ie-cam-parallax-fg' : ''}`}
              style={isParallax ? cameraCssVars : undefined}
            >
              {slide.overlays.map((ov) => {
                const isSelected = mode === 'preview' && selectedOverlayId === ov.id;
                const entryClass = `ie-ov-${ov.entryAnim}`;
                const idleClass = ov.idleAnim !== 'none' ? `ie-ov-idle-${ov.idleAnim}` : '';

                const rotateYDeg = ov.rotateY ?? 0;
                const scaleX = ov.flipX ? -1 : 1;
                const scaleY = ov.flipY ? -1 : 1;

                return (
                  <div
                    key={`${ov.id}-${replayNonce}`}
                    onPointerDown={(e) => handleOverlayPointerDown(e, ov.id)}
                    onPointerMove={handleOverlayPointerMove}
                    onPointerUp={handleOverlayPointerUp}
                    onPointerCancel={handleOverlayPointerUp}
                    style={{
                      left: `${ov.x}%`,
                      top: `${ov.y}%`,
                      width: `${ov.widthPct}%`,
                      transform: `translate(-50%, -50%) perspective(900px) rotateY(${rotateYDeg}deg) rotate(${ov.rotation}deg) scale(${scaleX}, ${scaleY})`,
                      opacity: ov.opacity,
                    }}
                    className={`absolute ${
                      mode === 'preview'
                        ? 'pointer-events-auto cursor-grab active:cursor-grabbing'
                        : 'pointer-events-none'
                    }`}
                  >
                    <div
                      className={entryClass}
                      style={
                        {
                          '--ov-delay': `${ov.entryDelaySec}s`,
                          '--ov-dur': `${ov.entryDurationSec}s`,
                          animationPlayState: visualPaused ? 'paused' : 'running',
                        } as React.CSSProperties
                      }
                    >
                      <div
                        className={`${idleClass} relative rounded-xl transition-shadow ${
                          isSelected
                            ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-black/40'
                            : ''
                        }`}
                        style={{
                          animationPlayState: visualPaused ? 'paused' : 'running',
                        }}
                      >
                        <img
                          src={ov.imageSrc}
                          alt={ov.label}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-full h-auto object-contain select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Overlay Dialogue Layout */}
        {!isBelowLayout && (
          <div className="absolute inset-x-0 bottom-0 z-30 p-3 pb-3.5 bg-gradient-to-t from-[#09060F]/92 via-[#09060F]/45 to-transparent">
            {dialogueContent}
          </div>
        )}
      </div>

      {/* Dedicated Text Box Below the Image */}
      {isBelowLayout && <div className="relative z-30 shrink-0">{dialogueContent}</div>}
    </div>
  );
}
