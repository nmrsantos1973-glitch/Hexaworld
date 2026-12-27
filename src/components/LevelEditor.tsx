import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Eraser,
  Grid,
  Play,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  BOARD_COORDS,
  BOARD_SHAPE_PRESETS,
  computeBoardBounds,
  coordKey,
  getBoardCoordsForShape,
  hexPolygonPoints,
  keyToPixel,
} from '../game/hexGrid';
import { getStoryChapter, STORY_CHAPTER_LIST } from '../game/story';
import {
  AxialCoord,
  BoardShape,
  DEFAULT_SANCTUARY_MIN_COINS,
  GameMode,
  HEX_SIZE,
  LevelDefinition,
  MIN_ALLOWED_RESOURCES,
  RESOURCE_META,
  RESOURCES,
  ResourceType,
  StoryChapterId,
} from '../game/types';
import { ensureMinAllowedResources } from '../game/levels';
import {
  IceIcon,
  InactiveCellIcon,
  MiniSpecialIcon,
  ReinforcedStoneIcon,
  RelicIcon,
  ResourceIcon,
  SanctuaryIcon,
} from './ResourceArt';

type PaintTool =
  | 'cell'
  | 'ice'
  | 'reinforced'
  | 'inactive'
  | 'sanctuary'
  | 'relic'
  | 'bomb'
  | 'rainbow'
  | 'magnet'
  | 'erase';

interface LevelEditorProps {
  initialLevel?: LevelDefinition | null;
  customLevels: LevelDefinition[];
  onSaveLevel: (level: LevelDefinition) => void;
  onDeleteCustomLevel: (customId: string) => void;
  onPlayLevel: (level: LevelDefinition) => void;
  onClose: () => void;
}

function makeDefaultDraft(): LevelDefinition {
  return {
    level: 101,
    customId: `custom-${Date.now()}`,
    isCustom: true,
    title: 'My Hex Stage',
    tierLabel: 'Custom',
    mode: 'collect',
    boardShape: 'diamond',
    storyChapter: 'forest',
    storyLine: 'A handcrafted puzzle created in the editor.',
    moves: 20,
    allowedResources: ['wood', 'stone', 'crystal', 'energy'],
    objectives: [
      { resource: 'wood', target: 24 },
      { resource: 'stone', target: 20 },
    ],
    frozenCells: [],
    reinforcedCells: [],
    inactiveCells: [],
    sanctuaryCells: [],
    relicSpawns: [],
    starterSpecials: [],
    relicTarget: 0,
    minCoins: 0,
  };
}

function coordsToSet(coords?: AxialCoord[]): Set<string> {
  return new Set((coords ?? []).map((c) => coordKey(c.q, c.r)));
}

function setToCoords(set: Set<string>): AxialCoord[] {
  return Array.from(set).map((k) => {
    const [q, r] = k.split(',').map(Number);
    return { q, r };
  });
}

