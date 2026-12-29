import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  Image as ImageIcon,
  ImagePlus,
  LayoutTemplate,
  Link2,
  Maximize2,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  EFFECT_CATALOG,
  EffectType,
  INTERLUDE_GALLERY,
  makeId,
  readImageFileAsDataUrl,
} from '../game/interludes';
import {
  createDefaultPanelConfig,
  CustomRewardBadge,
  getPanelStoreKey,
  LevelPanelConfig,
  LevelPanelKind,
  LevelPanelsStore,
  PANEL_CAMERA_OPTIONS,
  PANEL_ENTER_ANIM_OPTIONS,
  PANEL_HERO_IDLE_OPTIONS,
  PANEL_KIND_META,
  PANEL_SOUND_OPTIONS,
  PANEL_THEME_OPTIONS,
  validateImportedPanelConfig,
} from '../game/levelPanels';
import { getLevelDefinition, LEVELS, TUTORIAL_LEVEL } from '../game/levels';
import { getStoryChapter } from '../game/story';
import { LevelDefinition } from '../game/types';
import { LevelPanelStats, LevelPanelView } from './LevelPanelView';

interface LevelPanelEditorProps {
  store: LevelPanelsStore;
  customLevels: LevelDefinition[];
  muted: boolean;
  onSavePanel: (config: LevelPanelConfig) => boolean;
  onDeletePanel: (levelKey: string, kind: LevelPanelKind) => void;
  onClose: () => void;
}

type InspectorTab = 'panel' | 'images' | 'anim' | 'values';

interface LevelOption {
  key: string;
  label: string;
  sublabel: string;
  def: LevelDefinition;
  accent: string;
}

const REWARD_COLOR_SWATCHES = ['#F59E0B', '#34D399', '#38BDF8', '#E879F9', '#FB7185'];

