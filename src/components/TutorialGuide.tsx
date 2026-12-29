import { ArrowDown, ArrowRight, Sparkles, X } from 'lucide-react';
import { LUMINA_POSES } from '../game/story';
import {
  TUTORIAL_FAIRY_NAME,
  TUTORIAL_SCRIPTS,
  TutorialMode,
} from '../game/tutorialScript';

interface TutorialGuideProps {
  mode: TutorialMode;
  stepIndex: number;
  rotateProgress: number;
  movesLeft: number;
  onAdvance: () => void;
  onFinish: () => void;
  onSkip: () => void;
}

export function TutorialGuide({
  mode,
  stepIndex,
  rotateProgress,
  movesLeft,
  onAdvance,
  onFinish,
  onSkip,
}: TutorialGuideProps) {
  const steps = TUTORIAL_SCRIPTS[mode];
  const def = steps[stepIndex];
  if (!def) return null;

  const totalSteps = steps.length;
  const stepsNeeded = def.stepsNeeded ?? 1;
  const isPartialMultiStep =
    def.interaction === 'rotate_cw' && stepsNeeded > 1 && rotateProgress > 0;
  const bodyText = isPartialMultiStep && def.partialBody ? def.partialBody : def.body;
  const isFinalStep = def.interaction === 'finish' || stepIndex === totalSteps - 1;
  const hasCta = Boolean(def.ctaLabel);
  const pct = Math.round(((stepIndex + 1) / totalSteps) * 100);
  const isSpecials = mode === 'specials';
  const isObstacles = mode === 'obstacles';

  const poseSrc =
    def.mood === 'surprised' ? LUMINA_POSES.clumsy : LUMINA_POSES.happy;

  const positionClass =
    def.dockPosition === 'bottom'
      ? 'bottom-2.5 left-1/2 -translate-x-1/2'
      : 'top-2 left-1/2 -translate-x-1/2';

  const borderAccent = isObstacles
    ? 'border-emerald-300/80'
    : isSpecials
      ? 'border-cyan-300/80'
      : 'border-amber-300/75';
  const progressBarGradient = isObstacles
    ? 'from-sky-300 via-emerald-300 to-amber-300'
    : isSpecials
      ? 'from-cyan-300 via-fuchsia-300 to-amber-300'
      : 'from-amber-300 via-yellow-300 to-emerald-300';

  return (
    <div
      className={`pointer-events-none absolute ${positionClass} z-30 w-[min(95%,420px)] px-1`}
      role="region"
      aria-label={`Tutorial guiado pela ${TUTORIAL_FAIRY_NAME}`}
    >
      <div
        className={`pointer-events-auto relative rounded-2xl bg-[#0B1923]/95 backdrop-blur-md border-2 ${borderAccent} shadow-[0_14px_34px_rgba(0,0,0,0.65)] px-3 py-2.5 animate-modal-enter`}
      >
        {/* Progress bar along top edge */}
        <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mb-2">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${progressBarGradient} transition-all duration-300`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-start gap-2.5">
          {/* Expressive Fada Melvina portrait */}
          <div className="relative shrink-0 w-14 h-16 -mt-1 flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full blur-md ${
                isObstacles
                  ? 'bg-emerald-300/24'
                  : isSpecials
                    ? 'bg-cyan-300/22'
                    : 'bg-amber-300/20'
              }`}
              aria-hidden="true"
            />
            <img
              src={poseSrc}
              alt={TUTORIAL_FAIRY_NAME}
              className={`relative w-14 h-16 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] ${
                def.mood === 'celebrate' ? 'animate-fairy-bounce' : 'animate-fairy-float'
              }`}
            />
          </div>

          {/* Speech content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isObstacles
                      ? 'text-emerald-300'
                      : isSpecials
                        ? 'text-cyan-300'
                        : 'text-amber-300'
                  }`}
                />
                <span
                  className={`text-[11px] font-extrabold tracking-wide truncate ${
                    isObstacles
                      ? 'text-emerald-200'
                      : isSpecials
                        ? 'text-cyan-200'
                        : 'text-amber-300'
                  }`}
                >
                  {TUTORIAL_FAIRY_NAME}
                </span>
                <span className="text-[10px] font-bold text-slate-400 tabular-nums shrink-0">
                  · {stepIndex + 1}/{totalSteps}
                </span>
              </div>

              <button
                type="button"
                onClick={onSkip}
                className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
                title="Saltar tutorial"
              >
                <span>Saltar</span>
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="font-display text-sm font-bold text-[#FFF8E7] leading-tight">
                {def.title}
              </span>
            </div>

            <p className="text-[11.5px] leading-snug text-slate-100/95 font-medium mt-1">
              {bodyText}
            </p>

            {/* Live contextual directional cue */}
            {def.hudFocus === 'moves_and_rotate' && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold text-amber-200">
                <span className="px-2 py-0.5 rounded-md bg-amber-400/18 border border-amber-300/40 tabular-nums">
                  Jogadas restantes: {movesLeft}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white/8 border border-white/15 text-slate-200">
                  {stepsNeeded <= 1
                    ? 'Arrasta 1× ou carrega em CW'
                    : isPartialMultiStep
                      ? 'Falta só +1 passo CW!'
                      : `Arrasta ${stepsNeeded}× ou carrega ${stepsNeeded}× CW`}
                </span>
              </div>
            )}

            {def.hudFocus === 'collect' && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/50 text-[10.5px] font-extrabold text-emerald-200">
                <ArrowDown className="w-3 h-3 animate-bounce" />
                <span>Carrega no botão em baixo (0 jogadas!)</span>
              </div>
            )}

            {def.hudFocus === 'objectives' && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/18 border border-amber-300/45 text-[10.5px] font-extrabold text-amber-200">
                <ArrowDown className="w-3 h-3 animate-bounce" />
                <span>Olha para os Objetivos e Multiplicador em baixo!</span>
              </div>
            )}

            {/* Explicit action button on narration/transition steps */}
            {hasCta && (
              <div className="mt-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={isFinalStep ? onFinish : onAdvance}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-display text-xs font-bold transition-all cursor-pointer hover:brightness-105 active:translate-y-0.5 ${
                    isObstacles
                      ? 'bg-gradient-to-b from-emerald-300 to-teal-400 text-[#041E18] shadow-[0_3px_0_#047857]'
                      : isSpecials
                        ? 'bg-gradient-to-b from-cyan-300 to-sky-400 text-[#041824] shadow-[0_3px_0_#0369A1]'
                        : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#1A1204] shadow-[0_3px_0_#92400E]'
                  }`}
                >
                  <span>{def.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.6]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
