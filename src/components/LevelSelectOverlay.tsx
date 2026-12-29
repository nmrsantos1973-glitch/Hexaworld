import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clapperboard,
  Eye,
  Film,
  Info,
  PencilRuler,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getLevelSectors, LEVELS, SectorInfo } from '../game/levels';
import { getStoryChapter } from '../game/story';
import { BoardShape, LevelDefinition, SavedProgress, StoryChapterId } from '../game/types';
import { FAIRY_HOUSE_MENU_SRC } from './FairyHouseBackdrop';
import {
  CoinIcon,
  IceIcon,
  MiniSpecialIcon,
  ReinforcedStoneIcon,
  RelicIcon,
} from './ResourceArt';

interface LevelSelectOverlayProps {
  progress: SavedProgress;
  customLevels: LevelDefinition[];
  onSelectLevel: (levelNumber: number) => void;
  onSelectCustomLevel: (level: LevelDefinition) => void;
  onEditCustomLevel: (level: LevelDefinition) => void;
  onDeleteCustomLevel: (customId: string) => void;
  onOpenEditor: () => void;
  onOpenRecipeBook: () => void;
  onPreviewRegion: (regionId: StoryChapterId) => void;
  onPreviewTutorialMenu: () => void;
  onPlayInterlude: () => void;
  onOpenInterludeEditor: () => void;
}

const SHAPE_LABELS: Record<BoardShape, string> = {
  hexagon: 'Hexágono',
  diamond: 'Losango',
  ring: 'Anel',
  hourglass: 'Ampulheta',
  temple: 'Templo',
  islands: 'Ilhas Flutuantes',
  custom: 'Custom',
};

type SectorFilter = 'all' | SectorInfo['id'] | 'custom';

