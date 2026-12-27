import React, { useEffect } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { FAIRY_NAME, StoryChapter } from '../game/story';
import { FairyAvatar } from './FairyCompanion';
import { MenuLivingBackdrop } from './MenuLivingBackdrop';

interface RegionIntroCardProps {
  chapter: StoryChapter;
  isTutorial?: boolean;
  onDismiss: () => void;
}

export function RegionIntroCard({
  chapter,
  isTutorial = false,
  onDismiss,
}: RegionIntroCardProps) {
  useEffect(() => {
    soundEngine.playRegionIntro(chapter.id);
  }, [chapter.id]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#060C14]">
      {/* Full-bleed living scenic panorama with animated camera + sector elements */}
      <MenuLivingBackdrop chapter={chapter} dimmed={false} />

      {/* Gentle storybook vignette for high legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 12, 22, 0.72) 0%, rgba(8, 14, 24, 0.28) 42%, rgba(7, 11, 20, 0.92) 100%)',
        }}
      />

      {/* Top Skip bar */}
      <div className="relative z-10 flex items-center justify-end px-4 pt-3">
        <button
          onClick={onDismiss}
          className="px-3 py-1 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-[11px] font-bold text-slate-200 cursor-pointer transition-colors"
        >
          Saltar
        </button>
      </div>

      {/* Beat 1: Animated Region Banner */}
      <div className="relative z-10 px-6 text-center mt-2 animate-intro-title">
        <div
          className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
          style={{ color: chapter.accentColor }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Região {chapter.chapterNumber}</span>
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <h2 className="font-display text-4xl font-bold text-[#FFF8E7] leading-tight mt-1 drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)]">
          {chapter.title}
        </h2>
        <div
          className="animate-intro-flourish mx-auto mt-2.5 h-1 w-32 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${chapter.accentColor}, transparent)`,
          }}
        />
        <p className="text-xs font-semibold text-[#F6E8CE] mt-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          {chapter.subtitle}
        </p>
      </div>

      {/* Beat 2: Expressive Fairy Pop-in with sparkle halo */}
      <div className="relative z-10 my-auto flex flex-col items-center px-5 animate-intro-fairy">
        <div className="relative">
          <div
            className="pointer-events-none absolute -inset-4 rounded-full blur-2xl opacity-45"
            style={{ backgroundColor: chapter.accentColor }}
          />
          <FairyAvatar mood="happy" size="xl" />
        </div>

        <div className="animate-intro-slide-1 mt-3 w-full max-w-xs rounded-3xl bg-[#1A1326]/90 backdrop-blur-md border-2 border-[#E6B86A]/65 p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.65)] text-center">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
            {FAIRY_NAME}
          </div>
          <p className="text-xs font-bold text-[#FFF5E2] leading-relaxed mt-1">
            “{chapter.introLine}”
          </p>
        </div>
      </div>

      {/* Beat 3: Essences strip + Enter Region CTA */}
      <div className="relative z-10 px-5 pb-7 flex flex-col gap-3 animate-intro-slide-2">
        <div className="rounded-2xl bg-[#0D111D]/88 backdrop-blur-md border border-white/15 px-3.5 py-2.5 flex flex-col gap-1 text-[11px]">
          <div className="flex justify-between gap-2">
            <span className="text-slate-400 font-bold">Essências</span>
            <span className="text-[#FFF3D6] font-semibold text-right">{chapter.essences}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400 font-bold">Habitantes</span>
            <span className="font-semibold text-right" style={{ color: chapter.accentColor }}>
              {chapter.creatures}
            </span>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="w-full py-3.5 px-5 rounded-2xl font-display text-base font-bold text-[#1A1204] bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border border-[#FFF3B0] shadow-[0_5px_0_#92400E] hover:brightness-105 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isTutorial ? 'Começar Tutorial' : 'Entrar na Região'}</span>
          <ArrowRight className="w-4 h-4 stroke-[2.6]" />
        </button>
      </div>
    </div>
  );
}
