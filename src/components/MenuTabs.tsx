import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Clapperboard,
  Download,
  FileJson,
  Heart,
  LayoutTemplate,
  PencilRuler,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getLevelDefinition, getLevelSectors, LEVELS } from '../game/levels';
import { FAIRY_NAME, GAME_SUBTITLE, GAME_TITLE, getStoryChapter } from '../game/story';
import { MAX_LIVES, SavedProgress } from '../game/types';
import { CoinIcon } from './ResourceArt';

export type ShopItemId = 'life_one' | 'life_full' | 'boost_moves' | 'boost_double';

export const SHOP_PRICES: Record<ShopItemId, number> = {
  life_one: 100,
  life_full: 350,
  boost_moves: 250,
  boost_double: 200,
};

interface ShopOverlayProps {
  progress: SavedProgress;
  onBuy: (item: ShopItemId) => void;
}

export function ShopOverlay({ progress, onBuy }: ShopOverlayProps) {
  const livesFull = progress.lives >= MAX_LIVES;

  const items: Array<{
    id: ShopItemId;
    title: string;
    desc: string;
    price: number;
    disabled: boolean;
    disabledLabel?: string;
    owned?: number;
    accent: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'life_one',
      title: '+1 Vida',
      desc: 'Recupera uma vida imediatamente para continuares a jogar.',
      price: SHOP_PRICES.life_one,
      disabled: livesFull || progress.walletCoins < SHOP_PRICES.life_one,
      disabledLabel: livesFull ? 'Cheias' : undefined,
      accent: 'border-rose-400/50 bg-rose-500/15 text-rose-300',
      icon: <Heart className="w-6 h-6 text-rose-400 fill-rose-500" />,
    },
    {
      id: 'life_full',
      title: 'Encher Vidas',
      desc: `Repõe todas as vidas até ao máximo (${MAX_LIVES}/${MAX_LIVES}).`,
      price: SHOP_PRICES.life_full,
      disabled: livesFull || progress.walletCoins < SHOP_PRICES.life_full,
      disabledLabel: livesFull ? 'Cheias' : undefined,
      accent: 'border-rose-300/60 bg-rose-400/20 text-rose-200',
      icon: (
        <div className="relative">
          <Heart className="w-6 h-6 text-rose-300 fill-rose-500" />
          <Sparkles className="w-3.5 h-3.5 text-amber-200 absolute -top-1 -right-1.5" />
        </div>
      ),
    },
    {
      id: 'boost_moves',
      title: '+3 Jogadas',
      desc: 'Ativa durante uma partida para ganhar 3 movimentos extra.',
      price: SHOP_PRICES.boost_moves,
      disabled: progress.walletCoins < SHOP_PRICES.boost_moves,
      owned: progress.extraMovesBoosts,
      accent: 'border-amber-300/55 bg-amber-400/18 text-amber-200',
      icon: <Plus className="w-6 h-6 text-amber-300 stroke-[3]" />,
    },
    {
      id: 'boost_double',
      title: 'Carga 2× Rotação',
      desc: 'Ativa numa partida para rodar um anel 2 passos gastando 1 jogada.',
      price: SHOP_PRICES.boost_double,
      disabled: progress.walletCoins < SHOP_PRICES.boost_double,
      owned: progress.doubleRotateBoosts,
      accent: 'border-cyan-300/55 bg-cyan-400/18 text-cyan-200',
      icon: <Zap className="w-6 h-6 text-cyan-300 fill-cyan-300/30" />,
    },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 flex flex-col gap-3">
      <div className="text-center mb-1">
        <div className="inline-flex items-center gap-2 text-emerald-300 font-display text-2xl font-bold">
          <ShoppingBag className="w-6 h-6" />
          <span>Banca da Fada</span>
        </div>
        <p className="text-xs text-[#F2DEC0]/85 mt-0.5">
          Troca as tuas moedas por vidas e feitiços práticos da {FAIRY_NAME}.
        </p>
      </div>

      {/* Inventory summary */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-[#0D1C27]/92 border border-amber-300/25 px-3 py-2 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300">+3 Jogadas</span>
          <span className="font-display text-base font-bold text-amber-300 tabular-nums">
            {progress.extraMovesBoosts}
          </span>
        </div>
        <div className="rounded-2xl bg-[#0D1C27]/92 border border-cyan-300/25 px-3 py-2 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300">Carga 2×</span>
          <span className="font-display text-base font-bold text-cyan-300 tabular-nums">
            {progress.doubleRotateBoosts}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 pb-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-[#0F202D]/94 border border-white/12 p-3 flex items-center gap-3 shadow-[0_6px_16px_rgba(0,0,0,0.32)]"
          >
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${item.accent}`}
            >
              {item.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-sm font-bold text-white truncate">
                  {item.title}
                </h3>
                {typeof item.owned === 'number' && item.owned > 0 && (
                  <span className="text-[10px] font-extrabold text-amber-200">
                    ({item.owned})
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 leading-snug mt-0.5">{item.desc}</p>
            </div>
            <button
              disabled={item.disabled}
              onClick={() => onBuy(item.id)}
              className={`px-3 py-2 rounded-xl font-display text-xs font-bold flex items-center gap-1 shrink-0 transition-all ${
                item.disabled
                  ? 'bg-white/8 text-slate-400 border border-white/8 cursor-not-allowed'
                  : 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] border border-[#FFF3B0] shadow-[0_3px_0_#92400E] hover:brightness-105 active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {item.disabledLabel ? (
                <span>{item.disabledLabel}</span>
              ) : (
                <>
                  <CoinIcon size={14} />
                  <span className="tabular-nums">{item.price}</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface RankingOverlayProps {
  progress: SavedProgress;
  onSelectLevel: (level: number) => void;
}

export function RankingOverlay({ progress, onSelectLevel }: RankingOverlayProps) {
  const sectors = useMemo(() => getLevelSectors(), []);

  const topEntries = useMemo(() => {
    return Object.entries(progress.bestCoins)
      .map(([lvlStr, score]) => ({
        levelNumber: Number(lvlStr),
        score: Number(score) || 0,
      }))
      .filter((entry) => entry.score > 0 && Number.isFinite(entry.levelNumber))
      .sort((a, b) => b.score - a.score);
  }, [progress.bestCoins]);

  const totalBestCoins = useMemo(
    () => topEntries.reduce((sum, entry) => sum + entry.score, 0),
    [topEntries]
  );

  const clearedSectors = useMemo(
    () =>
      sectors.filter((sector) =>
        sector.levels.every((lvl) => (progress.bestCoins[lvl.level] ?? 0) > 0)
      ).length,
    [progress.bestCoins, sectors]
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 flex flex-col gap-3">
      <div className="text-center mb-1">
        <div className="inline-flex items-center gap-2 text-amber-300 font-display text-2xl font-bold">
          <Trophy className="w-6 h-6" />
          <span>Quadro de Encomendas</span>
        </div>
        <p className="text-xs text-[#F2DEC0]/85 mt-0.5">
          Os teus melhores recordes de poções neste dispositivo.
        </p>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-[#0E1E2B]/94 border border-amber-300/30 p-2.5 text-center">
          <div className="font-display text-lg font-bold text-amber-300 tabular-nums leading-none">
            {totalBestCoins}
          </div>
          <div className="text-[10px] font-bold text-slate-300 mt-1">Recorde Total</div>
        </div>
        <div className="rounded-2xl bg-[#0E1E2B]/94 border border-emerald-400/30 p-2.5 text-center">
          <div className="font-display text-lg font-bold text-emerald-300 tabular-nums leading-none">
            {topEntries.length}/{LEVELS.length}
          </div>
          <div className="text-[10px] font-bold text-slate-300 mt-1">Níveis Feitos</div>
        </div>
        <div className="rounded-2xl bg-[#0E1E2B]/94 border border-cyan-400/30 p-2.5 text-center">
          <div className="font-display text-lg font-bold text-cyan-300 tabular-nums leading-none">
            {clearedSectors}/{sectors.length}
          </div>
          <div className="text-[10px] font-bold text-slate-300 mt-1">Setores</div>
        </div>
      </div>

      {/* Top level scores */}
      <div className="rounded-3xl bg-[#0E1E2B]/92 border border-white/10 p-3 flex flex-col gap-2 mb-4">
        <h3 className="font-display text-sm font-bold text-white px-1">
          Melhores Pontuações por Nível
        </h3>

        {topEntries.length === 0 ? (
          <div className="rounded-2xl bg-[#09141D] border border-dashed border-white/12 px-4 py-6 text-center">
            <Trophy className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-300">
              Ainda não tens pontuações registadas.
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Carrega em Jogar para conquistar o teu primeiro recorde!
            </p>
          </div>
        ) : (
          topEntries.map((entry, idx) => {
            const def = getLevelDefinition(entry.levelNumber);
            const chapter = getStoryChapter(def.storyChapter);
            return (
              <button
                key={entry.levelNumber}
                onClick={() => onSelectLevel(entry.levelNumber)}
                className="w-full rounded-2xl bg-[#132635] hover:bg-[#1A3346] border border-white/8 p-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div
                  className={`w-8 h-8 rounded-xl font-display text-sm font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    idx === 0
                      ? 'bg-amber-400 text-[#1A1204]'
                      : idx === 1
                        ? 'bg-slate-200 text-[#111827]'
                        : idx === 2
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-bold text-white truncate">
                    Nível {entry.levelNumber} · {def.title}
                  </div>
                  <div
                    className="text-[10px] font-semibold truncate"
                    style={{ color: chapter.accentColor }}
                  >
                    {chapter.title}
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 font-display text-sm font-bold text-amber-300 tabular-nums shrink-0">
                  <CoinIcon size={15} />
                  <span>{entry.score}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

interface SettingsOverlayProps {
  muted: boolean;
  onToggleMute: () => void;
  onOpenRecipeBook: () => void;
  onOpenEditor: () => void;
  onOpenInterludeEditor: () => void;
  onOpenLevelPanelEditor: () => void;
  backupCounts: {
    levels: number;
    interludes: number;
    panels: number;
  };
  onExportBackupJson: () => void;
  onImportBackupJson: (file: File) => Promise<{ ok: boolean; message: string }>;
  onResetProgress: () => void;
}

export function SettingsOverlay({
  muted,
  onToggleMute,
  onOpenRecipeBook,
  onOpenEditor,
  onOpenInterludeEditor,
  onOpenLevelPanelEditor,
  backupCounts,
  onExportBackupJson,
  onImportBackupJson,
  onResetProgress,
}: SettingsOverlayProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const showBackupNotice = (ok: boolean, text: string) => {
    setBackupNotice({ ok, text });
    window.setTimeout(() => {
      setBackupNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 flex flex-col gap-3">
      <div className="text-center mb-1">
        <h2 className="font-display text-2xl font-bold text-violet-200">Configuração</h2>
        <p className="text-xs text-[#F2DEC0]/85 mt-0.5">Ajusta o áudio, consulta receitas e gere os dados.</p>
      </div>

      {/* Sound toggle */}
      <button
        onClick={onToggleMute}
        className="w-full rounded-2xl bg-[#0F202D]/94 hover:bg-[#152B3C] border border-white/12 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-300/40 flex items-center justify-center text-cyan-200">
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-white">Efeitos Sonoros</div>
            <div className="text-[11px] text-slate-300">
              {muted ? 'Desligado' : 'Ligado'}
            </div>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-xl text-[11px] font-extrabold ${
            muted
              ? 'bg-white/10 text-slate-300'
              : 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/50'
          }`}
        >
          {muted ? 'OFF' : 'ON'}
        </span>
      </button>

      {/* Recipe Book shortcut */}
      <button
        onClick={onOpenRecipeBook}
        className="w-full rounded-2xl bg-[#25192B]/94 hover:bg-[#32223A] border border-[#E2B565]/45 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-[#E2B565]/45 flex items-center justify-center text-amber-200">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-[#FFF5E2]">Livro de Receitas</div>
            <div className="text-[11px] text-[#E6D3B8]/85">
              Vê as 15 poções encantadas da {FAIRY_NAME}
            </div>
          </div>
        </div>
        <span className="text-xs font-bold text-amber-300">Abrir</span>
      </button>

      {/* Interlude Studio Editor shortcut */}
      <button
        onClick={onOpenInterludeEditor}
        className="w-full rounded-2xl bg-[#1A132A]/94 hover:bg-[#241B3B] border border-fuchsia-300/40 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-fuchsia-400/20 border border-fuchsia-300/45 flex items-center justify-center text-fuchsia-200">
            <Clapperboard className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-white">Editor de Interlúdios</div>
            <div className="text-[11px] text-slate-300">
              Cria introduções com imagens, texto e animações
            </div>
          </div>
        </div>
        <span className="text-xs font-bold text-fuchsia-200">Abrir</span>
      </button>

      {/* Level Entry & Result Panel Studio shortcut */}
      <button
        onClick={onOpenLevelPanelEditor}
        className="w-full rounded-2xl bg-[#112230]/94 hover:bg-[#173042] border border-cyan-300/40 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/20 border border-cyan-300/45 flex items-center justify-center text-cyan-200">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-white">
              Painéis de Entrada e Resultado
            </div>
            <div className="text-[11px] text-slate-300">
              Personaliza entrada, vitória, derrota, animações e prémios
            </div>
          </div>
        </div>
        <span className="text-xs font-bold text-cyan-200">Abrir</span>
      </button>

      {/* Level Editor shortcut */}
      <button
        onClick={onOpenEditor}
        className="w-full rounded-2xl bg-[#0F202D]/94 hover:bg-[#152B3C] border border-amber-300/35 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/45 flex items-center justify-center text-amber-300">
            <PencilRuler className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-white">Editor de Níveis</div>
            <div className="text-[11px] text-slate-300">
              Cria e testa os teus próprios tabuleiros
            </div>
          </div>
        </div>
        <span className="text-xs font-bold text-amber-300">Abrir</span>
      </button>

      {/* Unified JSON Backup & Restore (Levels, Interludes, Panels) */}
      <div className="rounded-2xl bg-[#10232E]/95 border border-emerald-400/40 p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-300/45 flex items-center justify-center text-emerald-200 shrink-0">
            <FileJson className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="font-display text-sm font-bold text-white">
              Guardar / Abrir Projeto em JSON
            </div>
            <div className="text-[11px] text-slate-300 leading-snug">
              {backupCounts.levels} níveis · {backupCounts.interludes} interlúdios ·{' '}
              {backupCounts.panels} painéis
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onExportBackupJson();
              showBackupNotice(true, 'Ficheiro JSON completo guardado no teu dispositivo!');
            }}
            className="h-9 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#072017] font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Guardar Tudo</span>
          </button>

          <label className="relative h-9 px-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-100 font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir JSON</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const res = await onImportBackupJson(file);
                showBackupNotice(res.ok, res.message);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </label>
        </div>

        {backupNotice && (
          <div
            className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold text-center ${
              backupNotice.ok
                ? 'bg-emerald-500/20 border border-emerald-300/40 text-emerald-100'
                : 'bg-rose-500/20 border border-rose-300/40 text-rose-100'
            }`}
          >
            {backupNotice.text}
          </div>
        )}
      </div>

      {/* Delete Campaign & Return to Start with inline 2-step confirm */}
      <div className="rounded-2xl bg-[#22121A]/94 border border-rose-400/45 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-rose-300 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-display text-sm font-bold text-rose-100">Eliminar Campanha</div>
              <div className="text-[11px] text-rose-200/80 leading-snug">
                Apaga o progresso, moedas e introduções e volta ao Nível 1 (Tutorial)
              </div>
            </div>
          </div>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/40 text-rose-100 text-xs font-bold cursor-pointer shrink-0"
            >
              Eliminar
            </button>
          ) : null}
        </div>
        {confirmReset && (
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
            <p className="text-[11px] font-semibold text-rose-200 text-center">
              Tens a certeza? Vais recomeçar a aventura desde o início.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-xs font-bold cursor-pointer"
              >
                Sim, Eliminar
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-slate-200 font-display text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto pt-4 pb-2 text-center text-[11px] font-semibold text-slate-400">
        {GAME_TITLE}: {GAME_SUBTITLE} · Guardado localmente
      </div>
    </div>
  );
}