export function LevelSelectOverlay({
  progress,
  customLevels,
  onSelectLevel,
  onSelectCustomLevel,
  onEditCustomLevel,
  onDeleteCustomLevel,
  onOpenEditor,
  onOpenRecipeBook,
  onPreviewRegion,
  onPreviewTutorialMenu,
  onPlayInterlude,
  onOpenInterludeEditor,
}: LevelSelectOverlayProps) {
  const sectors = useMemo(() => getLevelSectors(), []);
  const [activeFilter, setActiveFilter] = useState<SectorFilter>('all');

  const visibleSectors = useMemo(() => {
    if (activeFilter === 'all') return sectors;
    if (activeFilter === 'custom') return [];
    return sectors.filter((s) => s.id === activeFilter);
  }, [activeFilter, sectors]);

  const showCustomSection = activeFilter === 'all' || activeFilter === 'custom';
  const completedCount = useMemo(
    () => LEVELS.filter((lvl) => (progress.bestCoins[lvl.level] ?? 0) > 0).length,
    [progress.bestCoins]
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Compact Sticky Header inside shared menu shell */}
      <header className="relative z-10 shrink-0 px-3 pt-1 pb-2 bg-[#0B1822]/72 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#FFF8E7] leading-none">
              Regiões & Níveis
            </h2>
            <p className="text-[10px] font-bold text-slate-300 tabular-nums mt-0.5">
              {completedCount}/{LEVELS.length} poções concluídas
            </p>
          </div>
          <button
            onClick={onOpenRecipeBook}
            className="px-2.5 py-1.5 rounded-xl bg-[#3B2639]/95 hover:bg-[#4B3148] border border-[#E2B565]/50 text-[11px] font-display font-bold text-amber-200 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>Livro</span>
          </button>
        </div>

        {/* Horizontal Sector Filter Strip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
              activeFilter === 'all'
                ? 'bg-amber-400 text-[#1A1204] border-amber-200'
                : 'bg-white/6 text-slate-300 border-white/8 hover:bg-white/12'
            }`}
          >
            Todos
          </button>

          {sectors.map((sector) => {
            const chapter = getStoryChapter(sector.id);
            const selected = activeFilter === sector.id;
            return (
              <button
                key={sector.id}
                onClick={() => setActiveFilter(sector.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                  selected
                    ? 'text-[#0E1720] border-white/60'
                    : 'bg-white/6 text-slate-200 border-white/8 hover:bg-white/12'
                }`}
                style={
                  selected
                    ? { backgroundColor: chapter.accentColor }
                    : undefined
                }
              >
                Setor {sector.number}
              </button>
            );
          })}

          <button
            onClick={() => setActiveFilter('custom')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
              activeFilter === 'custom'
                ? 'bg-amber-300 text-[#1A1204] border-amber-100'
                : 'bg-white/6 text-amber-200 border-amber-300/25 hover:bg-white/12'
            }`}
          >
            Meus ({customLevels.length})
          </button>
        </div>
      </header>

      {/* Scrollable Sectors List */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-3 py-3 flex flex-col gap-3.5 pb-6">
        {/* Casa da Fada · Tutoriais Guiados (Básico & Peças Especiais) */}
        {activeFilter === 'all' && (
          <section className="relative overflow-hidden rounded-3xl border-2 border-fuchsia-300/55 shadow-[0_12px_28px_rgba(0,0,0,0.45)] shrink-0">
            <img
              src={FAIRY_HOUSE_MENU_SRC}
              alt="Casa da Fada"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(20, 12, 30, 0.45) 0%, rgba(16, 10, 26, 0.86) 50%, rgba(10, 8, 22, 0.96) 100%)',
              }}
            />
            <div className="relative z-10 p-3.5 flex flex-col gap-2.5">
              {/* Tutorial 1: Básico */}
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-fuchsia-300 leading-none">
                    Tutorial 1 · Básico
                  </div>
                  <h3 className="font-display text-base font-bold text-white leading-tight mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                    Casa da Fada Melvina
                  </h3>
                  <p className="text-[11px] font-medium text-slate-200/90 leading-snug mt-0.5">
                    Clicar, rodar, custo de jogadas e recolher passo a passo.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={onOpenInterludeEditor}
                    className="w-8 h-8 rounded-xl bg-[#2E1640]/90 hover:bg-white/15 border border-fuchsia-300/50 text-fuchsia-200 flex items-center justify-center cursor-pointer"
                    aria-label="Abrir Editor de Interlúdios"
                    title="Editor de Interlúdios"
                  >
                    <Clapperboard className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={onPlayInterlude}
                    className="w-8 h-8 rounded-xl bg-[#2A1438]/90 hover:bg-white/15 border border-amber-300/50 text-amber-200 flex items-center justify-center cursor-pointer"
                    aria-label="Ver interlúdio da Fada"
                    title="Ver interlúdio"
                  >
                    <Film className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={onPreviewTutorialMenu}
                    className="w-8 h-8 rounded-xl bg-[#1A1228]/85 hover:bg-white/15 border border-fuchsia-300/45 text-fuchsia-200 flex items-center justify-center cursor-pointer"
                    aria-label="Ver cenário animado da Casa da Fada"
                    title="Ver cenário animado no menu"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onSelectLevel(0)}
                    className="px-2.5 h-8 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{progress.tutorialCompleted ? 'Repetir' : 'Jogar'}</span>
                  </button>
                </div>
              </div>

              {/* Tutorial 2: Peças Especiais */}
              <div className="rounded-2xl bg-[#0C1D2B]/88 border border-cyan-300/50 px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 leading-none">
                      Tutorial 2 · Peças Especiais
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <MiniSpecialIcon special="bomb" size={14} />
                      <MiniSpecialIcon special="rainbow" size={14} />
                      <MiniSpecialIcon special="magnet" size={14} />
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white leading-tight mt-0.5">
                    Oficina das Especiais
                  </h4>
                  <p className="text-[10.5px] font-medium text-slate-200/90 leading-snug mt-0.5">
                    Domina Bomba (6+), Prisma (7+), Íman (8+) e Super Combos!
                  </p>
                </div>
                <button
                  onClick={() => onSelectLevel(-1)}
                  className="px-2.5 h-8 rounded-xl bg-gradient-to-b from-cyan-300 to-sky-400 hover:brightness-105 text-[#041824] font-display text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 shadow-[0_2px_0_#0369A1]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {progress.specialsTutorialCompleted || (progress.bestCoins[-1] ?? 0) > 0
                      ? 'Repetir'
                      : 'Jogar'}
                  </span>
                </button>
              </div>

              {/* Tutorial 3: Gelo, Armadura & Peças */}
              <div className="rounded-2xl bg-[#0B2324]/90 border border-emerald-300/55 px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 leading-none">
                      Tutorial 3 · Gelo, Armadura & Peças
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <IceIcon size={14} />
                      <ReinforcedStoneIcon size={14} />
                      <RelicIcon size={14} />
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white leading-tight mt-0.5">
                    Academia dos Obstáculos
                  </h4>
                  <p className="text-[10.5px] font-medium text-slate-200/90 leading-snug mt-0.5">
                    Aprende Gelo, Armadura, Peças Desacopladas, Casa Nula e Fada!
                  </p>
                </div>
                <button
                  onClick={() => onSelectLevel(-3)}
                  className="px-2.5 h-8 rounded-xl bg-gradient-to-b from-emerald-300 to-teal-400 hover:brightness-105 text-[#041E18] font-display text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 shadow-[0_2px_0_#047857]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {progress.obstaclesTutorialCompleted || (progress.bestCoins[-3] ?? 0) > 0
                      ? 'Repetir'
                      : 'Jogar'}
                  </span>
                </button>
              </div>

              {/* Desafio Especial: Ilhas Flutuantes (Peças Desacopladas) */}
              <div className="rounded-2xl bg-[#0B1C2D]/90 border border-sky-300/55 px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 leading-none">
                      Tabuleiro Especial · Peças Desacopladas
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white leading-tight mt-0.5">
                    Ilhas Flutuantes
                  </h4>
                  <p className="text-[10.5px] font-medium text-slate-200/90 leading-snug mt-0.5">
                    Ilhas isoladas fora do tabuleiro — só recolhidas com Peças Especiais!
                  </p>
                </div>
                <button
                  onClick={() => onSelectLevel(-2)}
                  className="px-2.5 h-8 rounded-xl bg-gradient-to-b from-sky-300 to-indigo-400 hover:brightness-105 text-[#051526] font-display text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 shadow-[0_2px_0_#3730A3]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{(progress.bestCoins[-2] ?? 0) > 0 ? 'Repetir' : 'Jogar'}</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {visibleSectors.map((sector) => {
          const chapter = getStoryChapter(sector.id);
          const sectorCleared = sector.levels.filter(
            (lvl) => (progress.bestCoins[lvl.level] ?? 0) > 0
          ).length;

          return (
            <section
              key={sector.id}
              className="relative overflow-hidden rounded-3xl border-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)] shrink-0"
              style={{ borderColor: `${chapter.accentColor}66` }}
            >
              {/* Illustrated Sector Backdrop Banner */}
              <img
                src={chapter.bgImage}
                alt={sector.title}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(7, 16, 23, 0.45) 0%, rgba(7, 16, 23, 0.80) 48%, rgba(7, 16, 23, 0.92) 100%)`,
                }}
              />

              {/* Sector Header */}
              <div className="relative z-10 p-3.5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <div
                      className="text-[10px] font-extrabold uppercase tracking-wider leading-none"
                      style={{ color: chapter.accentColor }}
                    >
                      Região {sector.number}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                      {sector.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-200/90 leading-snug mt-0.5">
                      {chapter.essences}
                    </p>
                    <p className="text-[10px] font-semibold mt-0.5" style={{ color: chapter.accentColor }}>
                      {chapter.creatures}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onPreviewRegion(sector.id)}
                      className="w-7 h-7 rounded-lg bg-[#09151E]/85 hover:bg-white/15 border border-white/20 text-amber-200 flex items-center justify-center cursor-pointer"
                      aria-label={`Ver história de ${sector.title}`}
                      title={`História de ${sector.title}`}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                    <div className="px-2.5 py-1 rounded-xl bg-[#09151E]/85 border border-white/15 text-[11px] font-bold text-white tabular-nums">
                      {sectorCleared}/{sector.levels.length}
                    </div>
                  </div>
                </div>

                {/* Sector Levels Cards */}
                <div className="flex flex-col gap-2">
                  {sector.levels.map((lvl) => {
                    const best = progress.bestCoins[lvl.level] ?? 0;
                    const done = best > 0;
                    const isNextStory = lvl.level === progress.unlockedLevel;
                    const isSanctuary = lvl.mode === 'sanctuary';
                    const isHybrid = lvl.mode === 'hybrid';
                    const shapeLabel = SHAPE_LABELS[lvl.boardShape ?? 'hexagon'];

                    return (
                      <button
                        key={lvl.level}
                        onClick={() => onSelectLevel(lvl.level)}
                        className={`w-full rounded-2xl p-2.5 text-left transition-all flex items-center gap-3 cursor-pointer active:translate-y-0.5 ${
                          isNextStory
                            ? 'bg-gradient-to-r from-[#263C4D]/95 to-[#1B3140]/95 border-2 border-amber-300 shadow-[0_4px_0_rgba(146,64,14,0.85)]'
                            : done
                              ? 'bg-[#10262E]/92 border border-emerald-400/50 hover:bg-[#14323D]/95'
                              : 'bg-[#0E1E2A]/90 border border-white/12 hover:bg-[#162C3C]/95'
                        }`}
                      >
                        {/* Level Number Medallion */}
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display text-lg font-bold shrink-0 border ${
                            done
                              ? 'bg-emerald-500/25 border-emerald-300/70 text-emerald-100'
                              : isNextStory
                                ? 'bg-amber-400 border-[#FFF3B0] text-[#1A1204]'
                                : 'bg-[#172D3D] border-white/15 text-white'
                          }`}
                        >
                          {lvl.level}
                        </div>

                        {/* Level Details */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-display text-sm font-bold text-white truncate">
                              {lvl.title}
                            </span>
                            {(isSanctuary || isHybrid) && (
                              <span
                                className="inline-flex items-center shrink-0"
                                title={isSanctuary ? 'Modo Santuário' : 'Modo Híbrido'}
                              >
                                <RelicIcon size={15} />
                              </span>
                            )}
                          </div>
                          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[10px] font-semibold text-slate-300 mt-0.5">
                            <span>{shapeLabel}</span>
                            <span className="text-slate-500">·</span>
                            <span>{lvl.moves} jog.</span>
                            {lvl.difficulty === 'hard' && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="font-extrabold text-orange-300">Difícil</span>
                              </>
                            )}
                            {lvl.difficulty === 'very_hard' && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="font-extrabold text-rose-400">Muito Difícil</span>
                              </>
                            )}
                            {isSanctuary && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="text-emerald-300">
                                  Santuário{lvl.minCoins ? ` · ${lvl.minCoins}c` : ''}
                                </span>
                              </>
                            )}
                            {isHybrid && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="text-amber-300">
                                  Híbrido{lvl.minCoins ? ` · ${lvl.minCoins}c` : ''}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Right Status / Score */}
                        <div className="flex flex-col items-end justify-center shrink-0">
                          {done ? (
                            <>
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-300">
                                <Check className="w-3 h-3 stroke-[3]" />
                                <span>Feito</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold text-amber-300 tabular-nums mt-0.5">
                                <CoinIcon size={12} />
                                <span>{best}</span>
                              </span>
                            </>
                          ) : (
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                isNextStory
                                  ? 'bg-amber-400 text-[#1A1204]'
                                  : 'bg-white/10 text-slate-100'
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}

        {/* Setor Personalizado (Levels created in the built-in Editor) */}
        {showCustomSection && (
          <section className="rounded-3xl bg-[#11222E]/95 border-2 border-amber-300/40 p-3.5 shrink-0">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Setor Personalizado</span>
                </div>
                <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5">
                  Meus Níveis
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Níveis criados no Editor e guardados neste dispositivo.
                </p>
              </div>
              <button
                onClick={onOpenEditor}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A1204] text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
                <span>Criar</span>
              </button>
            </div>

            {customLevels.length === 0 ? (
              <div className="rounded-2xl bg-[#0B1720] border border-dashed border-white/15 px-3 py-4 text-center">
                <p className="text-xs font-semibold text-slate-300">
                  Ainda não criaste níveis personalizados.
                </p>
                <button
                  onClick={onOpenEditor}
                  className="mt-2.5 px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PencilRuler className="w-3.5 h-3.5" />
                  <span>Abrir Editor</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {customLevels.map((lvl) => {
                  const shapeLabel = SHAPE_LABELS[lvl.boardShape ?? 'hexagon'];
                  return (
                    <div
                      key={lvl.customId ?? lvl.title}
                      className="rounded-2xl bg-[#0C1922] border border-white/10 p-2.5 flex items-center gap-2.5"
                    >
                      <button
                        onClick={() => onSelectCustomLevel(lvl)}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/45 flex items-center justify-center shrink-0 text-amber-200">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-white truncate">
                            {lvl.title}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-300">
                            {shapeLabel} · {lvl.moves} jog.
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={() => onEditCustomLevel(lvl)}
                        className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/16 text-amber-200 flex items-center justify-center cursor-pointer shrink-0"
                        aria-label={`Editar ${lvl.title}`}
                        title="Editar nível"
                      >
                        <PencilRuler className="w-3.5 h-3.5" />
                      </button>
                      {lvl.customId && (
                        <button
                          onClick={() => onDeleteCustomLevel(lvl.customId!)}
                          className="w-8 h-8 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 flex items-center justify-center cursor-pointer shrink-0"
                          aria-label={`Apagar ${lvl.title}`}
                          title="Apagar nível"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
