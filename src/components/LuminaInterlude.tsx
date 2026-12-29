import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { FAIRY_NAME } from '../game/story';

interface LuminaInterludeProps {
  muted: boolean;
  onComplete: () => void;
}

// Pixel-aligned 9:16 (756x1344) painted layers provided for Lumina's Welcome Scene
const SCENE_BG = '/assets/aistudio/Recreate_image_without_desk_81c7c43a__1__00a28b80.jpg';

type LuminaSpriteKey =
  | 'lean_idle'
  | 'lean_blink'
  | 'gesture_smile'
  | 'gesture_talk'
  | 'wave_hat';

// Each transparent PNG includes the grounded wooden desk so Lumina's hands rest naturally on it
const LUMINA_FRAMES: Record<LuminaSpriteKey, string> = {
  lean_idle: '/assets/aistudio/Remover_fundo_fada_secretaria_098f0a46_9443141b.png',
  lean_blink: '/assets/aistudio/Create_image_with_closed_eyes_1b5c897c_76798c8b.png',
  gesture_smile: '/assets/aistudio/Recriar_imagem_com_bra_o_levantado_76ade4a0_e12bd104.png',
  gesture_talk: '/assets/aistudio/Person_talking_with_open_mouth_b846a010_4f056bda.png',
  wave_hat: '/assets/aistudio/Recreate_image_with_desk_0b339144_53aa2c5d.png',
};

const FRAME_KEYS: LuminaSpriteKey[] = [
  'lean_idle',
  'lean_blink',
  'gesture_smile',
  'gesture_talk',
  'wave_hat',
];

interface DialogueStep {
  id: number;
  mood: 'wave' | 'shy' | 'explain' | 'ready';
  text: string;
  ctaLabel: string;
}

const WELCOME_STEPS: readonly DialogueStep[] = [
  {
    id: 0,
    mood: 'wave',
    text: 'Olá! Ainda bem que chegaste! Sou a Fada Lumina — bem-vindo à minha oficina mágica!',
    ctaLabel: 'Continuar',
  },
  {
    id: 1,
    mood: 'shy',
    text: 'Ehehe... confesso que sou um bocadinho atrapalhada e aceitei pedidos de poções de todo o reino de uma só vez!',
    ctaLabel: 'Continuar',
  },
  {
    id: 2,
    mood: 'explain',
    text: 'Preciso mesmo da tua ajuda para recolher as essências mágicas — folhas, cogumelos, cristais, orvalho e flores — pelos vários reinos!',
    ctaLabel: 'Continuar',
  },
  {
    id: 3,
    mood: 'ready',
    text: 'Com a tua estratégia e o meu caldeirão, vamos preparar todas as poções! Vamos começar esta aventura?',
    ctaLabel: 'Ajudar a Lumina!',
  },
];

const WORKSHOP_DUST = [
  { left: '14%', top: '26%', size: 4, dx: '12px', dy: '-16px', dur: '5.6s', delay: '0s' },
  { left: '28%', top: '38%', size: 5, dx: '10px', dy: '-14px', dur: '6.2s', delay: '1.1s' },
  { left: '42%', top: '22%', size: 3.5, dx: '-8px', dy: '-18px', dur: '5.8s', delay: '2.0s' },
  { left: '66%', top: '30%', size: 4.5, dx: '-10px', dy: '-14px', dur: '6.6s', delay: '0.6s' },
  { left: '80%', top: '44%', size: 4, dx: '-12px', dy: '-16px', dur: '5.4s', delay: '1.7s' },
  { left: '22%', top: '52%', size: 4, dx: '14px', dy: '-12px', dur: '6.0s', delay: '2.5s' },
];

