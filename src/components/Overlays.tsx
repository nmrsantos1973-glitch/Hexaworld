import React from 'react';
import {
  BookOpen,
  Trophy,
  RefreshCw,
  Volume2,
  VolumeX,
  ArrowRight,
  X,
  PencilRuler,
  Home,
  LayoutGrid,
} from 'lucide-react';
import { getRecipeForLevel } from '../game/fairy';
import { getSectorForLevel } from '../game/levels';
import { FAIRY_NAME, GAME_SUBTITLE, GAME_TITLE, getStoryChapter } from '../game/story';
import { LevelDefinition, RESOURCE_META, SavedProgress } from '../game/types';
import { FairyAvatar, PotionVialIcon } from './FairyCompanion';
import {
  CoinIcon,
  IceIcon,
  InactiveCellIcon,
  MiniSpecialIcon,
  RelicIcon,
  ResourceIcon,
} from './ResourceArt';

interface TitleOverlayProps {
  currentChapter: import('../game/story').StoryChapter;
  noLivesNotice?: boolean;
  isTutorialMenu?: boolean;
  isPreviewingTutorial?: boolean;
  onExitPreview?: () => void;
}

export function TitleOverlay({
  currentChapter,
  noLivesNotice = false,
  isTutorialMenu = false,
  isPreviewingTutorial = false,
  onExitPreview,
}: TitleOverlayProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between items-center px-4 pt-5 pb-4 text-center">
      {/* Brand Header sitting openly over the living scene */}
      <div className="shrink-0">
        <div className="inline-flex items-center justify-center gap-2.5 drop-shadow-[0_6px_18px_rgba(0,0,0,0.72)]">
          <CoinIcon size={36} />
          <h1 className="font-display text-5xl font-bold tracking-tight text-[#FFF8E7]">
            {GAME_TITLE}
          </h1>
        </div>
        <p className="font-display text-base font-bold tracking-wide text-[#FFE29A] drop-shadow-[0_3px_10px_rgba(0,0,0,0.88)] mt-0.5">
          {GAME_SUBTITLE}
        </p>
        <p
          className="text-[11px] font-extrabold uppercase tracking-wider drop-shadow-[0_2px_6px_rgba(0,0,0,0.92)] mt-1.5"
          style={{ color: isTutorialMenu ? '#FDE68A' : currentChapter.accentColor }}
        >
          {isTutorialMenu
            ? 'Casa da Fada'
            : `Região ${currentChapter.chapterNumber} · ${currentChapter.title}`}
        </p>
        {isPreviewingTutorial && onExitPreview && (
          <button
            onClick={onExitPreview}
            className="mt-2 px-3 py-1 rounded-xl bg-[#1A1324]/82 hover:bg-[#2A1F3A] border border-amber-300/45 text-[10px] font-extrabold uppercase tracking-wider text-amber-200 shadow-md cursor-pointer"
          >
            Voltar à Região {currentChapter.chapterNumber}
          </button>
        )}
      </div>

      {/* When showing Casa da Fada, leave the scene completely unobstructed; tutorial starts only when the player hits Play */}
      {isTutorialMenu ? (
        noLivesNotice ? (
          <div className="mx-auto mb-1 px-4 py-2 rounded-2xl bg-[#1A0D12]/90 border border-rose-400/60 text-xs font-bold text-rose-100 shadow-lg">
            Sem vidas! Visita a Loja ou aguarda regeneração.
          </div>
        ) : (
          <div className="h-2" />
        )
      ) : (
        <>
          {/* Expressive Fairy Godmother Medallion */}
          <div className="my-auto flex flex-col items-center gap-2">
            <FairyAvatar mood="idle" size="xl" />
            <div className="max-w-[244px] rounded-2xl bg-[#1A1324]/82 backdrop-blur-md border border-[#E6B86A]/55 px-3.5 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.5)]">
              <p className="text-[11px] font-bold text-[#FFF4DE] leading-snug">
                “Olá! Sou a <span className="text-amber-300">{FAIRY_NAME}</span> — ajuda-me em <span style={{ color: currentChapter.accentColor }}>{currentChapter.title}</span>!”
              </p>
            </div>
          </div>

          {/* Transient gentle notice only when attempting to play with 0 lives */}
          {noLivesNotice ? (
            <div className="mx-auto mb-1 px-4 py-2 rounded-2xl bg-[#1A0D12]/90 border border-rose-400/60 text-xs font-bold text-rose-100 shadow-lg">
              Sem vidas! Visita a Loja ou aguarda regeneração.
            </div>
          ) : (
            <div className="h-2" />
          )}
        </>
      )}
    </div>
  );
}

