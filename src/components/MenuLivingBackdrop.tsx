import React from 'react';
import { StoryChapter } from '../game/story';

interface MenuLivingBackdropProps {
  chapter: StoryChapter;
  dimmed: boolean;
}

const LEAVES = [
  { left: '12%', dur: '10.2s', delay: '0s', sway: '44px', end: '-16px', size: 22, fill: '#4ADE80' },
  { left: '38%', dur: '11.6s', delay: '2.1s', sway: '-36px', end: '22px', size: 18, fill: '#86EFAC' },
  { left: '66%', dur: '9.4s', delay: '4.3s', sway: '34px', end: '-24px', size: 24, fill: '#A3E635' },
  { left: '84%', dur: '12.2s', delay: '1.2s', sway: '-46px', end: '14px', size: 17, fill: '#34D399' },
  { left: '24%', dur: '10.8s', delay: '6.2s', sway: '30px', end: '10px', size: 19, fill: '#BEF264' },
];

const WATER_RIPPLES = [
  { top: '66%', left: '8%', width: '48%', dur: '5.2s', delay: '0s' },
  { top: '73%', left: '34%', width: '56%', dur: '6.1s', delay: '1.1s' },
  { top: '80%', left: '14%', width: '62%', dur: '4.8s', delay: '2.2s' },
  { top: '87%', left: '28%', width: '52%', dur: '5.7s', delay: '0.7s' },
];

const SNOWFLAKES = [
  { left: '9%', dur: '7.2s', delay: '0s', dx: '22px', size: 14 },
  { left: '26%', dur: '8.6s', delay: '1.5s', dx: '-18px', size: 10 },
  { left: '44%', dur: '6.9s', delay: '3.1s', dx: '16px', size: 13 },
  { left: '62%', dur: '9.2s', delay: '0.8s', dx: '-24px', size: 11 },
  { left: '78%', dur: '7.8s', delay: '2.4s', dx: '18px', size: 15 },
  { left: '90%', dur: '8.4s', delay: '4.2s', dx: '-14px', size: 9 },
];

const EMBERS = [
  { left: '14%', dur: '4.6s', delay: '0s', dx: '22px', size: 7, color: '#FDE047' },
  { left: '30%', dur: '5.5s', delay: '1.1s', dx: '-18px', size: 5, color: '#FB923C' },
  { left: '52%', dur: '4.2s', delay: '2.3s', dx: '16px', size: 8, color: '#FDBA74' },
  { left: '68%', dur: '5.9s', delay: '0.6s', dx: '-24px', size: 6, color: '#F97316' },
  { left: '83%', dur: '4.9s', delay: '1.9s', dx: '14px', size: 5, color: '#FEF08A' },
  { left: '42%', dur: '6.1s', delay: '3.0s', dx: '-12px', size: 6, color: '#FB7185' },
];

const GLINTS = [
  { left: '16%', top: '24%', dur: '3.4s', delay: '0s', size: 14 },
  { left: '78%', top: '20%', dur: '4.1s', delay: '0.9s', size: 16 },
  { left: '28%', top: '52%', dur: '3.8s', delay: '1.7s', size: 12 },
  { left: '84%', top: '58%', dur: '3.2s', delay: '0.4s', size: 15 },
  { left: '54%', top: '32%', dur: '4.4s', delay: '2.2s', size: 11 },
];

