import React from 'react';
import { BookOpen, Check, Lock, X } from 'lucide-react';
import { getBrewedRecipeCount, POTION_RECIPES } from '../game/fairy';
import { FAIRY_NAME, getStoryChapter } from '../game/story';
import { SavedProgress } from '../game/types';
import { FairyAvatar, PotionVialIcon } from './FairyCompanion';

interface RecipeBookModalProps {
  progress: SavedProgress;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

export function RecipeBookModal({ progress, onSelectLevel, onClose }: RecipeBookModalProps) {
  const brewedCount = getBrewedRecipeCount(progress.bestCoins);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-3 bg-[#060C14]/82 backdrop-blur-sm">
      <div className="animate-modal-enter w-full max-w-sm max-h-[92%] flex flex-col rounded-3xl overflow-hidden bg-gradient-to-b from-[#2B1D2C] to-[#171222] border-2 border-[#E4B86A]/65 shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
        {/* Parchment-gold Book Header */}
        <div className="shrink-0 px-4 py-3 bg-[#241626]/95 border-b border-[#E4B86A]/35 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <FairyAvatar mood={brewedCount === POTION_RECIPES.length ? 'celebrate' : 'happy'} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-amber-200 font-display text-base font-bold leading-none">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">Livro de Receitas</span>
              </div>
              <p className="text-[11px] font-semibold text-[#F0D9B5]/85 mt-1 tabular-nums">
                {brewedCount}/{POTION_RECIPES.length} poções preparadas com a {FAIRY_NAME}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFF4DE] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Fechar Livro de Receitas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Parchment Recipe Cards */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 flex flex-col gap-2.5">
          {POTION_RECIPES.map((recipe) => {
            const best = progress.bestCoins[recipe.level] ?? 0;
            const brewed = best > 0;
            const chapter = getStoryChapter(recipe.regionId);

            return (
              <button
                key={recipe.level}
                onClick={() => {
                  onClose();
                  onSelectLevel(recipe.level);
                }}
                className={`w-full rounded-2xl p-2.5 text-left flex items-start gap-2.5 transition-all cursor-pointer border ${
                  brewed
                    ? 'bg-[#352430]/95 border-[#E4B86A]/55 hover:bg-[#412C3B]'
                    : 'bg-[#1D1626]/90 border-white/10 hover:bg-[#271E32]'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-2xl bg-[#120D1A]/85 border border-white/12 flex items-center justify-center shrink-0"
                  style={
                    brewed
                      ? { boxShadow: `0 0 14px ${recipe.glowColor}` }
                      : undefined
                  }
                >
                  <PotionVialIcon color={recipe.bottleColor} size={32} locked={!brewed} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#FFF5E2] truncate">
                      #{recipe.level} · {recipe.name}
                    </span>
                    {brewed ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-300 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Feita</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-400 shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Nível {recipe.level}</span>
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[10px] font-bold mt-0.5 truncate"
                    style={{ color: chapter.accentColor }}
                  >
                    {chapter.title}
                  </div>
                  <p className="text-[11px] text-[#EAD8BE]/90 leading-snug mt-0.5">
                    {brewed ? `“${recipe.successQuip}”` : recipe.effect}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
