import React from 'react';
import { FairyMood } from '../game/fairy';
import { FAIRY_NAME, LUMINA_POSES, RegionAtmosphereKind } from '../game/story';

interface FairyAvatarProps {
  mood?: FairyMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<FairyAvatarProps['size']>, string> = {
  sm: 'w-11 h-11 border-2',
  md: 'w-16 h-16 border-2',
  lg: 'w-24 h-24 border-[3px]',
  xl: 'w-32 h-32 border-4',
};

const MOOD_RING: Record<FairyMood, string> = {
  idle: 'border-[#F2C166] shadow-[0_8px_24px_rgba(242,193,102,0.35)]',
  happy: 'border-emerald-300 shadow-[0_8px_26px_rgba(52,211,153,0.45)]',
  surprised: 'border-amber-300 shadow-[0_8px_28px_rgba(251,191,36,0.55)]',
  worried: 'border-sky-300 shadow-[0_8px_24px_rgba(125,211,252,0.4)]',
  frustrated: 'border-fuchsia-300 shadow-[0_8px_24px_rgba(232,121,249,0.45)]',
  celebrate: 'border-yellow-200 shadow-[0_10px_32px_rgba(253,224,71,0.6)]',
  oops: 'border-rose-300 shadow-[0_8px_26px_rgba(251,113,133,0.5)]',
};

const MOOD_ANIM: Record<FairyMood, string> = {
  idle: 'animate-fairy-float',
  happy: 'animate-fairy-float',
  surprised: 'animate-fairy-bounce',
  worried: 'animate-fairy-wobble',
  frustrated: 'animate-fairy-wobble',
  celebrate: 'animate-fairy-bounce',
  oops: 'animate-fairy-wobble',
};

const MOOD_BADGE: Partial<Record<FairyMood, { glyph: string; bg: string; color: string }>> = {
  happy: { glyph: '✦', bg: 'bg-emerald-500', color: 'text-white' },
  surprised: { glyph: '!', bg: 'bg-amber-400', color: 'text-[#1A1204]' },
  worried: { glyph: '?', bg: 'bg-sky-400', color: 'text-[#072030]' },
  frustrated: { glyph: '~', bg: 'bg-fuchsia-500', color: 'text-white' },
  celebrate: { glyph: '★', bg: 'bg-yellow-300', color: 'text-[#1A1204]' },
  oops: { glyph: '!', bg: 'bg-rose-500', color: 'text-white' },
};

// Exact face crop framing for Lumina's 16:9 transparent RGBA cutouts inside a 1:1 circular avatar
const MOOD_POSE_FRAME: Record<FairyMood, { src: string; left: string; top: string }> = {
  idle: { src: LUMINA_POSES.happy, left: '-282%', top: '-42%' },
  happy: { src: LUMINA_POSES.happy, left: '-282%', top: '-42%' },
  celebrate: { src: LUMINA_POSES.happy, left: '-282%', top: '-42%' },
  surprised: { src: LUMINA_POSES.clumsy, left: '-289%', top: '-56%' },
  worried: { src: LUMINA_POSES.clumsy, left: '-289%', top: '-56%' },
  frustrated: { src: LUMINA_POSES.sad, left: '-292%', top: '-90%' },
  oops: { src: LUMINA_POSES.crying, left: '-286%', top: '-60%' },
};

export function FairyAvatar({ mood = 'idle', size = 'md', className = '' }: FairyAvatarProps) {
  const badge = MOOD_BADGE[mood];
  const pose = MOOD_POSE_FRAME[mood];
  const badgeSize =
    size === 'xl'
      ? 'w-8 h-8 text-sm -top-1 -right-1'
      : size === 'lg'
        ? 'w-6 h-6 text-xs -top-0.5 -right-0.5'
        : 'w-4 h-4 text-[9px] -top-0.5 -right-0.5';

  return (
    <div className={`relative inline-flex shrink-0 ${MOOD_ANIM[mood]} ${className}`}>
      <div
        className={`relative rounded-full overflow-hidden ${SIZE_MAP[size]} ${MOOD_RING[mood]}`}
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #5B2E7A 0%, #2C1844 62%, #140D22 100%)',
        }}
      >
        <img
          src={pose.src}
          alt={FAIRY_NAME}
          className="pointer-events-none absolute max-w-none h-[360%] w-auto select-none"
          style={{ left: pose.left, top: pose.top }}
        />
        {mood === 'oops' && (
          <div className="pointer-events-none absolute inset-0 bg-fuchsia-500/22 mix-blend-screen" />
        )}
        {mood === 'celebrate' && (
          <div className="pointer-events-none absolute inset-0 bg-amber-300/18 mix-blend-screen" />
        )}
      </div>
      {badge && (
        <span
          aria-hidden="true"
          className={`absolute ${badgeSize} rounded-full ${badge.bg} ${badge.color} font-display font-bold flex items-center justify-center border-2 border-[#0D1A24] shadow-md`}
        >
          {badge.glyph}
        </span>
      )}
    </div>
  );
}

interface FairyBannerProps {
  mood: FairyMood;
  text: string;
}