export function LevelPanelEditor({
  store,
  customLevels,
  muted,
  onSavePanel,
  onDeletePanel,
  onClose,
}: LevelPanelEditorProps) {
  const levelOptions = useMemo<LevelOption[]>(() => {
    const items: LevelOption[] = [
      {
        key: 'default',
        label: 'Padrão (Todos os Níveis)',
        sublabel: 'Aplica-se a níveis sem painel próprio',
        def: LEVELS[0],
        accent: '#F59E0B',
      },
      {
        key: '0',
        label: `Tutorial · ${TUTORIAL_LEVEL.title}`,
        sublabel: 'Casa da Fada',
        def: TUTORIAL_LEVEL,
        accent: '#C084FC',
      },
      ...LEVELS.map((lvl) => {
        const ch = getStoryChapter(lvl.storyChapter);
        return {
          key: String(lvl.level),
          label: `Nível ${lvl.level} · ${lvl.title}`,
          sublabel: ch.title,
          def: lvl,
          accent: ch.accentColor,
        };
      }),
      ...customLevels.map((lvl, idx) => ({
        key: lvl.customId ?? `custom-${idx}`,
        label: `Personalizado · ${lvl.title}`,
        sublabel: `${lvl.moves} jogadas`,
        def: lvl,
        accent: '#38BDF8',
      })),
    ];
    return items;
  }, [customLevels]);

  const [selectedLevelKey, setSelectedLevelKey] = useState<string>('1');
  const [selectedKind, setSelectedKind] = useState<LevelPanelKind>('entry');
  const [draft, setDraft] = useState<LevelPanelConfig>(() => {
    const existing = store[getPanelStoreKey('1', 'entry')];
    return existing ? { ...existing } : createDefaultPanelConfig('1', 'entry', customLevels);
  });
  const [dirty, setDirty] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('panel');
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [fullscreenTest, setFullscreenTest] = useState<boolean>(false);
  const [galleryTarget, setGalleryTarget] = useState<'bg' | 'hero' | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'scene' | 'character'>('all');
  const [bgUrlInput, setBgUrlInput] = useState<string>('');
  const [heroUrlInput, setHeroUrlInput] = useState<string>('');
  const [dragOverTarget, setDragOverTarget] = useState<'bg' | 'hero' | null>(null);
  const [pasteTarget, setPasteTarget] = useState<'bg' | 'hero'>('hero');

  // Preview simulation values (for testing stars, coin counter & objectives live)
  const [simCoins, setSimCoins] = useState<number>(480);
  const [simMovesLeft, setSimMovesLeft] = useState<number>(6);

  // Custom reward badge form
  const [newRewardLabel, setNewRewardLabel] = useState<string>('');
  const [newRewardValue, setNewRewardValue] = useState<string>('');
  const [newRewardColor, setNewRewardColor] = useState<string>('#F59E0B');

  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  const showToast = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activeLevelOption = useMemo(
    () => levelOptions.find((o) => o.key === selectedLevelKey) ?? levelOptions[0],
    [levelOptions, selectedLevelKey]
  );

  const loadSlot = useCallback(
    (levelKey: string, kind: LevelPanelKind) => {
      const existing = store[getPanelStoreKey(levelKey, kind)];
      const next = existing
        ? {
            ...existing,
            effects: existing.effects.map((e) => ({ ...e })),
            customRewards: existing.customRewards.map((r) => ({ ...r })),
          }
        : createDefaultPanelConfig(levelKey, kind, customLevels);
      setSelectedLevelKey(levelKey);
      setSelectedKind(kind);
      setDraft(next);
      setDirty(false);
      setBgUrlInput('');
      setHeroUrlInput('');
      setReplayNonce((n) => n + 1);
    },
    [customLevels, store]
  );

  const updateDraft = useCallback((patch: Partial<LevelPanelConfig>, replay = false) => {
    setDraft((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
    setDirty(true);
    if (replay) setReplayNonce((n) => n + 1);
  }, []);

  const handleImageFile = useCallback(
    async (file: File, target: 'bg' | 'hero') => {
      try {
        const dataUrl = await readImageFileAsDataUrl(file);
        if (target === 'bg') {
          updateDraft({ bgImageSrc: dataUrl });
          showToast('Imagem de fundo carregada!');
        } else {
          updateDraft({ heroImageSrc: dataUrl });
          showToast('Imagem principal carregada!');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao ler a imagem.';
        showToast(msg, 'err');
      }
    },
    [showToast, updateDraft]
  );

  // Support Ctrl+V clipboard image paste anywhere in the editor
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleImageFile(file, pasteTarget);
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile, pasteTarget]);

  const handleSave = useCallback(
    (forceEnable: boolean) => {
      const toSave: LevelPanelConfig = {
        ...draft,
        levelKey: selectedLevelKey,
        kind: selectedKind,
        enabled: forceEnable ? true : draft.enabled,
        updatedAt: Date.now(),
      };
      const ok = onSavePanel(toSave);
      if (ok) {
        setDraft(toSave);
        setDirty(false);
        showToast(
          toSave.enabled
            ? 'Painel guardado e ativado no jogo!'
            : 'Rascunho guardado (desativado no jogo).'
        );
      } else {
        showToast('Espaço local cheio. Usa imagens mais pequenas ou da galeria.', 'err');
      }
    },
    [draft, onSavePanel, selectedKind, selectedLevelKey, showToast]
  );

  const handleApplyToAll = useCallback(() => {
    const globalCopy: LevelPanelConfig = {
      ...draft,
      id: makeId('lp'),
      levelKey: 'default',
      kind: selectedKind,
      enabled: true,
      updatedAt: Date.now(),
    };
    const ok = onSavePanel(globalCopy);
    if (ok) {
      showToast(`Aplicado como padrão para todos os níveis (${PANEL_KIND_META[selectedKind].shortLabel})!`);
    } else {
      showToast('Espaço local cheio ao aplicar a todos os níveis.', 'err');
    }
  }, [draft, onSavePanel, selectedKind, showToast]);

  const handleResetSlot = useCallback(() => {
    onDeletePanel(selectedLevelKey, selectedKind);
    const fresh = createDefaultPanelConfig(selectedLevelKey, selectedKind, customLevels);
    setDraft(fresh);
    setDirty(false);
    setReplayNonce((n) => n + 1);
    showToast('Painel reposto para os valores originais.');
  }, [customLevels, onDeletePanel, selectedKind, selectedLevelKey, showToast]);

  const handleToggleEffect = useCallback(
    (type: EffectType) => {
      const exists = draft.effects.find((e) => e.type === type);
      if (exists) {
        updateDraft({ effects: draft.effects.filter((e) => e.type !== type) });
      } else {
        const meta = EFFECT_CATALOG.find((c) => c.type === type);
        updateDraft({
          effects: [
            ...draft.effects,
            {
              id: makeId('fx'),
              type,
              speed: 1,
              density: 2,
              color: meta?.defaultColor ?? '#FDE047',
            },
          ],
        });
      }
    },
    [draft.effects, updateDraft]
  );

  const handleUpdateEffect = useCallback(
    (id: string, patch: Partial<{ speed: number; density: number; color: string }>) => {
      updateDraft({
        effects: draft.effects.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      });
    },
    [draft.effects, updateDraft]
  );

  const handleAddCustomReward = useCallback(
    (label?: string, value?: string, color?: string) => {
      const finalLabel = (label ?? newRewardLabel).trim();
      const finalValue = (value ?? newRewardValue).trim();
      if (!finalLabel) {
        showToast('Escreve o nome do prémio (ex.: XP ou Poção).', 'err');
        return;
      }
      const nextReward: CustomRewardBadge = {
        id: makeId('rew'),
        label: finalLabel.slice(0, 28),
        value: finalValue.slice(0, 20),
        color: color ?? newRewardColor,
      };
      updateDraft({ customRewards: [...draft.customRewards, nextReward] });
      if (!label) {
        setNewRewardLabel('');
        setNewRewardValue('');
      }
    },
    [draft.customRewards, newRewardColor, newRewardLabel, newRewardValue, showToast, updateDraft]
  );

  const handleRemoveCustomReward = useCallback(
    (id: string) => {
      updateDraft({ customRewards: draft.customRewards.filter((r) => r.id !== id) });
    },
    [draft.customRewards, updateDraft]
  );

  const handleExportJson = useCallback(() => {
    const json = JSON.stringify(draft, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `painel-${selectedLevelKey}-${selectedKind}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Painel exportado em JSON!');
  }, [draft, selectedKind, selectedLevelKey, showToast]);

  const handleImportJsonFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const valid = validateImportedPanelConfig(parsed, selectedLevelKey, selectedKind);
        if (!valid) {
          showToast('Ficheiro JSON inválido para painel de nível.', 'err');
          return;
        }
        setDraft(valid);
        setDirty(true);
        setReplayNonce((n) => n + 1);
        showToast('Painel importado! Carrega em Guardar para aplicar.');
      } catch {
        showToast('Não foi possível ler o ficheiro JSON.', 'err');
      }
    },
    [selectedKind, selectedLevelKey, showToast]
  );

  // Simulated stats for live preview stage
  const previewLevel: LevelDefinition = useMemo(() => {
    if (activeLevelOption) return activeLevelOption.def;
    return getLevelDefinition(1);
  }, [activeLevelOption]);

  const previewStats: LevelPanelStats = useMemo(() => {
    const collected: Record<string, number> = {};
    for (const obj of previewLevel.objectives) {
      collected[obj.resource] =
        selectedKind === 'victory'
          ? obj.target
          : selectedKind === 'defeat'
            ? Math.max(0, Math.floor(obj.target * 0.65))
            : 0;
    }
    return {
      coins: selectedKind === 'entry' ? 0 : simCoins,
      bestCoins: Math.max(simCoins, 620),
      walletCoins: 1250 + (selectedKind === 'victory' ? simCoins + draft.bonusCoins : 0),
      movesLeft: selectedKind === 'defeat' ? 0 : Math.min(simMovesLeft, previewLevel.moves),
      collected,
      relicsDelivered:
        selectedKind === 'victory' ? previewLevel.relicTarget ?? 0 : 0,
      hasNextLevel: !previewLevel.isCustom && previewLevel.level < LEVELS.length,
    };
  }, [draft.bonusCoins, previewLevel, selectedKind, simCoins, simMovesLeft]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'all') return INTERLUDE_GALLERY;
    return INTERLUDE_GALLERY.filter((item) => item.category === galleryFilter);
  }, [galleryFilter]);

  const getSlotStatus = useCallback(
    (levelKey: string, kind: LevelPanelKind) => {
      const cfg = store[getPanelStoreKey(levelKey, kind)];
      if (!cfg) return 'none' as const;
      return cfg.enabled ? ('active' as const) : ('draft' as const);
    },
    [store]
  );

  const isSavedInStore = Boolean(store[getPanelStoreKey(selectedLevelKey, selectedKind)]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D18] text-slate-100 flex flex-col overflow-hidden">
      {/* Top Studio Header */}
      <header className="shrink-0 bg-[#13172A] border-b border-white/10 px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <LayoutTemplate className="w-4 h-4 text-amber-300 shrink-0" />
              <h1 className="font-display text-sm md:text-base font-bold text-white truncate">
                Editor de Painéis de Nível
              </h1>
              {dirty && (
                <span className="hidden sm:inline text-[10px] font-bold text-amber-300">
                  • por guardar
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setReplayNonce((n) => n + 1)}
            title="Rever animação do painel"
            className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-cyan-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Rever</span>
          </button>
          <button
            onClick={() => setFullscreenTest(true)}
            className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-300/40 text-xs font-bold text-fuchsia-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Testar Ecrã</span>
          </button>
          <button
            onClick={() => handleSave(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 shadow-[0_2px_0_#92400E] hover:brightness-105 cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar e Ativar</span>
          </button>
        </div>
      </header>

      {/* Toast Feedback Banner */}
      {toast && (
        <div
          className={`shrink-0 px-3 py-1.5 text-center text-xs font-bold border-b ${
            toast.tone === 'ok'
              ? 'bg-emerald-500/20 border-emerald-400/35 text-emerald-200'
              : 'bg-rose-500/25 border-rose-400/40 text-rose-200'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Main Responsive 3-Tier Studio Layout */}
      <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[minmax(285px,44%)_1fr] xl:grid-cols-[260px_minmax(320px,1fr)_410px] overflow-hidden">
        {/* LEFT SIDEBAR (xl+): Level Picker List */}
        <aside className="hidden xl:flex flex-col bg-[#0F1322] border-r border-white/10 min-h-0 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-white/10">
            <div className="text-xs font-display font-bold text-amber-200">Escolher Nível</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pontos verdes indicam painéis ativos (E / V / D).
            </p>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-2 flex flex-col gap-1.5">
            {levelOptions.map((opt) => {
              const selected = opt.key === selectedLevelKey;
              const sE = getSlotStatus(opt.key, 'entry');
              const sV = getSlotStatus(opt.key, 'victory');
              const sD = getSlotStatus(opt.key, 'defeat');
              return (
                <button
                  key={opt.key}
                  onClick={() => loadSlot(opt.key, selectedKind)}
                  className={`w-full rounded-xl px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-amber-400/16 border-amber-300/60'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/8'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">{opt.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {(['E', 'V', 'D'] as const).map((code, idx) => {
                        const st = idx === 0 ? sE : idx === 1 ? sV : sD;
                        return (
                          <span
                            key={code}
                            title={
                              idx === 0 ? 'Entrada' : idx === 1 ? 'Vitória' : 'Derrota'
                            }
                            className={`w-4 h-4 rounded text-[9px] font-extrabold flex items-center justify-center ${
                              st === 'active'
                                ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/50'
                                : st === 'draft'
                                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                                  : 'bg-white/5 text-slate-500'
                            }`}
                          >
                            {code}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div
                    className="text-[10px] font-semibold truncate mt-0.5"
                    style={{ color: opt.accent }}
                  >
                    {opt.sublabel}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER STAGE: Level Picker (< xl) + Panel Kind Switcher + Live 9:16 Preview */}
        <section className="shrink-0 md:shrink md:min-h-0 flex flex-col bg-[#0D101D] border-b md:border-b-0 md:border-r border-white/10 overflow-hidden">
          {/* Compact Level Selector (visible below xl) + Kind Switcher */}
          <div className="shrink-0 p-2.5 border-b border-white/10 bg-[#121628] flex flex-col gap-2">
            <div className="xl:hidden flex items-center gap-2">
              <label
                htmlFor="lp-level-select"
                className="text-[11px] font-bold text-slate-300 shrink-0"
              >
                Nível:
              </label>
              <select
                id="lp-level-select"
                value={selectedLevelKey}
                onChange={(e) => loadSlot(e.target.value, selectedKind)}
                className="flex-1 min-w-0 rounded-xl bg-[#0B0E1A] border border-white/15 px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-300/70"
              >
                {levelOptions.map((opt) => {
                  const hasAny =
                    getSlotStatus(opt.key, 'entry') === 'active' ||
                    getSlotStatus(opt.key, 'victory') === 'active' ||
                    getSlotStatus(opt.key, 'defeat') === 'active';
                  return (
                    <option key={opt.key} value={opt.key}>
                      {hasAny ? '★ ' : ''}
                      {opt.label}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Panel Kind Switcher: Entrada | Vitória | Derrota */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['entry', 'victory', 'defeat'] as LevelPanelKind[]).map((kind) => {
                const active = selectedKind === kind;
                const status = getSlotStatus(selectedLevelKey, kind);
                return (
                  <button
                    key={kind}
                    onClick={() => loadSlot(selectedLevelKey, kind)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-display font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      active
                        ? kind === 'victory'
                          ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                          : kind === 'defeat'
                            ? 'bg-rose-500/20 border-rose-400/70 text-rose-200'
                            : 'bg-cyan-500/20 border-cyan-300/70 text-cyan-200'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
                    }`}
                  >
                    <span>{PANEL_KIND_META[kind].shortLabel}</span>
                    {status === 'active' && (
                      <span
                        className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                        title="Ativo no jogo"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Compact Preview Strip (< md) */}
          <div className="flex md:hidden items-center gap-3 p-2.5 bg-[#0A0D18]">
            <div className="relative h-[196px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/15 bg-[#090D16] shrink-0 shadow-lg">
              <LevelPanelView
                config={draft}
                level={previewLevel}
                stats={previewStats}
                mode="preview"
                compact
                muted={muted}
                replayNonce={replayNonce}
                onPrimaryAction={() => setReplayNonce((n) => n + 1)}
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <div className="text-xs font-display font-bold text-white truncate">
                {PANEL_KIND_META[selectedKind].label}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                {PANEL_KIND_META[selectedKind].description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-cyan-200 flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Rever</span>
                </button>
                <button
                  onClick={() => setFullscreenTest(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-300/40 text-[11px] font-bold text-fuchsia-100 flex items-center gap-1 cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Ecrã Inteiro</span>
                </button>
              </div>
              <div className="text-[10px] font-semibold text-slate-400">
                Estado:{' '}
                <span className={draft.enabled ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                  {draft.enabled ? 'Ativo no jogo' : 'Desativado (rascunho)'}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop / Tablet Live 9:16 Phone Stage (md+) */}
          <div className="hidden md:flex flex-1 min-h-0 flex-col items-center justify-center p-4 overflow-hidden">
            <div className="relative h-full max-h-[650px] aspect-[9/16] max-w-full rounded-[28px] overflow-hidden border-2 border-white/18 bg-[#090D16] shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
              <LevelPanelView
                config={draft}
                level={previewLevel}
                stats={previewStats}
                mode="preview"
                muted={muted}
                replayNonce={replayNonce}
                onPrimaryAction={() => setReplayNonce((n) => n + 1)}
                onRetry={() => setReplayNonce((n) => n + 1)}
                onOpenLevelSelect={() => showToast('Botão "Níveis" na pré-visualização.')}
                onGoMenu={() => showToast('Botão "Menu" na pré-visualização.')}
              />
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">
                {activeLevelOption?.label} · {PANEL_KIND_META[selectedKind].shortLabel}
              </span>
              <span
                className={`font-bold ${
                  draft.enabled ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {draft.enabled ? '● Ativo' : '○ Inativo'}
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR: 4 Single-Line Tabs */}
        <aside className="flex-1 min-h-0 flex flex-col bg-[#121628] overflow-hidden">
          {/* Inspector Tabs */}
          <div className="shrink-0 grid grid-cols-4 gap-1 p-2 border-b border-white/10 bg-[#151A30]">
            {(
              [
                { id: 'panel', label: 'Painel', icon: LayoutTemplate },
                { id: 'images', label: 'Imagens', icon: ImageIcon },
                { id: 'anim', label: 'Animação', icon: Sparkles },
                { id: 'values', label: 'Valores', icon: Trophy },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setInspectorTab(tab.id)}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-display font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-[#1A1204]'
                      : 'bg-white/[0.04] hover:bg-white/[0.09] text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Inspector Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 flex flex-col gap-4">
            {/* TAB 1: PAINEL (Status, Layout, Theme, Copy, Sound, Actions) */}
            {inspectorTab === 'panel' && (
              <>
                {/* Enable Switch */}
                <button
                  type="button"
                  onClick={() => updateDraft({ enabled: !draft.enabled })}
                  className={`w-full rounded-2xl p-3 border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    draft.enabled
                      ? 'bg-emerald-500/15 border-emerald-400/50'
                      : 'bg-white/[0.04] border-white/12'
                  }`}
                >
                  <div>
                    <div className="font-display text-xs font-bold text-white">
                      Usar este painel no jogo
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {draft.enabled
                        ? 'Ativo! Vai aparecer automaticamente neste nível.'
                        : 'Desativado — o jogo usa o painel padrão.'}
                    </div>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      draft.enabled ? 'bg-emerald-400' : 'bg-slate-600'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        draft.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </button>

                {/* Layout Mode */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Formato do Painel
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { value: 'card', label: 'Cartão Modal' },
                        { value: 'fullscreen', label: 'Ecrã Inteiro' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => updateDraft({ layout: opt.value }, true)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                          draft.layout === opt.value
                            ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                            : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Swatches */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Tema Visual
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {PANEL_THEME_OPTIONS.map((t) => {
                      const active = draft.theme === t.value;
                      return (
                        <button
                          key={t.value}
                          onClick={() => updateDraft({ theme: t.value })}
                          className={`px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                            active
                              ? 'bg-white/12 border-amber-300 text-white'
                              : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-slate-300'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: t.swatch }}
                          />
                          <span className="text-[11px] font-bold truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Text Fields */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Textos do Painel
                  </label>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Etiqueta de Topo
                    </div>
                    <input
                      type="text"
                      value={draft.badgeText}
                      onChange={(e) => updateDraft({ badgeText: e.target.value })}
                      placeholder="Ex.: Nível 1 · Oficina da Fada"
                      className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300/70"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Título Principal
                    </div>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => updateDraft({ title: e.target.value })}
                      placeholder="Ex.: Poção Pronta!"
                      className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-amber-300/70"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">Subtítulo</div>
                    <input
                      type="text"
                      value={draft.subtitle}
                      onChange={(e) => updateDraft({ subtitle: e.target.value })}
                      placeholder="Ex.: Encomenda da Fada Lumina"
                      className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300/70"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Mensagem / Fala da Fada
                    </div>
                    <textarea
                      rows={3}
                      value={draft.message}
                      onChange={(e) => updateDraft({ message: e.target.value })}
                      placeholder="Escreve uma mensagem de boas-vindas ou celebração..."
                      className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs text-white resize-none focus:outline-none focus:border-amber-300/70"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Texto do Botão Principal
                    </div>
                    <input
                      type="text"
                      value={draft.primaryButtonLabel}
                      onChange={(e) => updateDraft({ primaryButtonLabel: e.target.value })}
                      placeholder="Ex.: Começar Nível / Próximo Nível"
                      className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300/70"
                    />
                  </div>
                </div>

                {/* Sound Cue */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Som ao Abrir o Painel</span>
                  </label>
                  <select
                    value={draft.soundCue}
                    onChange={(e) =>
                      updateDraft({ soundCue: e.target.value as LevelPanelConfig['soundCue'] }, true)
                    }
                    className="w-full rounded-xl bg-[#0B0E1A] border border-white/15 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-amber-300/70"
                  >
                    {PANEL_SOUND_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Actions: Apply to all, Export/Import, Reset */}
                <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
                  {selectedLevelKey !== 'default' && (
                    <button
                      onClick={handleApplyToAll}
                      className="w-full py-2 px-3 rounded-xl bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-300/40 text-xs font-bold text-cyan-100 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Aplicar como Padrão a Todos os Níveis</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleExportJson}
                      className="py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar JSON</span>
                    </button>

                    <label className="relative py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer overflow-hidden">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Importar JSON</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImportJsonFile(f);
                          e.target.value = '';
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                  </div>

                  {isSavedInStore && (
                    <button
                      onClick={handleResetSlot}
                      className="w-full py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-xs font-bold text-rose-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Repor Painel Padrão deste Nível</span>
                    </button>
                  )}
                </div>
              </>
            )}

            {/* TAB 2: IMAGENS (Background + Hero PNG, Upload, Drag & Drop, Ctrl+V, Gallery, URL, Y-Axis & Mirror) */}
            {inspectorTab === 'images' && (
              <>
                {/* Ctrl+V Paste Target Hint */}
                <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-300">
                    Colar imagem (<strong className="text-white">Ctrl+V</strong>) em:
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPasteTarget('hero')}
                      className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                        pasteTarget === 'hero'
                          ? 'bg-amber-400 text-[#1A1204]'
                          : 'bg-white/8 text-slate-300'
                      }`}
                    >
                      Personagem
                    </button>
                    <button
                      onClick={() => setPasteTarget('bg')}
                      className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                        pasteTarget === 'bg'
                          ? 'bg-amber-400 text-[#1A1204]'
                          : 'bg-white/8 text-slate-300'
                      }`}
                    >
                      Fundo
                    </button>
                  </div>
                </div>

                {/* HERO / CHARACTER IMAGE SECTION */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverTarget('hero');
                  }}
                  onDragLeave={() => setDragOverTarget(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverTarget(null);
                    const f = e.dataTransfer.files?.[0];
                    if (f) void handleImageFile(f, 'hero');
                  }}
                  className={`rounded-2xl border p-3 flex flex-col gap-3 transition-colors ${
                    dragOverTarget === 'hero'
                      ? 'bg-amber-400/15 border-amber-300'
                      : 'bg-[#0D1120] border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-xs font-bold text-amber-200">
                        Imagem Principal / Personagem (PNG)
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Carrega do PC, arrasta para aqui ou escolhe na galeria
                      </div>
                    </div>
                    {draft.heroImageSrc && (
                      <button
                        onClick={() => updateDraft({ heroImageSrc: '' })}
                        className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 cursor-pointer"
                        title="Remover imagem principal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="relative py-2 px-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/50 text-xs font-bold text-amber-100 flex items-center justify-center gap-1.5 cursor-pointer overflow-hidden">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Carregar PC</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImageFile(f, 'hero');
                          e.target.value = '';
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                    <button
                      onClick={() => {
                        setGalleryFilter('character');
                        setGalleryTarget('hero');
                      }}
                      className="py-2 px-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-fuchsia-300" />
                      <span>Galeria</span>
                    </button>
                  </div>

                  {/* URL Link Input */}
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={heroUrlInput}
                        onChange={(e) => setHeroUrlInput(e.target.value)}
                        placeholder="Ou cola um link de imagem..."
                        className="w-full rounded-xl bg-[#090C16] border border-white/12 pl-8 pr-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-amber-300/60"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (!heroUrlInput.trim()) return;
                        updateDraft({ heroImageSrc: heroUrlInput.trim() });
                        setHeroUrlInput('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Usar
                    </button>
                  </div>

                  {/* Hero Size, X, Y, Mirror, Idle */}
                  {draft.heroImageSrc && (
                    <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
                          <span>Tamanho</span>
                          <span className="tabular-nums text-amber-200">{draft.heroWidthPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={130}
                          value={draft.heroWidthPct}
                          onChange={(e) => updateDraft({ heroWidthPct: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
                          <span>Posição Horizontal (X)</span>
                          <span className="tabular-nums text-amber-200">{draft.heroX}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={draft.heroX}
                          onChange={(e) => updateDraft({ heroX: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                          <span>Posição Vertical (Eixo Y)</span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                updateDraft({ heroY: Math.max(-20, draft.heroY - 2) })
                              }
                              className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                            >
                              −
                            </button>
                            <span className="tabular-nums text-amber-200 w-9 text-center">
                              {draft.heroY}%
                            </span>
                            <button
                              onClick={() =>
                                updateDraft({ heroY: Math.min(120, draft.heroY + 2) })
                              }
                              className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={-20}
                          max={120}
                          value={draft.heroY}
                          onChange={(e) => updateDraft({ heroY: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => updateDraft({ heroFlipX: !draft.heroFlipX })}
                          className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                            draft.heroFlipX
                              ? 'bg-cyan-500/20 border-cyan-300/60 text-cyan-200'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" />
                          <span>Espelhar Y</span>
                        </button>

                        <select
                          value={draft.heroIdleAnim}
                          onChange={(e) =>
                            updateDraft({
                              heroIdleAnim: e.target.value as LevelPanelConfig['heroIdleAnim'],
                            })
                          }
                          className="rounded-xl bg-[#090C16] border border-white/15 px-2 py-1.5 text-[11px] font-bold text-white"
                        >
                          {PANEL_HERO_IDLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* BACKGROUND IMAGE SECTION */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverTarget('bg');
                  }}
                  onDragLeave={() => setDragOverTarget(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverTarget(null);
                    const f = e.dataTransfer.files?.[0];
                    if (f) void handleImageFile(f, 'bg');
                  }}
                  className={`rounded-2xl border p-3 flex flex-col gap-3 transition-colors ${
                    dragOverTarget === 'bg'
                      ? 'bg-cyan-400/15 border-cyan-300'
                      : 'bg-[#0D1120] border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-xs font-bold text-cyan-200">
                        Imagem de Fundo do Painel
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Cenário atrás do texto e dos valores ganhos
                      </div>
                    </div>
                    {draft.bgImageSrc && (
                      <button
                        onClick={() => updateDraft({ bgImageSrc: '' })}
                        className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 cursor-pointer"
                        title="Remover imagem de fundo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="relative py-2 px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/50 text-xs font-bold text-cyan-100 flex items-center justify-center gap-1.5 cursor-pointer overflow-hidden">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Carregar PC</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImageFile(f, 'bg');
                          e.target.value = '';
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                    <button
                      onClick={() => {
                        setGalleryFilter('scene');
                        setGalleryTarget('bg');
                      }}
                      className="py-2 px-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
                      <span>Galeria</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={bgUrlInput}
                        onChange={(e) => setBgUrlInput(e.target.value)}
                        placeholder="Ou cola um link de cenário..."
                        className="w-full rounded-xl bg-[#090C16] border border-white/12 pl-8 pr-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-cyan-300/60"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (!bgUrlInput.trim()) return;
                        updateDraft({ bgImageSrc: bgUrlInput.trim() });
                        setBgUrlInput('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Usar
                    </button>
                  </div>

                  {draft.bgImageSrc && (
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
                        <span>Visibilidade do Fundo</span>
                        <span className="tabular-nums text-cyan-200">
                          {Math.round(draft.bgOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={Math.round(draft.bgOpacity * 100)}
                        onChange={(e) =>
                          updateDraft({ bgOpacity: Number(e.target.value) / 100 })
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB 3: ANIMAÇÃO (Entrance, Background Camera, Atmospheric/Celebration Effects) */}
            {inspectorTab === 'anim' && (
              <>
                {/* Entrance Animation */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Animação de Entrada do Painel
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PANEL_ENTER_ANIM_OPTIONS.map((opt) => {
                      const active = draft.enterAnim === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => updateDraft({ enterAnim: opt.value }, true)}
                          className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400/20 border-amber-300/75 text-white'
                              : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="text-xs font-bold">{opt.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                            {opt.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Background Camera Motion */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Movimento de Câmara do Fundo
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PANEL_CAMERA_OPTIONS.map((cam) => {
                      const active = draft.bgCamera === cam.value;
                      return (
                        <button
                          key={cam.value}
                          onClick={() => updateDraft({ bgCamera: cam.value }, true)}
                          className={`py-2 px-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-cyan-500/20 border-cyan-300/70 text-cyan-100'
                              : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300'
                          }`}
                        >
                          {cam.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Counter Roll-up Toggle */}
                <button
                  type="button"
                  onClick={() => updateDraft({ animateCounters: !draft.animateCounters }, true)}
                  className="w-full rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="text-left">
                    <div className="text-xs font-bold text-white">Contagem Animada de Moedas</div>
                    <div className="text-[10px] text-slate-400">
                      Os números sobem rapidamente até ao total ganho
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                      draft.animateCounters
                        ? 'bg-emerald-400/25 text-emerald-200'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {draft.animateCounters ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Atmospheric / Celebration Particles */}
                <div className="flex flex-col gap-2">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Efeitos Especiais e Partículas
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {EFFECT_CATALOG.map((item) => {
                      const active = draft.effects.some((e) => e.type === item.type);
                      return (
                        <button
                          key={item.type}
                          onClick={() => handleToggleEffect(item.type)}
                          className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-fuchsia-500/22 border-fuchsia-300/70 text-white'
                              : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold truncate">{item.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-fuchsia-200 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {item.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Effect Fine-Tuning */}
                  {draft.effects.length > 0 && (
                    <div className="flex flex-col gap-2 mt-1">
                      {draft.effects.map((fx) => {
                        const meta = EFFECT_CATALOG.find((c) => c.type === fx.type);
                        return (
                          <div
                            key={fx.id}
                            className="rounded-xl bg-[#0B0E1A] border border-white/10 p-2.5 flex flex-col gap-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-fuchsia-200">
                                {meta?.label ?? fx.type}
                              </span>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={fx.color}
                                  onChange={(e) =>
                                    handleUpdateEffect(fx.id, { color: e.target.value })
                                  }
                                  className="w-6 h-5 rounded bg-transparent border-0 cursor-pointer"
                                />
                                <button
                                  onClick={() => handleToggleEffect(fx.type)}
                                  className="text-rose-300 hover:text-rose-200 cursor-pointer"
                                  title="Remover efeito"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                              <label className="flex flex-col gap-1">
                                <span>Velocidade ({fx.speed}×)</span>
                                <input
                                  type="range"
                                  min={1}
                                  max={3}
                                  value={fx.speed}
                                  onChange={(e) =>
                                    handleUpdateEffect(fx.id, { speed: Number(e.target.value) })
                                  }
                                  className="accent-fuchsia-400"
                                />
                              </label>
                              <label className="flex flex-col gap-1">
                                <span>Quantidade ({fx.density})</span>
                                <input
                                  type="range"
                                  min={1}
                                  max={3}
                                  value={fx.density}
                                  onChange={(e) =>
                                    handleUpdateEffect(fx.id, { density: Number(e.target.value) })
                                  }
                                  className="accent-fuchsia-400"
                                />
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB 4: VALORES (Stats Toggles, Bonus Coins, Custom Rewards, Preview Simulator) */}
            {inspectorTab === 'values' && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Valores Visíveis no Painel
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { key: 'showStars', label: 'Estrelas (1–3)' },
                        { key: 'showCoins', label: 'Moedas Ganhas' },
                        { key: 'showMoves', label: 'Jogadas' },
                        { key: 'showObjectives', label: 'Objetivos' },
                        { key: 'showBestScore', label: 'Recorde' },
                        { key: 'showWallet', label: 'Carteira Total' },
                      ] as const
                    ).map((item) => {
                      const active = draft[item.key];
                      return (
                        <button
                          key={item.key}
                          onClick={() => updateDraft({ [item.key]: !active }, item.key === 'showStars')}
                          className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            active
                              ? 'bg-emerald-500/18 border-emerald-400/55 text-emerald-100'
                              : 'bg-white/[0.03] border-white/10 text-slate-400'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[10px] font-extrabold shrink-0">
                            {active ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Extra Bonus Coins */}
                <div className="rounded-2xl bg-[#0D1120] border border-amber-300/30 p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-xs font-bold text-amber-200">
                        Moedas de Bónus Extra
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedKind === 'victory'
                          ? 'Somadas automaticamente à carteira ao vencer!'
                          : 'Exibidas como prémio de destaque no painel.'}
                      </div>
                    </div>
                    <span className="font-display text-base font-bold text-amber-300 tabular-nums">
                      +{draft.bonusCoins}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateDraft({ bonusCoins: Math.max(0, draft.bonusCoins - 10) }, true)
                      }
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={500}
                      step={10}
                      value={draft.bonusCoins}
                      onChange={(e) =>
                        updateDraft({ bonusCoins: Number(e.target.value) }, true)
                      }
                      className="flex-1 accent-amber-400"
                    />
                    <button
                      onClick={() =>
                        updateDraft({ bonusCoins: Math.min(500, draft.bonusCoins + 10) }, true)
                      }
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Custom Reward Chips */}
                <div className="rounded-2xl bg-[#0D1120] border border-white/12 p-3 flex flex-col gap-2.5">
                  <div className="font-display text-xs font-bold text-white">
                    Prémios e Valores Personalizados
                  </div>

                  {/* Quick presets */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => handleAddCustomReward('Experiência', '+150 XP', '#38BDF8')}
                      className="px-2 py-1 rounded-lg bg-sky-500/18 hover:bg-sky-500/30 border border-sky-300/35 text-[10px] font-bold text-sky-200 cursor-pointer"
                    >
                      + 150 XP
                    </button>
                    <button
                      onClick={() => handleAddCustomReward('Poção Rara', '+1', '#E879F9')}
                      className="px-2 py-1 rounded-lg bg-fuchsia-500/18 hover:bg-fuchsia-500/30 border border-fuchsia-300/35 text-[10px] font-bold text-fuchsia-200 cursor-pointer"
                    >
                      + Poção Rara
                    </button>
                    <button
                      onClick={() => handleAddCustomReward('Bónus Combo', '×2', '#34D399')}
                      className="px-2 py-1 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/30 border border-emerald-300/35 text-[10px] font-bold text-emerald-200 cursor-pointer"
                    >
                      + Bónus ×2
                    </button>
                  </div>

                  {/* Existing rewards */}
                  {draft.customRewards.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      {draft.customRewards.map((rew) => (
                        <div
                          key={rew.id}
                          className="rounded-xl bg-[#090C16] border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: rew.color }}
                            />
                            <span className="text-xs font-bold text-white truncate">
                              {rew.label}
                            </span>
                            {rew.value && (
                              <span
                                className="text-xs font-extrabold tabular-nums shrink-0"
                                style={{ color: rew.color }}
                              >
                                {rew.value}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => handleRemoveCustomReward(rew.id)}
                            className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                            title="Remover"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add custom reward inputs */}
                  <div className="grid grid-cols-[1fr_92px] gap-1.5">
                    <input
                      type="text"
                      value={newRewardLabel}
                      onChange={(e) => setNewRewardLabel(e.target.value)}
                      placeholder="Etiqueta (ex.: Medalha)"
                      className="rounded-xl bg-[#090C16] border border-white/12 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300/60"
                    />
                    <input
                      type="text"
                      value={newRewardValue}
                      onChange={(e) => setNewRewardValue(e.target.value)}
                      placeholder="+100"
                      className="rounded-xl bg-[#090C16] border border-white/12 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300/60"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {REWARD_COLOR_SWATCHES.map((col) => (
                        <button
                          key={col}
                          onClick={() => setNewRewardColor(col)}
                          className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                            newRewardColor === col ? 'border-white scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => handleAddCustomReward()}
                      className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-xs font-bold text-amber-100 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </div>

                {/* Live Preview Simulator */}
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    <Sliders className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Simular Resultado na Pré-visualização</span>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                      <span>Moedas da partida</span>
                      <span className="tabular-nums font-bold text-amber-300">{simCoins}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1500}
                      step={20}
                      value={simCoins}
                      onChange={(e) => setSimCoins(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                      <span>Jogadas restantes (define 1–3 estrelas)</span>
                      <span className="tabular-nums font-bold text-cyan-200">{simMovesLeft}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(12, previewLevel.moves)}
                      value={simMovesLeft}
                      onChange={(e) => {
                        setSimMovesLeft(Number(e.target.value));
                        setReplayNonce((n) => n + 1);
                      }}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Gallery Picker Modal */}
      {galleryTarget && (
        <div className="fixed inset-0 z-60 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[82vh] rounded-3xl bg-[#14182D] border border-white/15 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-white">
                Escolher da Galeria ({galleryTarget === 'bg' ? 'Fundo' : 'Personagem'})
              </h3>
              <button
                onClick={() => setGalleryTarget(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2 border-b border-white/10 flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tudo' },
                  { id: 'scene', label: 'Cenários' },
                  { id: 'character', label: 'Personagens' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setGalleryFilter(f.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                    galleryFilter === f.id
                      ? 'bg-amber-400 text-[#1A1204]'
                      : 'bg-white/8 text-slate-300 hover:bg-white/14'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredGallery.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => {
                    if (galleryTarget === 'bg') {
                      updateDraft({ bgImageSrc: asset.src });
                    } else {
                      updateDraft({ heroImageSrc: asset.src });
                    }
                    setGalleryTarget(null);
                    showToast(`"${asset.label}" aplicada!`);
                  }}
                  className="rounded-2xl bg-[#0B0E1A] hover:bg-[#19203A] border border-white/12 hover:border-amber-300/70 p-2 flex flex-col gap-1.5 text-left cursor-pointer transition-colors"
                >
                  <div className="w-full h-24 rounded-xl bg-black/40 overflow-hidden flex items-center justify-center">
                    <img
                      src={asset.src}
                      alt={asset.label}
                      className={`w-full h-full ${
                        asset.category === 'character' ? 'object-contain' : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="text-[11px] font-bold text-slate-200 truncate">{asset.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Live Interactive Test Modal */}
      {fullscreenTest && (
        <div className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative h-full max-h-[760px] aspect-[9/16] max-w-full rounded-[32px] overflow-hidden border-2 border-amber-300/50 shadow-2xl bg-[#090D16]">
            <LevelPanelView
              config={draft}
              level={previewLevel}
              stats={previewStats}
              mode="play"
              muted={muted}
              replayNonce={replayNonce}
              onPrimaryAction={() => setFullscreenTest(false)}
              onRetry={() => setReplayNonce((n) => n + 1)}
              onOpenLevelSelect={() => setFullscreenTest(false)}
              onGoMenu={() => setFullscreenTest(false)}
            />
            <button
              onClick={() => setFullscreenTest(false)}
              className="absolute top-3 right-3 z-50 px-2.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 border border-white/20 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Fechar Teste</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
