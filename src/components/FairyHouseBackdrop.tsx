import React from 'react';

export const FAIRY_HOUSE_MENU_SRC =
  '/assets/aistudio/Facing_the_round_window_f6983c4f_e8c233d2.jpg';

interface FairyHouseBackdropProps {
  dimmed: boolean;
}

// Warm yellow fairy-light bulbs & hanging stars anchored across the ceiling arches and loft bunk
const FAIRY_LIGHTS = [
  { left: '4.6%', top: '12.6%', size: 28, dur: '3.4s', delay: '0s' },
  { left: '8.2%', top: '11.4%', size: 24, dur: '4.0s', delay: '1.1s' },
  { left: '17.4%', top: '12.8%', size: 36, dur: '3.1s', delay: '0.6s', star: true },
  { left: '19.4%', top: '4.4%', size: 24, dur: '3.9s', delay: '1.7s' },
  { left: '21.2%', top: '13.8%', size: 26, dur: '3.8s', delay: '1.2s' },
  { left: '26.0%', top: '22.8%', size: 28, dur: '3.5s', delay: '0.4s' },
  { left: '34.6%', top: '15.2%', size: 24, dur: '4.2s', delay: '2.1s' },
  { left: '37.0%', top: '14.8%', size: 28, dur: '4.1s', delay: '1.5s' },
  { left: '42.6%', top: '14.2%', size: 26, dur: '3.3s', delay: '0.9s' },
  { left: '46.4%', top: '14.0%', size: 40, dur: '2.9s', delay: '0.2s', star: true },
  { left: '48.6%', top: '6.2%', size: 28, dur: '3.9s', delay: '1.8s' },
  { left: '73.6%', top: '23.6%', size: 26, dur: '3.5s', delay: '0.7s' },
  { left: '75.5%', top: '21.2%', size: 24, dur: '4.0s', delay: '2.3s' },
  { left: '78.4%', top: '17.8%', size: 28, dur: '4.2s', delay: '1.1s' },
  { left: '84.4%', top: '10.6%', size: 30, dur: '3.1s', delay: '0.3s' },
  { left: '85.5%', top: '10.8%', size: 26, dur: '3.8s', delay: '1.9s' },
  { left: '88.6%', top: '13.0%', size: 26, dur: '3.7s', delay: '1.6s' },
  { left: '89.2%', top: '44.5%', size: 22, dur: '3.6s', delay: '0.5s' },
  { left: '92.6%', top: '45.5%', size: 22, dur: '4.0s', delay: '1.4s' },
];

// Gentle snowflakes falling outside the circular sky window
const WINDOW_SNOWFLAKES = [
  { left: '8%', size: 5.5, dur: '8.5s', delay: '-1.2s', sway: '14px', endX: '-6px' },
  { left: '16%', size: 3.5, dur: '11.2s', delay: '-4.8s', sway: '-12px', endX: '8px' },
  { left: '23%', size: 6, dur: '9.4s', delay: '-2.6s', sway: '16px', endX: '-10px' },
  { left: '31%', size: 4, dur: '10.6s', delay: '-6.4s', sway: '-10px', endX: '10px' },
  { left: '38%', size: 5, dur: '8.8s', delay: '-0.5s', sway: '12px', endX: '-8px' },
  { left: '44%', size: 3.5, dur: '12.0s', delay: '-8.1s', sway: '-14px', endX: '6px' },
  { left: '51%', size: 6.5, dur: '9.1s', delay: '-3.4s', sway: '18px', endX: '-6px' },
  { left: '58%', size: 4.5, dur: '10.2s', delay: '-5.9s', sway: '-12px', endX: '12px' },
  { left: '64%', size: 3.5, dur: '11.8s', delay: '-2.0s', sway: '10px', endX: '-10px' },
  { left: '71%', size: 5.5, dur: '8.9s', delay: '-7.2s', sway: '-16px', endX: '8px' },
  { left: '78%', size: 4.5, dur: '10.4s', delay: '-1.8s', sway: '14px', endX: '-8px' },
  { left: '85%', size: 6, dur: '9.6s', delay: '-4.3s', sway: '-12px', endX: '10px' },
  { left: '92%', size: 4, dur: '11.0s', delay: '-6.8s', sway: '10px', endX: '-6px' },
  { left: '28%', size: 3, dur: '12.6s', delay: '-9.4s', sway: '8px', endX: '-12px' },
  { left: '47%', size: 4, dur: '9.8s', delay: '-7.9s', sway: '-10px', endX: '10px' },
  { left: '67%', size: 5, dur: '8.4s', delay: '-0.9s', sway: '12px', endX: '-8px' },
  { left: '19%', size: 4.5, dur: '10.8s', delay: '-5.1s', sway: '-14px', endX: '6px' },
  { left: '81%', size: 3.5, dur: '11.5s', delay: '-3.1s', sway: '12px', endX: '-10px' },
];