export function LevelEditor({
  initialLevel,
  customLevels,
  onSaveLevel,
  onDeleteCustomLevel,
  onPlayLevel,
  onClose,
}: LevelEditorProps) {
  const [draft, setDraft] = useState<LevelDefinition>(() =>
    initialLevel ? structuredClone(initialLevel) : makeDefaultDraft()
  );
  const [tool, setTool] = useState<PaintTool>('sanctuary');
  const [tab, setTab] = useState<'paint' | 'rules' | 'saved'>('paint');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonText, setJsonText] = useState('');

  const chapter = getStoryChapter(draft.storyChapter);

  const activeCellSet = useMemo(() => {
    const coords = getBoardCoordsForShape(draft.boardShape ?? 'hexagon', draft.boardCells);
    return new Set(coords.map((c) => coordKey(c.q, c.r)));
  }, [draft.boardCells, draft.boardShape]);

  const iceSet = useMemo(() => coordsToSet(draft.frozenCells), [draft.frozenCells]);
  const reinforcedSet = useMemo(() => coordsToSet(draft.reinforcedCells), [draft.reinforcedCells]);
  const inactiveSet = useMemo(() => coordsToSet(draft.inactiveCells), [draft.inactiveCells]);
  const sanctuarySet = useMemo(() => coordsToSet(draft.sanctuaryCells), [draft.sanctuaryCells]);
  const relicSet = useMemo(() => coordsToSet(draft.relicSpawns), [draft.relicSpawns]);
  const specialMap = useMemo(() => {
    const m = new Map<string, { special: 'bomb' | 'rainbow' | 'magnet'; targetResource?: ResourceType }>();
    for (const s of draft.starterSpecials ?? []) {
      m.set(coordKey(s.q, s.r), { special: s.special, targetResource: s.targetResource });
    }
    return m;
  }, [draft.starterSpecials]);

  const bounds = useMemo(() => computeBoardBounds(BOARD_COORDS, HEX_SIZE, 16), []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 2200);
  };

  const applyShape = (shape: Exclude<BoardShape, 'custom'>) => {
    const nextCoords = getBoardCoordsForShape(shape);
    const nextSet = new Set(nextCoords.map((c) => coordKey(c.q, c.r)));
    setDraft((prev) => ({
      ...prev,
      boardShape: shape,
      boardCells: undefined,
      frozenCells: (prev.frozenCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      reinforcedCells: (prev.reinforcedCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      inactiveCells: (prev.inactiveCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      sanctuaryCells: (prev.sanctuaryCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      relicSpawns: (prev.relicSpawns ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      starterSpecials: (prev.starterSpecials ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
    }));
  };

  const handleCellTap = (key: string) => {
    const [q, r] = key.split(',').map(Number);

    if (tool === 'cell') {
      const next = new Set(activeCellSet);
      if (next.has(key)) {
        if (next.size <= 7) {
          flash('Keep at least 7 cells');
          return;
        }
        next.delete(key);
      } else {
        next.add(key);
      }
      setDraft((prev) => ({
        ...prev,
        boardShape: 'custom',
        boardCells: setToCoords(next),
        frozenCells: (prev.frozenCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        reinforcedCells: (prev.reinforcedCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        inactiveCells: (prev.inactiveCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        sanctuaryCells: (prev.sanctuaryCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        relicSpawns: (prev.relicSpawns ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        starterSpecials: (prev.starterSpecials ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
      }));
      return;
    }

    if (!activeCellSet.has(key)) {
      // Automatically turn a hole cell back ON when painting an item onto it
      const nextCells = new Set(activeCellSet);
      nextCells.add(key);
      setDraft((prev) => ({ ...prev, boardShape: 'custom', boardCells: setToCoords(nextCells) }));
    }

    setDraft((prev) => {
      const nextIce = coordsToSet(prev.frozenCells);
      const nextReinf = coordsToSet(prev.reinforcedCells);
      const nextInact = coordsToSet(prev.inactiveCells);
      const nextSanc = coordsToSet(prev.sanctuaryCells);
      const nextRelic = coordsToSet(prev.relicSpawns);
      const nextSpecs = new Map(
        (prev.starterSpecials ?? []).map((s) => [coordKey(s.q, s.r), s])
      );

      if (tool === 'erase') {
        nextIce.delete(key);
        nextReinf.delete(key);
        nextInact.delete(key);
        nextSanc.delete(key);
        nextRelic.delete(key);
        nextSpecs.delete(key);
      } else if (tool === 'ice') {
        if (nextIce.has(key)) nextIce.delete(key);
        else {
          nextIce.add(key);
          nextRelic.delete(key);
          nextSpecs.delete(key);
        }
      } else if (tool === 'reinforced') {
        if (nextReinf.has(key)) nextReinf.delete(key);
        else {
          nextReinf.add(key);
          nextRelic.delete(key);
          nextSpecs.delete(key);
        }
      } else if (tool === 'inactive') {
        if (nextInact.has(key)) nextInact.delete(key);
        else nextInact.add(key);
      } else if (tool === 'sanctuary') {
        if (nextSanc.has(key)) nextSanc.delete(key);
        else {
          nextSanc.add(key);
          nextRelic.delete(key);
        }
      } else if (tool === 'relic') {
        if (nextRelic.has(key)) nextRelic.delete(key);
        else {
          nextRelic.add(key);
          nextSanc.delete(key);
          nextIce.delete(key);
          nextReinf.delete(key);
          nextSpecs.delete(key);
        }
      } else if (tool === 'bomb' || tool === 'rainbow' || tool === 'magnet') {
        const existing = nextSpecs.get(key);
        if (existing?.special === tool) nextSpecs.delete(key);
        else {
          nextSpecs.set(key, {
            q,
            r,
            special: tool,
            targetResource: tool === 'magnet' ? prev.allowedResources[0] : undefined,
          });
          nextIce.delete(key);
          nextReinf.delete(key);
          nextRelic.delete(key);
        }
      }

      const relicCount = nextRelic.size;
      const mode: GameMode =
        prev.mode ?? (relicCount > 0 && nextSanc.size > 0 ? 'sanctuary' : 'collect');
      return {
        ...prev,
        mode,
        frozenCells: setToCoords(nextIce),
        reinforcedCells: setToCoords(nextReinf),
        inactiveCells: setToCoords(nextInact),
        sanctuaryCells: setToCoords(nextSanc),
        relicSpawns: setToCoords(nextRelic),
        relicTarget: relicCount > 0 ? Math.max(prev.relicTarget || 0, relicCount) : 0,
        starterSpecials: Array.from(nextSpecs.values()),
      };
    });
  };

  const toggleResource = (res: ResourceType) => {
    setDraft((prev) => {
      const exists = prev.allowedResources.includes(res);
      const nextAllowed = exists
        ? prev.allowedResources.filter((r) => r !== res)
        : [...prev.allowedResources, res];
      if (nextAllowed.length < MIN_ALLOWED_RESOURCES) {
        flash(`Mínimo de ${MIN_ALLOWED_RESOURCES} elementos`);
        return prev;
      }
      const nextObj = prev.objectives.filter((o) => nextAllowed.includes(o.resource));
      return { ...prev, allowedResources: nextAllowed, objectives: nextObj };
    });
  };

  const updateObjective = (res: ResourceType, target: number) => {
    setDraft((prev) => {
      const clamped = Math.max(0, Math.min(99, target));
      const others = prev.objectives.filter((o) => o.resource !== res);
      if (clamped === 0) return { ...prev, objectives: others };
      return { ...prev, objectives: [...others, { resource: res, target: clamped }] };
    });
  };

  const buildFinalizedLevel = (): LevelDefinition => {
    const cleanRelics = draft.relicSpawns ?? [];
    const cleanSanc = draft.sanctuaryCells ?? [];
    const inferredMode: GameMode =
      cleanRelics.length > 0 && cleanSanc.length > 0
        ? draft.objectives.length > 0
          ? 'hybrid'
          : 'sanctuary'
        : 'collect';
    const safeAllowed = ensureMinAllowedResources(draft.allowedResources);
    const nextObjectives =
      inferredMode === 'collect' && draft.objectives.length === 0
        ? [{ resource: safeAllowed[0] ?? 'wood', target: 20 }]
        : draft.objectives.filter((o) => safeAllowed.includes(o.resource));
    const enforcedMinCoins =
      inferredMode === 'sanctuary'
        ? Math.max(100, draft.minCoins || DEFAULT_SANCTUARY_MIN_COINS)
        : Math.max(0, draft.minCoins || 0);
    return {
      ...draft,
      allowedResources: safeAllowed,
      title: draft.title.trim() || 'Custom Stage',
      tierLabel: inferredMode === 'sanctuary' ? 'Sanctuary' : inferredMode === 'hybrid' ? 'Hybrid' : 'Custom',
      mode: inferredMode,
      isCustom: true,
      customId: draft.customId || `custom-${Date.now()}`,
      objectives: nextObjectives,
      relicTarget: inferredMode === 'collect' ? 0 : Math.min(Math.max(1, draft.relicTarget || cleanRelics.length), cleanRelics.length),
      minCoins: enforcedMinCoins,
    };
  };

  const handleSave = () => {
    const finalLvl = buildFinalizedLevel();
    setDraft(finalLvl);
    onSaveLevel(finalLvl);
    flash('Saved to Custom Levels');
  };

  const handlePlay = () => {
    const finalLvl = buildFinalizedLevel();
    setDraft(finalLvl);
    onSaveLevel(finalLvl);
    onPlayLevel(finalLvl);
  };

  const handleOpenJson = () => {
    setJsonText(JSON.stringify(buildFinalizedLevel(), null, 2));
    setJsonOpen(true);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<LevelDefinition>;
      if (
        !parsed.allowedResources ||
        !Array.isArray(parsed.allowedResources) ||
        parsed.allowedResources.length < MIN_ALLOWED_RESOURCES
      ) {
        flash(`JSON inválido: mínimo de ${MIN_ALLOWED_RESOURCES} elementos`);
        return;
      }
      setDraft({
        ...makeDefaultDraft(),
        ...parsed,
        allowedResources: ensureMinAllowedResources(parsed.allowedResources),
        isCustom: true,
        customId: `custom-${Date.now()}`,
      } as LevelDefinition);
      setJsonOpen(false);
      flash('Level imported');
    } catch {
      flash('Could not parse JSON');
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      flash('JSON copied');
    } catch {
      flash('Select & copy text manually');
    }
  };

  const paintTools: Array<{ id: PaintTool; label: string; icon: React.ReactNode }> = [
    { id: 'cell', label: 'Cell', icon: <Grid className="w-4 h-4 text-amber-300" /> },
    { id: 'sanctuary', label: 'Shrine', icon: <SanctuaryIcon size={18} /> },
    { id: 'relic', label: 'Fada', icon: <RelicIcon size={18} /> },
    { id: 'ice', label: 'Ice', icon: <IceIcon size={18} /> },
    { id: 'reinforced', label: 'Armor', icon: <ReinforcedStoneIcon size={18} /> },
    { id: 'inactive', label: 'Null', icon: <InactiveCellIcon size={18} /> },
    { id: 'bomb', label: 'Bomb', icon: <MiniSpecialIcon special="bomb" size={18} /> },
    { id: 'rainbow', label: 'Prism', icon: <MiniSpecialIcon special="rainbow" size={18} /> },
    { id: 'magnet', label: 'Magnet', icon: <MiniSpecialIcon special="magnet" size={18} /> },
    { id: 'erase', label: 'Erase', icon: <Eraser className="w-4 h-4 text-slate-300" /> },
  ];

  return (
    <div className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[#0A141C]">
      {/* Live chapter backdrop behind the editor */}
      <img
        src={chapter.bgImage}
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${chapter.scrimTop} 0%, ${chapter.scrimCenter} 50%, rgba(7,14,20,0.92) 100%)`,
        }}
      />

      {/* Compact Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-3 py-2 bg-[#091219]/82 backdrop-blur-md border-b border-white/10 shrink-0">
        <button
          onClick={onClose}
          className="h-9 px-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-slate-100 flex items-center gap-1 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="min-w-0 text-center">
          <div className="font-display text-sm font-bold text-[#FFF8E7] truncate">
            Level Editor
          </div>
          <div className="text-[10px] font-semibold text-amber-300/85 truncate">
            {activeCellSet.size} cells · {chapter.title}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleOpenJson}
            className="h-9 w-9 rounded-xl bg-white/8 hover:bg-white/14 text-slate-200 flex items-center justify-center cursor-pointer"
            title="Export or Import JSON"
          >
            <Code2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="h-9 w-9 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-400/45 text-emerald-200 flex items-center justify-center cursor-pointer"
            title="Save custom level"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlay}
            className="h-9 px-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>
        </div>
      </header>

      {/* Status toast */}
      {statusMsg && (
        <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1 rounded-xl bg-[#0D1E28]/95 border border-emerald-400/60 text-xs font-bold text-emerald-200 shadow-lg whitespace-nowrap">
          {statusMsg}
        </div>
      )}

      {/* Interactive Hex Canvas */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2">
        <svg
          viewBox={`${bounds.minX.toFixed(1)} ${bounds.minY.toFixed(1)} ${bounds.width.toFixed(1)} ${bounds.height.toFixed(1)}`}
          className="w-full h-full max-w-full max-h-full touch-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)]"
        >
          {BOARD_COORDS.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const active = activeCellSet.has(key);
            const isSanc = sanctuarySet.has(key);
            const isInact = inactiveSet.has(key);
            const isIce = iceSet.has(key);
            const isReinf = reinforcedSet.has(key);
            const isRelic = relicSet.has(key);
            const spec = specialMap.get(key);

            return (
              <g
                key={key}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onClick={() => handleCellTap(key)}
                className="cursor-pointer"
              >
                <polygon
                  points={hexPolygonPoints(0, 0, HEX_SIZE - 3)}
                  fill={
                    !active
                      ? 'rgba(10, 18, 26, 0.32)'
                      : isSanc
                        ? '#065F46'
                        : isInact
                          ? '#2E1F47'
                          : '#1E3645'
                  }
                  stroke={
                    !active
                      ? 'rgba(148, 163, 184, 0.28)'
                      : isSanc
                        ? '#6EE7B7'
                        : isInact
                          ? '#C4B5FD'
                          : '#4C728A'
                  }
                  strokeWidth={isSanc || isInact ? 3 : active ? 2 : 1.5}
                  strokeDasharray={!active || isInact ? '6 4' : undefined}
                />
                {active && isRelic && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <RelicIcon size={32} />
                  </g>
                )}
                {active && spec && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <MiniSpecialIcon special={spec.special} size={32} />
                  </g>
                )}
                {active && isReinf && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <ReinforcedStoneIcon size={32} />
                  </g>
                )}
                {active && isIce && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <IceIcon size={32} />
                  </g>
                )}
                {active && isSanc && !isRelic && (
                  <text
                    pointerEvents="none"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FEF08A"
                    fontSize="10"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    SHRINE
                  </text>
                )}
                {active && isInact && !isRelic && !spec && !isIce && !isReinf && (
                  <text
                    pointerEvents="none"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#DDD6FE"
                    fontSize="10"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    NULL
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Compact Tabbed Editor Controls */}
      <div className="relative z-10 bg-[#0B1620]/94 backdrop-blur-md border-t border-white/10 shrink-0 max-h-[43%] flex flex-col">
        {/* Segmented tabs */}
        <div className="flex items-center gap-1 p-1.5 border-b border-white/8 shrink-0">
          {(
            [
              { id: 'paint', label: 'Board & Paint' },
              { id: 'rules', label: 'Story & Rules' },
              { id: 'saved', label: `Saved (${customLevels.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-amber-400 text-[#1A1204]'
                  : 'text-slate-300 hover:bg-white/6'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-3 space-y-2.5">
          {tab === 'paint' && (
            <>
              {/* Board Shape Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {BOARD_SHAPE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyShape(preset.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      draft.boardShape === preset.id
                        ? 'bg-amber-400/22 border-amber-300 text-amber-100'
                        : 'bg-white/5 border-white/8 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Paint Tools */}
              <div className="grid grid-cols-5 gap-1.5">
                {paintTools.map((pt) => (
                  <button
                    key={pt.id}
                    onClick={() => setTool(pt.id)}
                    className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer border transition-colors ${
                      tool === pt.id
                        ? 'bg-amber-400/22 border-amber-300 text-amber-100'
                        : 'bg-[#12232F] border-white/6 text-slate-300 hover:bg-[#193040]'
                    }`}
                  >
                    {pt.icon}
                    <span>{pt.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 text-center">
                Tap hexes on the board above to sculpt holes or place tiles.
              </p>
            </>
          )}

          {tab === 'rules' && (
            <div className="space-y-3 text-xs">
              {/* Title, Moves & Min Coins */}
              <div className="grid grid-cols-[1fr_64px_76px] gap-2">
                <label className="flex flex-col gap-1 text-slate-400 font-semibold">
                  <span>Title</span>
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                    maxLength={26}
                    className="h-9 px-2.5 rounded-xl bg-[#12232F] border border-white/10 text-white font-bold focus:outline-none focus:border-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400 font-semibold">
                  <span>Jog.</span>
                  <input
                    type="number"
                    min={5}
                    max={60}
                    value={draft.moves}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        moves: Math.max(5, Math.min(60, Number(e.target.value) || 20)),
                      }))
                    }
                    className="h-9 px-1.5 rounded-xl bg-[#12232F] border border-white/10 text-white font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                  />
                </label>
                <label
                  className="flex flex-col gap-1 text-slate-400 font-semibold"
                  title="Moedas mínimas para vencer (obrigatório em níveis de Santuário)"
                >
                  <span>Mín. c</span>
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    step={50}
                    value={draft.minCoins ?? 0}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        minCoins: Math.max(0, Math.min(5000, Number(e.target.value) || 0)),
                      }))
                    }
                    className="h-9 px-1.5 rounded-xl bg-[#12232F] border border-white/10 text-amber-300 font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                  />
                </label>
              </div>

              {/* Story Backdrop Selector */}
              <div>
                <div className="text-slate-400 font-semibold mb-1.5">Cenário / Região</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {STORY_CHAPTER_LIST.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          storyChapter: ch.id as StoryChapterId,
                          storyLine: ch.subtitle,
                        }))
                      }
                      className={`relative h-12 rounded-xl overflow-hidden border cursor-pointer ${
                        draft.storyChapter === ch.id
                          ? 'border-amber-300 ring-2 ring-amber-300/40'
                          : 'border-white/15 opacity-75 hover:opacity-100'
                      }`}
                      title={ch.title}
                    >
                      <img
                        src={ch.bgImage}
                        alt={ch.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-black/65 text-[9px] font-bold text-white truncate px-1 py-0.5">
                        {ch.title.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Allowed Resources & Objectives */}
              <div>
                <div className="text-slate-400 font-semibold mb-1.5">
                  Elementos & Objetivos (mín. {MIN_ALLOWED_RESOURCES})
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {RESOURCES.map((res) => {
                    const enabled = draft.allowedResources.includes(res);
                    const target = draft.objectives.find((o) => o.resource === res)?.target ?? 0;
                    return (
                      <div
                        key={res}
                        className={`rounded-xl p-1.5 border flex flex-col items-center gap-1 ${
                          enabled
                            ? 'bg-[#12232F] border-white/15'
                            : 'bg-[#0D1821] border-white/5 opacity-45'
                        }`}
                      >
                        <button
                          onClick={() => toggleResource(res)}
                          className="cursor-pointer relative"
                          title={`Toggle ${RESOURCE_META[res].label}`}
                        >
                          <ResourceIcon resource={res} size={22} />
                          {enabled && (
                            <Check className="w-3 h-3 text-emerald-400 stroke-[3] absolute -top-1 -right-1.5 bg-[#0D1821] rounded-full" />
                          )}
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={99}
                          disabled={!enabled}
                          value={enabled ? target : 0}
                          onChange={(e) => updateObjective(res, Number(e.target.value) || 0)}
                          className="w-full h-6 rounded-md bg-black/35 text-center text-[11px] font-bold text-amber-200 tabular-nums focus:outline-none disabled:opacity-40"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'saved' && (
            <div className="space-y-2">
              <button
                onClick={() => {
                  setDraft(makeDefaultDraft());
                  setTab('paint');
                  flash('Started new blank level');
                }}
                className="w-full py-2 rounded-xl bg-white/8 hover:bg-white/14 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Blank Level</span>
              </button>

              {customLevels.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-4">
                  No custom levels saved yet. Paint a board and tap Save.
                </p>
              ) : (
                customLevels.map((lvl) => {
                  const ch = getStoryChapter(lvl.storyChapter);
                  return (
                    <div
                      key={lvl.customId}
                      className="rounded-xl bg-[#12232F] border border-white/10 p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-display text-xs font-bold text-white truncate">
                          {lvl.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {lvl.boardShape ?? 'hexagon'} · {ch.title} · {lvl.moves} moves
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setDraft(structuredClone(lvl));
                            setTab('paint');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-bold text-slate-100 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onPlayLevel(lvl)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-[#1A1204] text-[11px] font-bold cursor-pointer"
                        >
                          Play
                        </button>
                        <button
                          onClick={() => lvl.customId && onDeleteCustomLevel(lvl.customId)}
                          className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/28 text-rose-300 cursor-pointer"
                          title="Delete level"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Inline JSON Export / Import Drawer */}
      {jsonOpen && (
        <div className="absolute inset-0 z-50 bg-[#050C12]/88 backdrop-blur-sm p-4 flex flex-col justify-center">
          <div className="rounded-2xl bg-[#12232F] border border-amber-400/40 p-4 flex flex-col gap-3 max-h-[82%]">
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold text-white">
                Export / Import Level JSON
              </span>
              <button
                onClick={() => setJsonOpen(false)}
                className="text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="flex-1 min-h-[200px] rounded-xl bg-[#0A141C] border border-white/10 p-2.5 font-mono text-[11px] text-amber-100 focus:outline-none focus:border-amber-400"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyJson}
                className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              <button
                onClick={handleImportJson}
                className="flex-1 py-2 rounded-xl bg-amber-400 text-[#1A1204] text-xs font-bold cursor-pointer"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