export function LuminaInterlude({ muted, onComplete }: LuminaInterludeProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [activeFrame, setActiveFrame] = useState<LuminaSpriteKey>('wave_hat');
  const [exiting, setExiting] = useState(false);

  const step = WELCOME_STEPS[stepIdx];
  const isTyping = visibleChars < step.text.length;

  // Typewriter text reveal synced with Lumina's lip-sync
  useEffect(() => {
    setVisibleChars(0);
    if (!muted) {
      if (stepIdx === 0) soundEngine.playRainbow();
      else if (stepIdx === 1) soundEngine.playFairyGiggle();
      else if (stepIdx === 2) soundEngine.playPotionBubble();
      else soundEngine.playMeterBonus();
    }
  }, [muted, stepIdx]);

  useEffect(() => {
    if (!isTyping) return;
    const id = window.setTimeout(() => {
      setVisibleChars((c) => Math.min(step.text.length, c + 1));
    }, 24);
    return () => window.clearTimeout(id);
  }, [isTyping, step.text.length, visibleChars]);

  // Frame-accurate sprite acting engine using the 5 grounded desk-integrated poses
  useEffect(() => {
    let tick = 0;

    // Immediate opening expression for each dialogue beat
    if (step.mood === 'wave') {
      setActiveFrame('wave_hat');
    } else if (step.mood === 'shy') {
      setActiveFrame('lean_blink');
    } else {
      setActiveFrame('gesture_talk');
    }

    const intervalMs = isTyping ? 210 : 350;
    const id = window.setInterval(() => {
      tick += 1;

      if (isTyping) {
        if (step.mood === 'wave') {
          // Cheerful hello: waving & tipping hat, then warmly gesturing & talking
          const seq: LuminaSpriteKey[] = [
            'wave_hat',
            'wave_hat',
            'wave_hat',
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'gesture_smile',
            'wave_hat',
            'wave_hat',
          ];
          setActiveFrame(seq[tick % seq.length]);
        } else if (step.mood === 'shy') {
          // Clumsy confession: leaning on the desk with bashful closed-eye smile + gesturing while talking
          const seq: LuminaSpriteKey[] = [
            'lean_blink',
            'lean_blink',
            'lean_idle',
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'lean_idle',
            'lean_blink',
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'lean_blink',
          ];
          setActiveFrame(seq[tick % seq.length]);
        } else if (step.mood === 'explain') {
          // Expressive explanation: crisp lip-sync with right arm raised gesturing + brief natural blink
          const seq: LuminaSpriteKey[] = [
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'gesture_talk',
            'gesture_smile',
            'lean_idle',
            'lean_blink',
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
          ];
          setActiveFrame(seq[tick % seq.length]);
        } else {
          // Enthusiastic invitation to start the adventure: gesturing into joyful wave & hat tip
          const seq: LuminaSpriteKey[] = [
            'gesture_talk',
            'gesture_smile',
            'gesture_talk',
            'gesture_smile',
            'wave_hat',
            'wave_hat',
            'gesture_talk',
            'gesture_smile',
            'wave_hat',
            'wave_hat',
          ];
          setActiveFrame(seq[tick % seq.length]);
        }
      } else {
        // Resting loop after finishing the line: poised pose with crisp natural blinks
        if (step.mood === 'wave' || step.mood === 'ready') {
          const rest: LuminaSpriteKey[] = [
            'wave_hat',
            'wave_hat',
            'wave_hat',
            'wave_hat',
            'gesture_smile',
            'lean_idle',
            'lean_blink',
            'lean_idle',
            'wave_hat',
            'wave_hat',
          ];
          setActiveFrame(rest[tick % rest.length]);
        } else if (step.mood === 'shy') {
          const rest: LuminaSpriteKey[] = [
            'lean_idle',
            'lean_idle',
            'lean_idle',
            'lean_blink',
            'lean_idle',
            'lean_idle',
            'lean_idle',
            'lean_idle',
            'lean_blink',
            'lean_blink',
          ];
          setActiveFrame(rest[tick % rest.length]);
        } else {
          const rest: LuminaSpriteKey[] = [
            'gesture_smile',
            'gesture_smile',
            'gesture_smile',
            'lean_idle',
            'lean_blink',
            'lean_idle',
            'gesture_smile',
            'gesture_smile',
            'gesture_smile',
            'lean_idle',
          ];
          setActiveFrame(rest[tick % rest.length]);
        }
      }
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isTyping, step.mood]);

  const finishWithFade = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => onComplete(), 360);
  }, [exiting, onComplete]);

  const handleAdvance = useCallback(() => {
    if (exiting) return;
    if (isTyping) {
      setVisibleChars(step.text.length);
      return;
    }
    if (stepIdx < WELCOME_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      finishWithFade();
    }
  }, [exiting, finishWithFade, isTyping, step.text.length, stepIdx]);

  return (
    <div
      className={`absolute inset-0 z-50 overflow-hidden bg-[#140D1A] select-none transition-opacity duration-350 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Full-bleed 9:16 Animated Layered Cutscene Stage */}
      <div className="relative w-full h-full overflow-hidden animate-interlude-fade-in">
        {/* LAYER 1: Painted 9:16 Workshop Background with subtle living camera breath */}
        <div className="animate-welcome-bg-breathe absolute inset-0">
          <img
            src={SCENE_BG}
            alt=""
            className="w-full h-full object-cover select-none"
          />

          {/* Warm sunlit shafts pouring diagonally through the left lattice window */}
          <div
            className="animate-window-ray pointer-events-none absolute mix-blend-screen blur-lg"
            style={
              {
                left: '-8%',
                top: '14%',
                width: '48%',
                height: '58%',
                '--ray-rot': '-24deg',
                '--dur': '7.4s',
                background:
                  'linear-gradient(180deg, rgba(255,250,220,0.52) 0%, rgba(254,240,138,0.22) 48%, transparent 100%)',
              } as React.CSSProperties
            }
          />

          {/* Flickering warm glow on the hanging lantern (top-left) */}
          <div
            className="animate-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen blur-xl"
            style={{
              left: '1%',
              top: '7%',
              width: '24%',
              height: '16%',
              animationDuration: '3.2s',
              background:
                'radial-gradient(circle, rgba(255,252,218,0.88) 0%, rgba(251,191,36,0.44) 46%, transparent 80%)',
            }}
          />

          {/* Warm flickering candle flames on the left alchemy side-table */}
          <div
            className="animate-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen blur-md"
            style={{
              left: '12%',
              top: '39%',
              width: '12%',
              height: '8%',
              animationDuration: '2.2s',
              background:
                'radial-gradient(circle, rgba(255,250,210,0.92) 0%, rgba(249,115,22,0.42) 52%, transparent 82%)',
            }}
          />

          {/* Subtle glint on the purple alchemy flask on the left table */}
          <svg
            width={11}
            height={11}
            viewBox="-10 -10 20 20"
            className="animate-glint-twinkle pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
            style={
              {
                left: '3.2%',
                top: '48.2%',
                '--dur': '3.8s',
                animationDelay: '1.1s',
              } as React.CSSProperties
            }
          >
            <path d="M 0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z" fill="#F0ABFC" />
          </svg>

          {/* Gentle purple potion bubbles rising from the side-table flask */}
          <span
            className="animate-cauldron-bubble-pop pointer-events-none absolute rounded-full border border-fuchsia-100/80"
            style={
              {
                left: '3.4%',
                top: '44.5%',
                width: 7,
                height: 7,
                background: 'radial-gradient(circle at 30% 30%, #FFFFFF, #E879F9 60%, #9333EA)',
                '--dx': '4px',
                '--dur': '2.8s',
              } as React.CSSProperties
            }
          />
          <span
            className="animate-cauldron-bubble-pop pointer-events-none absolute rounded-full border border-fuchsia-100/80"
            style={
              {
                left: '4.6%',
                top: '45.2%',
                width: 5,
                height: 5,
                background: 'radial-gradient(circle at 30% 30%, #FFFFFF, #F0ABFC 60%, #A855F7)',
                '--dx': '-5px',
                '--dur': '3.4s',
                animationDelay: '1.2s',
              } as React.CSSProperties
            }
          />

          {/* Soft sunlit dust motes floating through the workshop */}
          {WORKSHOP_DUST.map((m, i) => (
            <span
              key={`wd-${i}`}
              className="animate-mote-drift pointer-events-none absolute rounded-full"
              style={
                {
                  left: m.left,
                  top: m.top,
                  width: m.size,
                  height: m.size,
                  backgroundColor: '#FEF9C3',
                  boxShadow: '0 0 8px rgba(254,240,138,0.85)',
                  '--drift-x': m.dx,
                  '--drift-y': m.dy,
                  '--dur': m.dur,
                  animationDelay: m.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* LAYER 2: Grounded Lumina + Wooden Desk (5 pixel-aligned 9:16 transparent PNGs, rock-steady desk) */}
        <div className="pointer-events-none absolute inset-0">
          {/* Soft iridescent fairy-wing aura behind Lumina */}
          <div
            className="animate-fairy-bulb-twinkle absolute left-1/2 top-[39%] -translate-x-1/2 -translate-y-1/2 w-[76%] h-[36%] rounded-full blur-2xl mix-blend-screen"
            style={
              {
                background:
                  'radial-gradient(circle, rgba(254,240,138,0.32) 0%, rgba(192,132,252,0.22) 50%, transparent 78%)',
                '--dur': '3.4s',
              } as React.CSSProperties
            }
          />

          {FRAME_KEYS.map((key) => (
            <img
              key={key}
              src={LUMINA_FRAMES[key]}
              alt={key === activeFrame ? FAIRY_NAME : ''}
              aria-hidden={key !== activeFrame}
              className="absolute inset-0 w-full h-full object-cover select-none"
              style={{
                opacity: key === activeFrame ? 1 : 0,
              }}
            />
          ))}

          {/* Subtle sparkle glint anchored on the painted cyan crystal on the wooden desk */}
          <svg
            width={12}
            height={12}
            viewBox="-10 -10 20 20"
            className="animate-glint-twinkle absolute -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
            style={
              {
                left: '60.5%',
                top: '90.6%',
                '--dur': '3.4s',
                animationDelay: '0.5s',
              } as React.CSSProperties
            }
          >
            <path d="M 0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z" fill="#7DD3FC" />
          </svg>
        </div>

        {/* Top-right discreet Skip button */}
        <button
          onClick={finishWithFade}
          className="absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-xl bg-[#160F24]/72 hover:bg-[#23183A]/90 backdrop-blur-md border border-[#E6B86A]/45 text-[11px] font-bold text-[#FCEFD5] flex items-center gap-1 cursor-pointer transition-colors"
          aria-label="Saltar introdução"
        >
          <span>Saltar</span>
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Bottom Interactive Storybook Welcome Dialogue Card (compact so Lumina's hands & desk stay clearly visible) */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-2.5 pb-3 bg-gradient-to-t from-[#0E0916]/88 via-[#0E0916]/35 to-transparent">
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
            className="w-full rounded-3xl bg-[#1A1228]/88 backdrop-blur-md border-2 border-[#E6B86A]/75 px-3.5 py-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.65)] cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" />
                <span>{FAIRY_NAME}</span>
              </div>
              <div className="flex items-center gap-1">
                {WELCOME_STEPS.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === stepIdx
                        ? 'w-5 bg-amber-300'
                        : idx < stepIdx
                          ? 'w-2 bg-emerald-400'
                          : 'w-2 bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="min-h-[46px] text-[12.5px] font-bold text-[#FFF6E5] leading-snug">
              {step.text.slice(0, visibleChars)}
              {isTyping && (
                <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-amber-300 animate-pulse rounded-xs" />
              )}
            </p>

            <div className="mt-1.5 flex items-center justify-end">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-xs font-bold shadow-[0_3px_0_#92400E]">
                <span>{isTyping ? 'Ler tudo' : step.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