export function FairyBanner({ mood, text }: FairyBannerProps) {
  return (
    <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-[26] animate-modal-enter max-w-[92%] flex items-center gap-2 rounded-2xl bg-[#1F1727]/94 border-2 border-[#E6B86A]/70 px-2.5 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
      <FairyAvatar mood={mood} size="sm" />
      <div className="min-w-0 pr-1">
        <div className="text-[9px] font-extrabold uppercase tracking-wider text-amber-300 leading-none">
          {FAIRY_NAME}
        </div>
        <p className="text-[11px] font-bold text-[#FFF6E5] leading-snug mt-0.5 line-clamp-2">
          {text}
        </p>
      </div>
    </div>
  );
}

interface PotionVialIconProps {
  color: string;
  size?: number;
  locked?: boolean;
}

export function PotionVialIcon({ color, size = 34, locked = false }: PotionVialIconProps) {
  const fill = locked ? '#334155' : color;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Cork */}
      <rect x="14" y="3" width="8" height="4.5" rx="1.5" fill="#B47A44" stroke="#452811" strokeWidth="1.2" />
      {/* Glass Neck */}
      <path d="M13 7.5H23V12L20.5 14H15.5L13 12V7.5Z" fill="#E0F2FE" fillOpacity="0.32" stroke="#CBD5E1" strokeWidth="1.3" />
      {/* Round Flask */}
      <circle cx="18" cy="22.5" r="10.2" fill="#0F172A" fillOpacity="0.65" stroke={locked ? '#64748B' : '#E2E8F0'} strokeWidth="1.5" />
      {/* Liquid inside */}
      <path
        d="M9.6 22.8C11.4 20.4 14.5 24.4 18 22.2C21.5 20.0 24.4 23.2 26.4 21.8C26.7 27.2 22.9 31.2 18 31.2C13.0 31.2 9.4 27.4 9.6 22.8Z"
        fill={fill}
        fillOpacity={locked ? 0.45 : 0.92}
      />
      {/* Bubbles */}
      {!locked && (
        <>
          <circle cx="14.5" cy="26" r="1.4" fill="#FFFFFF" fillOpacity="0.72" />
          <circle cx="21.5" cy="25.2" r="1.0" fill="#FFFFFF" fillOpacity="0.6" />
          <circle cx="18.2" cy="18.8" r="1.1" fill={color} fillOpacity="0.85" />
        </>
      )}
      {/* Glass Highlight */}
      <path
        d="M12.2 19.2C11.4 20.6 11.2 22.2 11.5 23.6"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface RegionAtmosphereProps {
  kind: RegionAtmosphereKind;
  accentColor: string;
}

const MOTES = [
  { left: '8%', top: '14%', size: 5, dx: '12px', dy: '-18px', dur: '4.5s', delay: '0s' },
  { left: '88%', top: '18%', size: 6, dx: '-10px', dy: '-14px', dur: '5.1s', delay: '0.7s' },
  { left: '16%', top: '34%', size: 4, dx: '14px', dy: '-12px', dur: '4.2s', delay: '1.1s' },
  { left: '82%', top: '42%', size: 5, dx: '-12px', dy: '-16px', dur: '4.9s', delay: '0.4s' },
  { left: '6%', top: '64%', size: 6, dx: '10px', dy: '-20px', dur: '5.4s', delay: '1.6s' },
  { left: '91%', top: '68%', size: 4, dx: '-14px', dy: '-15px', dur: '4.6s', delay: '0.9s' },
  { left: '24%', top: '82%', size: 5, dx: '8px', dy: '-22px', dur: '5.2s', delay: '0.3s' },
  { left: '74%', top: '85%', size: 5, dx: '-10px', dy: '-18px', dur: '4.8s', delay: '1.4s' },
  { left: '46%', top: '10%', size: 4, dx: '6px', dy: '-10px', dur: '4.1s', delay: '0.5s' },
  { left: '60%', top: '90%', size: 6, dx: '10px', dy: '-24px', dur: '5.6s', delay: '1.9s' },
];

export function RegionAtmosphere({ kind, accentColor }: RegionAtmosphereProps) {
  const animClass =
    kind === 'snow'
      ? 'animate-snow-fall'
      : kind === 'embers'
        ? 'animate-ember-rise'
        : 'animate-mote-drift';

  const moteColor =
    kind === 'snow'
      ? '#E0F2FE'
      : kind === 'embers'
        ? '#FDBA74'
        : kind === 'crystals'
          ? '#F0ABFC'
          : kind === 'stars'
            ? '#FEF08A'
            : '#BEF264';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Subtle magical cauldron glow peeking from bottom corners */}
      <div
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-56 h-24 rounded-full blur-2xl opacity-25"
        style={{ backgroundColor: accentColor }}
      />
      {[0, 1, 2].map((b) => (
        <span
          key={`bub-${b}`}
          className="animate-cauldron-bubble absolute bottom-1 rounded-full border border-white/30"
          style={
            {
              left: `${42 + b * 8}%`,
              width: 7 + b * 2,
              height: 7 + b * 2,
              backgroundColor: `${accentColor}44`,
              '--dur': `${2.9 + b * 0.6}s`,
              animationDelay: `${b * 0.85}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {MOTES.map((m, idx) => (
        <span
          key={`mote-${idx}`}
          className={`absolute rounded-full ${animClass}`}
          style={
            {
              left: m.left,
              top: kind === 'snow' ? '0%' : kind === 'embers' ? '88%' : m.top,
              width: m.size,
              height: m.size,
              backgroundColor: moteColor,
              boxShadow: `0 0 ${m.size * 2}px ${moteColor}`,
              '--drift-x': m.dx,
              '--drift-y': m.dy,
              '--dur': m.dur,
              animationDelay: m.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