export function MenuLivingBackdrop({ chapter, dimmed }: MenuLivingBackdropProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: chapter.fallbackGradient }}
      aria-hidden="true"
    >
      {/* Subtle animated camera pan/zoom on the dedicated scenic menu illustration */}
      <img
        key={chapter.id}
        src={chapter.menuBgImage}
        alt=""
        referrerPolicy="no-referrer"
        className="animate-menu-camera absolute inset-0 w-full h-full object-cover"
      />

      {/* Sector-Specific Living Environmental Layers */}
      {chapter.id === 'forest' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Soft dappled sunbeams filtering through the canopy */}
          <div
            className="animate-sunbeam-breathe absolute -top-12 left-[14%] w-24 h-[78%] blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(254, 240, 138, 0.36) 0%, rgba(74, 222, 128, 0.12) 60%, transparent 100%)',
            }}
          />
          <div
            className="animate-sunbeam-breathe absolute -top-10 right-[18%] w-20 h-[70%] blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(190, 242, 100, 0.32) 0%, rgba(74, 222, 128, 0.08) 65%, transparent 100%)',
              animationDelay: '2.5s',
            }}
          />

          {/* Gentle forest stream water glints at bottom */}
          {WATER_RIPPLES.slice(2).map((r, i) => (
            <svg
              key={`fr-${i}`}
              viewBox="0 0 180 18"
              className="animate-water-shimmer absolute"
              style={
                {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: 14,
                  '--dur': r.dur,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 4 9 Q 45 2 90 9 T 176 9"
                fill="none"
                stroke="#A7F3D0"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          ))}

          {/* Falling & swaying enchanted leaves */}
          {LEAVES.map((leaf, i) => (
            <svg
              key={`leaf-${i}`}
              width={leaf.size}
              height={leaf.size}
              viewBox="-14 -14 28 28"
              className="animate-leaf-glide absolute top-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
              style={
                {
                  left: leaf.left,
                  '--dur': leaf.dur,
                  '--sway-x': leaf.sway,
                  '--end-x': leaf.end,
                  animationDelay: leaf.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M -9 6 C -11 -4 -3 -12 10 -10 C 11 2 3 10 -9 6 Z"
                fill={leaf.fill}
                stroke="#064E3B"
                strokeWidth="1.4"
              />
              <path d="M -7 4 Q 1 -2 8 -8" fill="none" stroke="#FEF9C3" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          ))}

          {/* Lazy glowing fireflies */}
          {GLINTS.slice(0, 4).map((g, i) => (
            <span
              key={`ff-${i}`}
              className="animate-mote-drift absolute rounded-full"
              style={
                {
                  left: g.left,
                  top: g.top,
                  width: 6,
                  height: 6,
                  backgroundColor: '#FEF08A',
                  boxShadow: '0 0 12px #BEF264',
                  '--drift-x': i % 2 === 0 ? '18px' : '-16px',
                  '--drift-y': '-20px',
                  '--dur': `${4.6 + i * 0.7}s`,
                  animationDelay: g.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {chapter.id === 'crystal' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Subterranean luminous river water shimmer */}
          {WATER_RIPPLES.map((r, i) => (
            <svg
              key={`cr-${i}`}
              viewBox="0 0 180 20"
              className="animate-water-shimmer absolute"
              style={
                {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: 16,
                  '--dur': r.dur,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 4 10 Q 45 2 90 10 T 176 10"
                fill="none"
                stroke={i % 2 === 0 ? '#67E8F9' : '#F0ABFC'}
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.72"
              />
            </svg>
          ))}
          {/* Twinkling prismatic crystal glints */}
          {GLINTS.map((g, i) => (
            <svg
              key={`cg-${i}`}
              width={g.size}
              height={g.size}
              viewBox="-10 -10 20 20"
              className="animate-glint-twinkle absolute"
              style={
                {
                  left: g.left,
                  top: g.top,
                  '--dur': g.dur,
                  animationDelay: g.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z"
                fill={i % 2 === 0 ? '#F5D0FE' : '#BAE6FD'}
              />
            </svg>
          ))}
        </div>
      )}

      {chapter.id === 'sanctuary' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Gently swaying northern aurora ribbons */}
          <div
            className="animate-aurora-sway absolute top-6 -left-8 w-[120%] h-28 blur-2xl"
            style={
              {
                background:
                  'linear-gradient(90deg, transparent 5%, rgba(56, 189, 248, 0.35) 35%, rgba(52, 211, 153, 0.36) 65%, transparent 95%)',
                '--dur': '9s',
              } as React.CSSProperties
            }
          />
          {/* Frozen lake surface ice-water shimmer */}
          {WATER_RIPPLES.slice(1).map((r, i) => (
            <svg
              key={`sr-${i}`}
              viewBox="0 0 180 18"
              className="animate-water-shimmer absolute"
              style={
                {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: 14,
                  '--dur': r.dur,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 6 9 Q 50 4 95 9 T 174 9"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.62"
              />
            </svg>
          ))}
          {/* Drifting crystalline snowflakes */}
          {SNOWFLAKES.map((sf, i) => (
            <svg
              key={`sf-${i}`}
              width={sf.size}
              height={sf.size}
              viewBox="-10 -10 20 20"
              className="animate-snow-fall absolute top-0"
              style={
                {
                  left: sf.left,
                  '--drift-x': sf.dx,
                  '--dur': sf.dur,
                  animationDelay: sf.delay,
                } as React.CSSProperties
              }
            >
              <g stroke="#E0F2FE" strokeWidth="1.6" strokeLinecap="round">
                <line x1="0" y1="-7" x2="0" y2="7" />
                <line x1="-6" y1="-3.5" x2="6" y2="3.5" />
                <line x1="-6" y1="3.5" x2="6" y2="-3.5" />
              </g>
            </svg>
          ))}
        </div>
      )}

      {chapter.id === 'foundry' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Warm pulsing lava shimmer along the bottom */}
          <div
            className="animate-water-shimmer absolute bottom-0 left-[-10%] w-[120%] h-36 blur-2xl"
            style={
              {
                background:
                  'radial-gradient(ellipse at 50% 90%, rgba(251, 146, 60, 0.45) 0%, rgba(239, 68, 68, 0.2) 55%, transparent 80%)',
                '--dur': '4.6s',
              } as React.CSSProperties
            }
          />
          {/* Rising fiery embers */}
          {EMBERS.map((em, i) => (
            <span
              key={`em-${i}`}
              className="animate-ember-rise absolute bottom-6 rounded-full"
              style={
                {
                  left: em.left,
                  width: em.size,
                  height: em.size,
                  backgroundColor: em.color,
                  boxShadow: `0 0 ${em.size * 2.2}px ${em.color}`,
                  '--drift-x': em.dx,
                  '--dur': em.dur,
                  animationDelay: em.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {chapter.id === 'citadel' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Slowly drifting translucent sky-island clouds */}
          <div
            className="animate-cloud-drift absolute top-[18%] left-0 w-44 h-12 rounded-full bg-white/30 blur-xl"
            style={{ '--dur': '24s', animationDelay: '0s' } as React.CSSProperties}
          />
          <div
            className="animate-cloud-drift absolute top-[44%] left-0 w-56 h-14 rounded-full bg-sky-100/25 blur-xl"
            style={{ '--dur': '29s', animationDelay: '8s' } as React.CSSProperties}
          />
          {/* Floating waterfall mist / starlight glints */}
          {WATER_RIPPLES.slice(1, 3).map((r, i) => (
            <svg
              key={`wr-${i}`}
              viewBox="0 0 180 18"
              className="animate-water-shimmer absolute"
              style={
                {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: 14,
                  '--dur': r.dur,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 8 9 Q 52 3 94 9 T 172 9"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          ))}
          {GLINTS.map((g, i) => (
            <svg
              key={`st-${i}`}
              width={g.size}
              height={g.size}
              viewBox="-10 -10 20 20"
              className="animate-glint-twinkle absolute"
              style={
                {
                  left: g.left,
                  top: g.top,
                  '--dur': g.dur,
                  animationDelay: g.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z"
                fill="#FEF08A"
              />
            </svg>
          ))}
        </div>
      )}

      {chapter.id === 'volcano' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* Deep crimson-gold magma pulse from the caldera floor */}
          <div
            className="animate-water-shimmer absolute bottom-0 left-[-12%] w-[124%] h-44 blur-2xl"
            style={
              {
                background:
                  'radial-gradient(ellipse at 50% 92%, rgba(249, 115, 22, 0.56) 0%, rgba(220, 38, 38, 0.34) 50%, transparent 82%)',
                '--dur': '3.8s',
              } as React.CSSProperties
            }
          />
          {/* Glowing lava river shimmer streaks */}
          {WATER_RIPPLES.slice(1).map((r, i) => (
            <svg
              key={`vr-${i}`}
              viewBox="0 0 180 18"
              className="animate-water-shimmer absolute"
              style={
                {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: 15,
                  '--dur': r.dur,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M 6 9 Q 48 2 92 9 T 174 9"
                fill="none"
                stroke={i % 2 === 0 ? '#FDBA74' : '#FDE047'}
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.68"
              />
            </svg>
          ))}
          {/* Intense rising volcanic embers & ash sparks */}
          {EMBERS.map((em, i) => (
            <span
              key={`vem-${i}`}
              className="animate-ember-rise absolute bottom-4 rounded-full"
              style={
                {
                  left: em.left,
                  width: em.size + 1,
                  height: em.size + 1,
                  backgroundColor: em.color,
                  boxShadow: `0 0 ${em.size * 2.6}px ${em.color}`,
                  '--drift-x': em.dx,
                  '--dur': `${parseFloat(em.dur) * 0.82}s`,
                  animationDelay: em.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Controlled contrast scrim keeping the living illustration vivid on TITLE and crisp on sub-tabs */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: dimmed
            ? 'linear-gradient(180deg, rgba(7, 15, 22, 0.78) 0%, rgba(7, 15, 22, 0.84) 55%, rgba(6, 13, 19, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(8, 16, 26, 0.34) 0%, rgba(8, 16, 26, 0.14) 50%, rgba(7, 14, 22, 0.72) 100%)',
        }}
      />
    </div>
  );
}