// Volumetric golden sunbeams pouring diagonally out of the round window
const WINDOW_LIGHT_RAYS = [
  { left: '34%', top: '18%', width: '13%', height: '68%', rot: '-21deg', dur: '7.6s', delay: '0s', blur: 'blur-lg' },
  { left: '41.5%', top: '17%', width: '11%', height: '72%', rot: '-15deg', dur: '8.8s', delay: '1.4s', blur: 'blur-md' },
  { left: '49%', top: '19%', width: '10%', height: '66%', rot: '-9deg', dur: '8.2s', delay: '2.9s', blur: 'blur-lg' },
  { left: '38.5%', top: '20%', width: '6.5%', height: '66%', rot: '-18deg', dur: '6.8s', delay: '0.7s', blur: 'blur-md' },
];

const CAULDRON_BUBBLES = [
  { left: '11.4%', top: '66.5%', size: 9, dur: '2.9s', delay: '0s', dx: '-6px' },
  { left: '13.1%', top: '65.8%', size: 11, dur: '3.4s', delay: '0.7s', dx: '5px' },
  { left: '14.7%', top: '66.6%', size: 8, dur: '2.7s', delay: '1.4s', dx: '8px' },
  { left: '12.3%', top: '66.2%', size: 7, dur: '3.2s', delay: '1.9s', dx: '-4px' },
  { left: '15.4%', top: '66.9%', size: 10, dur: '3.6s', delay: '0.3s', dx: '4px' },
];

const CAULDRON_STEAM = [
  { left: '12.4%', top: '62%', width: '4.2%', height: '14%', dur: '5.2s', delay: '0s', dx: '-10px' },
  { left: '13.8%', top: '60%', width: '4.8%', height: '16%', dur: '5.8s', delay: '1.6s', dx: '12px' },
  { left: '11.5%', top: '63%', width: '3.8%', height: '13%', dur: '4.8s', delay: '3.1s', dx: '6px' },
];

const HEARTH_SPARKS = [
  { left: '11.8%', top: '85.5%', size: 4, dur: '2.5s', delay: '0s', dx: '-10px' },
  { left: '13.4%', top: '86.2%', size: 5, dur: '2.9s', delay: '0.6s', dx: '8px' },
  { left: '15.1%', top: '85.2%', size: 4, dur: '2.4s', delay: '1.2s', dx: '12px' },
  { left: '12.6%', top: '86.8%', size: 3.5, dur: '3.1s', delay: '1.7s', dx: '-6px' },
];

const SUNLIT_DUST = [
  { left: '38%', top: '34%', size: 5, dx: '12px', dy: '-14px', dur: '6.4s', delay: '0s' },
  { left: '45%', top: '46%', size: 4.5, dx: '-10px', dy: '-18px', dur: '7.2s', delay: '0.8s' },
  { left: '52%', top: '38%', size: 6, dx: '14px', dy: '-12px', dur: '6.8s', delay: '1.6s' },
  { left: '57%', top: '52%', size: 4, dx: '-12px', dy: '-16px', dur: '7.6s', delay: '2.2s' },
  { left: '42%', top: '58%', size: 5, dx: '10px', dy: '-14px', dur: '6.1s', delay: '1.1s' },
  { left: '50%', top: '61%', size: 4.5, dx: '-8px', dy: '-15px', dur: '6.9s', delay: '2.7s' },
  { left: '22%', top: '42%', size: 4, dx: '10px', dy: '-12px', dur: '7.4s', delay: '0.4s' },
  { left: '72%', top: '48%', size: 4, dx: '-10px', dy: '-14px', dur: '7.0s', delay: '1.9s' },
];