interface PauseOverlayProps {
  level: LevelDefinition;
  progress: SavedProgress;
  muted: boolean;
  onToggleMute: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenLevelSelect: () => void;
  onOpenRecipeBook: () => void;
  onOpenEditor: () => void;
  onGoMenu: () => void;
}

export function PauseOverlay({
  level,
  progress,
  muted,
  onToggleMute,
  onResume,
  onRestart,
  onOpenLevelSelect,
  onOpenRecipeBook,
  onOpenEditor,
  onGoMenu,
}: PauseOverlayProps) {
  const chapter = getStoryChapter(level.storyChapter);
  const sector = getSectorForLevel(level.level);
  const recipe = getRecipeForLevel(level.level);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 bg-[#071016]/76 backdrop-blur-sm">
      <div className="animate-modal-enter w-full max-w-sm max-h-[94%] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#231929] to-[#13212D] border-2 border-[#E2B565]/55 shadow-[0_24px_60px_rgba(0,0,0,0.72)] p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <FairyAvatar mood="idle" size="sm" />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#FFF7E6] leading-tight">
                {level.isCustom
                  ? level.title
                  : level.level === 0
                    ? 'Tutorial 1 · Casa da Fada'
                    : level.level === -1
                      ? 'Tutorial 2 · Peças Especiais'
                      : level.level === -3
                        ? 'Tutorial 3 · Gelo, Armadura & Peças'
                        : level.level === -2
                          ? 'Ilhas Flutuantes'
                          : `Nível ${level.level}: ${level.title}`}
              </h2>
              <p
                className="text-[11px] font-semibold mt-0.5 truncate"
                style={{
                  color:
                    !level.isCustom && level.level === 0
                      ? '#F5D0FE'
                      : !level.isCustom && level.level === -3
                        ? '#6EE7B7'
                        : !level.isCustom && (level.level === -1 || level.level === -2)
                          ? '#67E8F9'
                          : chapter.accentColor,
                }}
              >
                {level.isCustom
                  ? chapter.title
                  : level.level === 0 || level.level === -1 || level.level === -3
                    ? 'Oficina da Fada Melvina'
                    : level.level === -2
                      ? 'Peças Desacopladas · Só Especiais'
                      : `Região ${sector.number} · ${chapter.title}`}
              </p>
            </div>
          </div>
          <button
            onClick={onResume}
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Retomar jogo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Parchment recipe order note */}
        {!level.isCustom && (
          <div className="rounded-2xl bg-[#140F1C]/88 border border-[#E2B565]/30 p-2.5 mb-3 flex items-center gap-2.5">
            <PotionVialIcon color={recipe.bottleColor} size={32} />
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 truncate">
                {recipe.name}
              </div>
              <p className="text-[11px] font-semibold text-[#F1DEC2] leading-snug mt-0.5">
                {recipe.orderText}
              </p>
            </div>
          </div>
        )}

        {/* Special pieces & board mechanics quick guide */}
        <div className="grid grid-cols-3 gap-1.5 mb-2">
          <div className="rounded-xl bg-[#0D1A22] p-2 text-center">
            <div className="flex justify-center mb-0.5">
              <MiniSpecialIcon special="bomb" size={22} />
            </div>
            <div className="font-display text-[11px] font-bold text-rose-300">6+ Bomba</div>
            <div className="text-[10px] text-slate-400 leading-tight">Explode 6</div>
          </div>
          <div className="rounded-xl bg-[#0D1A22] p-2 text-center">
            <div className="flex justify-center mb-0.5">
              <MiniSpecialIcon special="rainbow" size={22} />
            </div>
            <div className="font-display text-[11px] font-bold text-amber-200">7+ Prisma</div>
            <div className="text-[10px] text-slate-400 leading-tight">Coringa</div>
          </div>
          <div className="rounded-xl bg-[#0D1A22] p-2 text-center">
            <div className="flex justify-center mb-0.5">
              <MiniSpecialIcon special="magnet" size={22} />
            </div>
            <div className="font-display text-[11px] font-bold text-red-300">8+ Íman</div>
            <div className="text-[10px] text-slate-400 leading-tight">Puxa cor</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mb-4">
          <div className="rounded-xl bg-[#0D1A22] p-1.5 flex items-center gap-1.5">
            <IceIcon size={18} />
            <div className="text-[10px] font-bold text-sky-200">Gelo roda</div>
          </div>
          <div className="rounded-xl bg-[#0D1A22] p-1.5 flex items-center gap-1.5">
            <InactiveCellIcon size={18} />
            <div className="text-[10px] font-bold text-violet-200">Nula cala</div>
          </div>
          <div className="rounded-xl bg-[#0D1A22] p-1.5 flex items-center gap-1.5">
            <RelicIcon size={18} />
            <div className="text-[10px] font-bold text-emerald-200">Santuário</div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onResume}
              className="flex-1 py-2.5 px-4 rounded-xl font-display font-bold text-[#1A1204] bg-amber-400 hover:bg-amber-300 transition-colors cursor-pointer"
            >
              Continuar
            </button>
            <button
              onClick={onRestart}
              className="py-2.5 px-3.5 rounded-xl font-display font-bold text-slate-100 bg-[#223B4B] hover:bg-[#2B495D] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Repetir</span>
            </button>
            <button
              onClick={onToggleMute}
              className="p-2.5 rounded-xl bg-[#223B4B] hover:bg-[#2B495D] text-slate-100 transition-colors cursor-pointer"
              aria-label={muted ? 'Ativar som' : 'Silenciar'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenRecipeBook}
              className="py-2.5 px-3 rounded-xl font-display text-xs font-bold text-amber-100 bg-[#3B2639] hover:bg-[#4B3148] border border-[#E2B565]/40 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Receitas</span>
            </button>
            <button
              onClick={onOpenLevelSelect}
              className="py-2.5 px-3 rounded-xl font-display text-xs font-bold text-cyan-100 bg-[#1B3A4B] hover:bg-[#244D63] border border-cyan-300/35 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 text-cyan-300" />
              <span>Níveis ({progress.walletCoins}c)</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenEditor}
              className="py-2 px-3 rounded-xl font-display text-xs font-bold text-amber-100 bg-white/8 hover:bg-white/14 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PencilRuler className="w-3.5 h-3.5 text-amber-300" />
              <span>Editor</span>
            </button>
            <button
              onClick={onGoMenu}
              className="py-2 px-3 rounded-xl font-display text-xs font-bold text-slate-200 bg-white/8 hover:bg-white/14 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface EndOverlayProps {
  won: boolean;
  level: LevelDefinition;
  coins: number;
  bestCoins: number;
  walletCoins: number;
  movesLeft: number;
  collected: Record<string, number>;
  relicsDelivered?: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onOpenLevelSelect: () => void;
  onBackToEditor?: () => void;
  onPlaySpecialsTutorial?: () => void;
  onPlayObstaclesTutorial?: () => void;
  onGoMenu: () => void;
}

