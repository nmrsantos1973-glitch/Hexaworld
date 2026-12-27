import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { FAIRY_NAME } from '../game/story';
import { FairyAvatar } from './FairyCompanion';

export type TutorialStep = 0 | 1 | 2 | 3;

interface TutorialGuideProps {
  step: TutorialStep;
  canCollect: boolean;
  onFinish: () => void;
  onSkip: () => void;
}

const STEP_COPY: Record<
  TutorialStep,
  {
    badge: string;
    title: string;
    body: (canCollect: boolean) => string;
    mood: 'idle' | 'happy' | 'surprised' | 'celebrate';
  }
> = {
  0: {
    badge: 'Tutorial · 1/4',
    title: 'Escolhe um centro',
    body: () =>
      'Toca num hexágono interior do tabuleiro para selecionar o anel de 6 peças à sua volta!',
    mood: 'idle',
  },
  1: {
    badge: 'Tutorial · 2/4',
    title: 'Roda o anel',
    body: () =>
      'Arrasta as peças à volta do centro ou usa os botões CCW / CW em baixo (cada rotação gasta 1 jogada).',
    mood: 'happy',
  },
  2: {
    badge: 'Tutorial · 3/4',
    title: 'Junta 4+ iguais e Recolhe!',
    body: (canCollect) =>
      canCollect
        ? 'Boa! Tens um grupo a brilhar — carrega no botão RECOLHER em baixo (não gasta jogadas)!'
        : 'Roda mais um pouco até juntar 4 ou mais elementos da mesma cor — depois carrega em RECOLHER!',
    mood: 'surprised',
  },
  3: {
    badge: 'Tutorial · 4/4',
    title: 'Estratégia & Especiais!',
    body: () =>
      'Podes rodar várias vezes antes de recolher! Grupos grandes aumentam o multiplicador (até ×5) e criam Bomba (6+), Prisma (7+) ou Íman (8+).',
    mood: 'celebrate',
  },
};

export function TutorialGuide({
  step,
  canCollect,
  onFinish,
  onSkip,
}: TutorialGuideProps) {
  const cfg = STEP_COPY[step];

  return (
    <div className="pointer-events-auto absolute top-1.5 left-1/2 -translate-x-1/2 z-[28] w-[94%] max-w-[360px] animate-modal-enter rounded-2xl bg-[#1C1429]/95 backdrop-blur-md border-2 border-[#F2C166]/80 px-3 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
      <div className="flex items-start gap-2.5">
        <FairyAvatar mood={cfg.mood} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              <Sparkles className="w-3 h-3" />
              <span>{cfg.badge} · {FAIRY_NAME}</span>
            </span>
            <button
              onClick={onSkip}
              className="text-[10px] font-bold text-slate-400 hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
              aria-label="Saltar tutorial"
            >
              <span>Saltar</span>
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className="font-display text-xs font-bold text-[#FFF8E7] leading-tight mt-0.5">
            {cfg.title}
          </div>
          <p className="text-[11px] font-semibold text-[#EFE0C6] leading-snug mt-0.5">
            {cfg.body(canCollect)}
          </p>

          {/* Progress dots + Finish button on final step */}
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === step
                      ? 'w-5 bg-amber-300'
                      : idx < step
                        ? 'w-2 bg-emerald-400'
                        : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>
            {step === 3 && (
              <button
                onClick={onFinish}
                className="px-2.5 py-1 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:brightness-105"
              >
                <Check className="w-3 h-3 stroke-[3]" />
                <span>Entendi!</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