const POTION_SPARKLES = [
  { left: '7.6%', top: '39.8%', size: 13, color: '#F0ABFC', dur: '3.4s', delay: '0.3s' },
  { left: '7.9%', top: '23.4%', size: 11, color: '#86EFAC', dur: '4.0s', delay: '1.2s' },
  { left: '41.4%', top: '65.2%', size: 13, color: '#F5D0FE', dur: '3.6s', delay: '0.8s' },
  { left: '46.2%', top: '62.2%', size: 12, color: '#7DD3FC', dur: '4.2s', delay: '1.7s' },
  { left: '87.5%', top: '86.2%', size: 15, color: '#FEF08A', dur: '3.8s', delay: '0.5s' },
];

export function FairyHouseBackdrop({ dimmed }: FairyHouseBackdropProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#1B121E]"
      aria-hidden="true"
    >
      {/*
        Full 16:9 treehouse workshop stage scaled to 100% height.
        Ultra-slow 72s panoramic camera drift across the round sky window, bubbling cauldron, and warm loft.
      */}
      <div className="animate-fairy-house-pan absolute top-0 left-1/2 h-full aspect-[16/9]">
        {/* Base Illustrated Treehouse Workshop */}
        <img
          src={FAIRY_HOUSE_MENU_SRC}
          alt=""
          className="absolute inset-0 w-full h-full object-cover select-none"
        />

        {/* 1. Outside the Round Window — Falling Snowflakes, Drifting Clouds & Warm Sky Glow */}
        <div
          className="absolute rounded-full overflow-hidden"
          style={{ left: '36.2%', top: '15.2%', width: '26.6%', height: '46.2%' }}
        >
          {/* Soft drifting sky clouds */}
          <div
            className="animate-window-cloud absolute top-[18%] -left-[35%] w-[68%] h-[22%] rounded-full bg-white/30 blur-md mix-blend-screen"
            style={{ '--dur': '26s', animationDelay: '0s' } as React.CSSProperties}
          />
          <div
            className="animate-window-cloud absolute top-[54%] -left-[40%] w-[74%] h-[24%] rounded-full bg-amber-100/25 blur-lg mix-blend-screen"
            style={{ '--dur': '34s', animationDelay: '10s' } as React.CSSProperties}
          />

          {/* Gentle Snowflakes drifting outside the window */}
          {WINDOW_SNOWFLAKES.map((sf, i) => (
            <span
              key={`wsf-${i}`}
              className="animate-window-snow absolute top-0 rounded-full"
              style={
                {
                  left: sf.left,
                  width: sf.size,
                  height: sf.size,
                  background:
                    'radial-gradient(circle, rgba(255, 255, 255, 0.98) 0%, rgba(224, 242, 254, 0.85) 55%, rgba(255, 255, 255, 0) 100%)',
                  boxShadow: '0 0 6px rgba(255, 255, 255, 0.9)',
                  '--sway': sf.sway,
                  '--end-x': sf.endX,
                  '--dur': sf.dur,
                  animationDelay: sf.delay,
                } as React.CSSProperties
              }
            />
          ))}

          {/* Luminous daylight glow inside the round glass */}
          <div
            className="animate-sunbeam-breathe absolute inset-0 mix-blend-screen"
            style={{
              background:
                'radial-gradient(circle at 52% 42%, rgba(255, 251, 235, 0.42) 0%, rgba(254, 240, 138, 0.16) 52%, transparent 78%)',
            }}
          />
        </div>

        {/* 2. Volumetric Golden Light Rays streaming diagonally from the Round Window */}
        {WINDOW_LIGHT_RAYS.map((ray, i) => (
          <div
            key={`ray-${i}`}
            className={`animate-window-ray absolute mix-blend-screen ${ray.blur}`}
            style={
              {
                left: ray.left,
                top: ray.top,
                width: ray.width,
                height: ray.height,
                '--ray-rot': ray.rot,
                '--dur': ray.dur,
                animationDelay: ray.delay,
                background:
                  'linear-gradient(180deg, rgba(255, 252, 224, 0.68) 0%, rgba(254, 240, 138, 0.34) 40%, rgba(251, 191, 36, 0.12) 76%, transparent 100%)',
              } as React.CSSProperties
            }
          />
        ))}

        {/* 3. Crackling Hearth Firelight beneath the Cauldron */}
        <div
          className="animate-fire-flicker absolute rounded-full mix-blend-screen blur-xl"
          style={{
            left: '6.8%',
            top: '76%',
            width: '13.8%',
            height: '19%',
            background:
              'radial-gradient(ellipse at 50% 58%, rgba(254, 240, 138, 0.85) 0%, rgba(249, 115, 22, 0.58) 42%, rgba(220, 38, 38, 0.18) 72%, transparent 100%)',
          }}
        />
        {HEARTH_SPARKS.map((sp, i) => (
          <span
            key={`hs-${i}`}
            className="animate-cauldron-bubble-pop absolute rounded-full"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: sp.size,
                height: sp.size,
                backgroundColor: '#FDE047',
                boxShadow: '0 0 8px #F97316',
                '--dx': sp.dx,
                '--dur': sp.dur,
                animationDelay: sp.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* 4. Bubbling Purple Cauldron Glow, Rising Potion Bubbles & Swirling Steam */}
        <div
          className="animate-fire-flicker absolute rounded-full mix-blend-screen blur-lg"
          style={{
            left: '7.8%',
            top: '61.5%',
            width: '11.4%',
            height: '13.5%',
            animationDuration: '3.4s',
            background:
              'radial-gradient(ellipse at 50% 55%, rgba(240, 171, 252, 0.7) 0%, rgba(192, 132, 252, 0.4) 48%, transparent 80%)',
          }}
        />
        {CAULDRON_STEAM.map((st, i) => (
          <div
            key={`st-${i}`}
            className="animate-steam-rise absolute rounded-full blur-md mix-blend-screen"
            style={
              {
                left: st.left,
                top: st.top,
                width: st.width,
                height: st.height,
                background:
                  'radial-gradient(ellipse at 50% 60%, rgba(245, 208, 254, 0.54) 0%, rgba(192, 132, 252, 0.24) 55%, transparent 100%)',
                '--dx': st.dx,
                '--dur': st.dur,
                animationDelay: st.delay,
              } as React.CSSProperties
            }
          />
        ))}
        {CAULDRON_BUBBLES.map((b, i) => (
          <span
            key={`cb-${i}`}
            className="animate-cauldron-bubble-pop absolute rounded-full border border-fuchsia-100/80"
            style={
              {
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                background:
                  'radial-gradient(circle at 32% 30%, #FFFFFF 0%, #F0ABFC 45%, #A855F7 100%)',
                boxShadow: '0 0 10px rgba(232, 121, 249, 0.85)',
                '--dx': b.dx,
                '--dur': b.dur,
                animationDelay: b.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* 5. Warm Glowing Yellow Hanging Lanterns (Left & Right) */}
        <div
          className="animate-fire-flicker absolute rounded-full mix-blend-screen blur-lg"
          style={{
            left: '7.4%',
            top: '8.2%',
            width: '7.2%',
            height: '12.2%',
            animationDuration: '3.6s',
            background:
              'radial-gradient(circle, rgba(255, 253, 224, 0.95) 0%, rgba(253, 224, 71, 0.72) 34%, rgba(245, 158, 11, 0.34) 62%, transparent 84%)',
          }}
        />
        <div
          className="animate-fire-flicker absolute rounded-full mix-blend-screen blur-xl"
          style={{
            left: '87.6%',
            top: '12.6%',
            width: '11.2%',
            height: '18.5%',
            animationDuration: '3.9s',
            animationDelay: '0.8s',
            background:
              'radial-gradient(circle, rgba(255, 253, 224, 0.96) 0%, rgba(253, 224, 71, 0.74) 36%, rgba(251, 146, 60, 0.38) 64%, transparent 86%)',
          }}
        />

        {/* 6. Rich Glowing Yellow Fairy Lights & Hanging Stars */}
        {FAIRY_LIGHTS.map((fl, i) => (
          <React.Fragment key={`fl-${i}`}>
            {/* Soft warm yellow aura halo */}
            <span
              className="animate-fairy-bulb-twinkle absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
              style={
                {
                  left: fl.left,
                  top: fl.top,
                  width: fl.size,
                  height: fl.size,
                  background: fl.star
                    ? 'radial-gradient(circle, rgba(255, 255, 240, 1) 0%, rgba(254, 240, 138, 0.88) 32%, rgba(250, 204, 21, 0.42) 60%, transparent 82%)'
                    : 'radial-gradient(circle, rgba(255, 253, 228, 0.98) 0%, rgba(253, 224, 71, 0.78) 36%, rgba(245, 158, 11, 0.32) 64%, transparent 84%)',
                  '--dur': fl.dur,
                  animationDelay: fl.delay,
                } as React.CSSProperties
              }
            />
            {/* Crisp golden twinkle star glint on key hanging stars & bright bulbs */}
            {(fl.star || i % 3 === 0) && (
              <svg
                width={fl.star ? 18 : 11}
                height={fl.star ? 18 : 11}
                viewBox="-10 -10 20 20"
                className="animate-glint-twinkle absolute -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
                style={
                  {
                    left: fl.left,
                    top: fl.top,
                    '--dur': fl.dur,
                    animationDelay: fl.delay,
                  } as React.CSSProperties
                }
              >
                <path
                  d="M 0 -9 L 1.8 -1.8 L 9 0 L 1.8 1.8 L 0 9 L -1.8 1.8 L -9 0 L -1.8 -1.8 Z"
                  fill="#FEF9C3"
                />
              </svg>
            )}
          </React.Fragment>
        ))}

        {/* 7. Sparkling Potion Bottles & Star Rug Glints */}
        {POTION_SPARKLES.map((ps, i) => (
          <svg
            key={`ps-${i}`}
            width={ps.size}
            height={ps.size}
            viewBox="-10 -10 20 20"
            className="animate-glint-twinkle absolute -translate-x-1/2 -translate-y-1/2"
            style={
              {
                left: ps.left,
                top: ps.top,
                '--dur': ps.dur,
                animationDelay: ps.delay,
              } as React.CSSProperties
            }
          >
            <path
              d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z"
              fill={ps.color}
            />
          </svg>
        ))}

        {/* 8. Lazy Sunlit Magic Dust Motes floating through the Window Light Rays */}
        {SUNLIT_DUST.map((m, i) => (
          <span
            key={`dm-${i}`}
            className="animate-mote-drift absolute rounded-full"
            style={
              {
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                backgroundColor: '#FEF9C3',
                boxShadow: '0 0 10px rgba(254, 240, 138, 0.95)',
                '--drift-x': m.dx,
                '--drift-y': m.dy,
                '--dur': m.dur,
                animationDelay: m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Soft edge scrim keeping header/nav legible while letting the animated Fairy House shine */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: dimmed
            ? 'linear-gradient(180deg, rgba(14, 10, 22, 0.76) 0%, rgba(12, 10, 20, 0.82) 55%, rgba(10, 8, 18, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(16, 10, 24, 0.44) 0%, rgba(14, 10, 20, 0.04) 44%, rgba(14, 9, 20, 0.52) 100%)',
        }}
      />
    </div>
  );
}