export function EndOverlay({
  won,
  level,
  coins,
  bestCoins,
  walletCoins,
  movesLeft,
  collected,
  relicsDelivered = 0,
  hasNextLevel,
  onNextLevel,
  onRetry,
  onOpenLevelSelect,
  onBackToEditor,
  onPlaySpecialsTutorial,
  onPlayObstaclesTutorial,
  onGoMenu,
}: EndOverlayProps) {
  const recipe = getRecipeForLevel(level.level);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#071016]/78 backdrop-blur-sm">
      <div
        className={`animate-modal-enter relative w-full max-w-xs overflow-hidden rounded-3xl border-2 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-5 text-center ${
          won
            ? 'bg-gradient-to-b from-[#2A1E2F] to-[#14232E] border-[#F2C166]/70'
            : 'bg-gradient-to-b from-[#281625] to-[#141A28] border-fuchsia-400/50'
        }`}
      >
        {/* Subtle comic smoke puffs on failed brew */}
        {!won && (
          <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 flex gap-2 opacity-40" aria-hidden="true">
            <span className="w-16 h-16 rounded-full bg-fuchsia-500 blur-2xl" />
            <span className="w-14 h-14 rounded-full bg-rose-400 blur-2xl" />
          </div>
        )}

        {/* Fairy Reaction + Potion Vial */}
        <div className="relative z-10 flex items-center justify-center gap-3 mb-2.5">
          <FairyAvatar mood={won ? 'celebrate' : 'oops'} size="lg" />
          {!level.isCustom && (
            <div
              className="w-12 h-12 rounded-2xl bg-[#0F121F]/88 border border-white/15 flex items-center justify-center"
              style={{ boxShadow: `0 0 18px ${recipe.glowColor}` }}
            >
              <PotionVialIcon color={recipe.bottleColor} size={34} locked={!won} />
            </div>
          )}
        </div>

        <h2 className="relative z-10 font-display text-2xl font-bold text-[#FFF8E7] flex items-center justify-center gap-1.5">
          {won ? <Trophy className="w-5 h-5 text-amber-300" /> : null}
          <span>
            {won
              ? !level.isCustom && level.level === 0
                ? 'Tutorial 1 Concluído!'
                : !level.isCustom && level.level === -1
                  ? 'Tutorial Especial Concluído!'
                  : !level.isCustom && level.level === -3
                    ? 'Tutorial 3 Concluído!'
                    : !level.isCustom && level.level === -2
                      ? 'Ilhas Dominadas!'
                      : 'Poção Pronta!'
              : 'Ups! Fumo Colorido!'}
          </span>
        </h2>
        <p className="relative z-10 text-[11px] font-bold text-amber-300 mt-0.5">
          {level.isCustom ? level.title : recipe.name}
        </p>

        {/* Fairy comic line */}
        <div className="relative z-10 mt-2 mb-3.5 rounded-2xl bg-[#0E111C]/78 border border-white/10 px-3 py-2">
          <p className="text-[11px] font-semibold text-[#F4E3C8] leading-snug">
            “{won ? recipe.successQuip : recipe.failQuip}”
          </p>
        </div>

        {/* Coin Summary */}
        <div className="relative z-10 rounded-2xl bg-[#0D1A22] p-3 mb-3">
          <div className="flex items-center justify-around">
            <div>
              <div className="text-[10px] font-semibold text-slate-400">Moedas do Nível</div>
              <div className="flex items-center justify-center gap-1 mt-0.5">
                <CoinIcon size={18} />
                <span className="font-display text-xl font-bold text-amber-300 tabular-nums">
                  {coins}
                </span>
              </div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div>
              <div className="text-[10px] font-semibold text-slate-400">
                {won ? 'Jogadas Rest.' : 'Recorde'}
              </div>
              <div className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
                {won ? movesLeft : bestCoins}
              </div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/6 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400 tabular-nums">
            <span>Carteira:</span>
            <span className="text-amber-200 font-bold">{walletCoins}</span>
          </div>
        </div>

        {/* Objectives Breakdown */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 mb-4">
          {level.relicTarget ? (
            <div className="flex items-center gap-1">
              <RelicIcon size={20} />
              <span
                className={`font-display font-bold text-xs tabular-nums ${
                  relicsDelivered >= level.relicTarget ? 'text-emerald-300' : 'text-amber-200'
                }`}
              >
                {Math.min(relicsDelivered, level.relicTarget)}/{level.relicTarget}
              </span>
            </div>
          ) : null}
          {level.minCoins && level.minCoins > 0 ? (
            <div className="flex items-center gap-1">
              <CoinIcon size={18} />
              <span
                className={`font-display font-bold text-xs tabular-nums ${
                  coins >= level.minCoins ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {Math.min(coins, level.minCoins)}/{level.minCoins}
              </span>
            </div>
          ) : null}
          {level.objectives.map((obj) => {
            const count = collected[obj.resource] ?? 0;
            const done = count >= obj.target;
            return (
              <div key={obj.resource} className="flex items-center gap-1">
                <ResourceIcon resource={obj.resource} size={20} />
                <span
                  className={`font-display font-bold text-xs tabular-nums ${
                    done ? 'text-emerald-300' : RESOURCE_META[obj.resource].text
                  }`}
                >
                  {Math.min(count, obj.target)}/{obj.target}
                </span>
              </div>
            );
          })}
        </div>

        <div className="relative z-10 flex flex-col gap-2">
          {won && !level.isCustom && level.level === 0 && onPlaySpecialsTutorial ? (
            <button
              onClick={onPlaySpecialsTutorial}
              className="w-full py-2.5 px-5 rounded-2xl font-display text-sm font-bold text-[#041824] bg-gradient-to-b from-cyan-300 to-sky-400 hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MiniSpecialIcon special="bomb" size={16} />
              <span>Tutorial 2: Peças Especiais</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
          {won && !level.isCustom && level.level === -1 && onPlayObstaclesTutorial ? (
            <button
              onClick={onPlayObstaclesTutorial}
              className="w-full py-2.5 px-5 rounded-2xl font-display text-sm font-bold text-[#041E18] bg-gradient-to-b from-emerald-300 to-teal-400 hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <IceIcon size={16} />
              <span>Tutorial 3: Gelo, Armadura & Peças</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
          {won && hasNextLevel && !level.isCustom ? (
            <button
              onClick={onNextLevel}
              className="w-full py-3 px-5 rounded-2xl font-display text-base font-bold text-[#1A1204] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {!level.isCustom && level.level <= 0
                  ? 'Ir para Nível 1'
                  : 'Próximo Nível'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
          <button
            onClick={onRetry}
            className={`w-full py-2.5 px-5 rounded-2xl font-display text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              won && hasNextLevel && !level.isCustom
                ? 'bg-[#223B4B] hover:bg-[#2C4B5F] text-slate-100'
                : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 text-[#1A1204]'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>{won ? 'Repetir Nível' : 'Tentar de Novo'}</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            {level.isCustom && onBackToEditor ? (
              <button
                onClick={onBackToEditor}
                className="py-2 px-3 rounded-xl font-display text-xs font-bold text-amber-200 bg-white/8 hover:bg-white/14 cursor-pointer"
              >
                Editar Nível
              </button>
            ) : (
              <button
                onClick={onOpenLevelSelect}
                className="py-2 px-3 rounded-xl font-display text-xs font-bold text-cyan-200 bg-white/8 hover:bg-white/14 cursor-pointer"
              >
                Níveis
              </button>
            )}
            <button
              onClick={onGoMenu}
              className="py-2 px-3 rounded-xl font-display text-xs font-bold text-slate-200 bg-white/8 hover:bg-white/14 cursor-pointer"
            >
              Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
