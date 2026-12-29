import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Eraser,
  Eye,
  Grid,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Save,
  Sliders,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  BOARD_COORDS,
  BOARD_SHAPE_PRESETS,
  computeBoardBounds,
  coordKey,
  getBoardCoordsForShape,
  getDetachedBoardKeys,
  hexPolygonPoints,
  keyToPixel,
} from '../game/hexGrid';
import {
  distributeObjectiveTargets,
  generateProceduralLevel,
  getSuggestedPieceRangeForLevel,
  normalizeResourceRanges,
} from '../game/levelGenerator';
import { ensureLevelHasFairy, ensureMinAllowedResources } from '../game/levels';
import { enforceSingleSpecialObstacle, getActiveSpecialObstacle } from '../game/obstacles';
import { downloadJsonFile, readJsonFile, sanitizeCustomLevel } from '../game/projectBackup';
import { generateInitialBoard } from '../game/refill';
import { getStoryChapter, STORY_CHAPTER_LIST } from '../game/story';
import {
  AxialCoord,
  BoardShape,
  DEFAULT_SANCTUARY_MIN_COINS,
  GameMode,
  HEX_SIZE,
  HexBoardMap,
  LevelDefinition,
  MIN_ALLOWED_RESOURCES,
  PieceStyle,
  RESOURCE_META,
  ResourceBoardRange,
  RESOURCES,
  ResourceType,
  SPECIAL_OBSTACLE_META,
  SpecialObstacleKind,
  StoryChapterId,
  Tile,
} from '../game/types';
import {
  CursedIcon,
  Hex25DSocket,
  IceIcon,
  InactiveCellIcon,
  MagmaIcon,
  MiniSpecialIcon,
  MirrorIcon,
  ReinforcedStoneIcon,
  RelicIcon,
  ResourceIcon,
  SanctuaryIcon,
  SmokeIcon,
  TileArt,
  VineIcon,
  WebIcon,
} from './ResourceArt';

const STYLE_PREVIEW_TILE: Tile = {
  id: 'editor-style-preview',
  kind: 'resource',
  resource: 'crystal',
};

const PIECE_STYLE_OPTIONS: ReadonlyArray<{
  id: PieceStyle;
  shortLabel: string;
  label: string;
  hint: string;
}> = [
  {
    id: 'puck',
    shortLabel: '1· Hex + Desenho',
    label: '1. Clássico',
    hint: 'Hexágono + desenho',
  },
  {
    id: 'emblem',
    shortLabel: '2· Só Desenho',
    label: '2. Só Desenho',
    hint: 'Tabuleiro delineado',
  },
  {
    id: 'relief25d',
    shortLabel: '3· 2.5D Relevo',
    label: '3. 2.5D Relevo',
    hint: 'Tabuleiro + peças 2.5D',
  },
];

const SORTED_EDITOR_COORDS = [...BOARD_COORDS].sort((a, b) => {
  const pa = keyToPixel(coordKey(a.q, a.r), HEX_SIZE);
  const pb = keyToPixel(coordKey(b.q, b.r), HEX_SIZE);
  if (Math.abs(pa.y - pb.y) > 0.5) return pa.y - pb.y;
  return pa.x - pb.x;
});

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
  | 'vine'
  | 'web'
  | 'smoke'
  | 'cursed'
  | 'mirror'
  | 'magma'
  | 'erase';

const SPECIAL_OBSTACLE_TOOLS: ReadonlySet<PaintTool> = new Set([
  'vine',
  'web',
  'smoke',
  'cursed',
  'mirror',
  'magma',
]);

type EditorTab = 'generate' | 'paint' | 'rules' | 'saved';

interface LevelEditorProps {
  initialLevel?: LevelDefinition | null;
  customLevels: LevelDefinition[];
  onSaveLevel: (level: LevelDefinition) => void;
  onDeleteCustomLevel: (customId: string) => void;
  onPlayLevel: (level: LevelDefinition) => void;
  onClose: () => void;
}

const SHAPE_LABELS_PT: Record<Exclude<BoardShape, 'custom'>, string> = {
  hexagon: 'Hexágono',
  diamond: 'Diamante',
  ring: 'Anel',
  hourglass: 'Ampulheta',
  temple: 'Templo',
  islands: 'Ilhas Flut.',
};

function makeDefaultDraft(): LevelDefinition {
  return {
    level: 5,
    customId: `custom-${Date.now()}`,
    isCustom: true,
    title: 'Meu Nível Hex',
    tierLabel: 'Personalizado',
    mode: 'collect',
    boardShape: 'diamond',
    pieceStyle: 'relief25d',
    storyChapter: 'forest',
    storyLine: 'Um puzzle criado no editor de níveis.',
    moves: 20,
    allowedResources: ['wood', 'stone', 'crystal', 'energy'],
    objectives: [
      { resource: 'wood', target: 22 },
      { resource: 'crystal', target: 20 },
    ],
    relicSpawns: [{ q: 1, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
    minPiecesToComplete: 34,
    maxPiecesToComplete: 52,
    resourceRanges: {
      crystal: { minPct: 20, maxPct: 35 },
      wood: { minPct: 20, maxPct: 35 },
    },
    frozenCells: [],
    reinforcedCells: [],
    inactiveCells: [],
    vineCells: [],
    webCells: [],
    smokeCells: [],
    cursedCells: [],
    mirrorCells: [],
    magmaCells: [],
    starterSpecials: [],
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

function getLevelDifficultyLabel(lvl: number): string {
  if (lvl <= 4) return 'Fácil';
  if (lvl <= 10) return 'Médio';
  if (lvl <= 16) return 'Difícil';
  return 'Muito Difícil';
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
  const [tab, setTab] = useState<EditorTab>('generate');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonText, setJsonText] = useState('');

  // Procedural generator controls
  const [genShape, setGenShape] = useState<Exclude<BoardShape, 'custom'>>(
    initialLevel?.boardShape && initialLevel.boardShape !== 'custom'
      ? initialLevel.boardShape
      : 'hexagon'
  );
  const [genLevel, setGenLevel] = useState<number>(
    initialLevel?.level && initialLevel.level >= 1 && initialLevel.level <= 25
      ? initialLevel.level
      : 5
  );
  const [genMode, setGenMode] = useState<GameMode | 'auto'>('auto');
  const [genFocusRes, setGenFocusRes] = useState<ResourceType | 'auto'>('auto');
  const [genMinPieces, setGenMinPieces] = useState<number>(() => {
    if (typeof initialLevel?.minPiecesToComplete === 'number') {
      return initialLevel.minPiecesToComplete;
    }
    return getSuggestedPieceRangeForLevel(5, 'collect').minPieces;
  });
  const [genMaxPieces, setGenMaxPieces] = useState<number>(() => {
    if (typeof initialLevel?.maxPiecesToComplete === 'number') {
      return initialLevel.maxPiecesToComplete;
    }
    return getSuggestedPieceRangeForLevel(5, 'collect').maxPieces;
  });

  // Live simulated board preview toggle
  const [previewBoard, setPreviewBoard] = useState<HexBoardMap | null>(null);

  const chapter = getStoryChapter(draft.storyChapter);

  const activeCoords = useMemo(
    () => getBoardCoordsForShape(draft.boardShape ?? 'hexagon', draft.boardCells),
    [draft.boardCells, draft.boardShape]
  );

  const activeCellSet = useMemo(
    () => new Set(activeCoords.map((c) => coordKey(c.q, c.r))),
    [activeCoords]
  );

  const detachedSet = useMemo(
    () => getDetachedBoardKeys(activeCoords),
    [activeCoords]
  );

  const iceSet = useMemo(() => coordsToSet(draft.frozenCells), [draft.frozenCells]);
  const reinforcedSet = useMemo(() => coordsToSet(draft.reinforcedCells), [draft.reinforcedCells]);
  const inactiveSet = useMemo(() => coordsToSet(draft.inactiveCells), [draft.inactiveCells]);
  const vineSet = useMemo(() => coordsToSet(draft.vineCells), [draft.vineCells]);
  const webSet = useMemo(() => coordsToSet(draft.webCells), [draft.webCells]);
  const smokeSet = useMemo(() => coordsToSet(draft.smokeCells), [draft.smokeCells]);
  const cursedMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of draft.cursedCells ?? []) {
      m.set(coordKey(c.q, c.r), c.turns ?? 6);
    }
    return m;
  }, [draft.cursedCells]);
  const mirrorSet = useMemo(() => coordsToSet(draft.mirrorCells), [draft.mirrorCells]);
  const magmaSet = useMemo(() => coordsToSet(draft.magmaCells), [draft.magmaCells]);
  const activeSpecialObstacle = useMemo(() => getActiveSpecialObstacle(draft), [draft]);
  const sanctuarySet = useMemo(() => coordsToSet(draft.sanctuaryCells), [draft.sanctuaryCells]);
  const relicSet = useMemo(() => coordsToSet(draft.relicSpawns), [draft.relicSpawns]);
  const specialMap = useMemo(() => {
    const m = new Map<
      string,
      { special: 'bomb' | 'rainbow' | 'magnet'; targetResource?: ResourceType }
    >();
    for (const s of draft.starterSpecials ?? []) {
      m.set(coordKey(s.q, s.r), { special: s.special, targetResource: s.targetResource });
    }
    return m;
  }, [draft.starterSpecials]);

  const bounds = useMemo(
    () => computeBoardBounds(BOARD_COORDS, HEX_SIZE, { x: 6, top: 8, bottom: 16 }),
    []
  );

  // Compute approximate resource slots for live % -> piece count preview
  const resourceSlotCount = useMemo(() => {
    const fixedNonResource =
      (draft.walls?.length ?? 0) +
      (draft.mirrorCells?.length ?? 0) +
      (draft.magmaCells?.length ?? 0) +
      (draft.starterSpecials?.length ?? 0) +
      (draft.relicSpawns?.length ?? 0);
    return Math.max(1, activeCellSet.size - fixedNonResource);
  }, [
    activeCellSet.size,
    draft.magmaCells,
    draft.mirrorCells,
    draft.relicSpawns,
    draft.starterSpecials,
    draft.walls,
  ]);

  const totalObjectivePieces = useMemo(
    () => draft.objectives.reduce((sum, obj) => sum + obj.target, 0),
    [draft.objectives]
  );

  const rangeTotals = useMemo(() => {
    let minSum = 0;
    let maxSum = 0;
    for (const res of draft.allowedResources) {
      const r = draft.resourceRanges?.[res];
      minSum += r?.minPct ?? 0;
      maxSum += r?.maxPct ?? 100;
    }
    return { minSum, maxSum };
  }, [draft.allowedResources, draft.resourceRanges]);

  // Live distribution readout when previewBoard is active
  const previewDistribution = useMemo(() => {
    if (!previewBoard) return null;
    const counts: Partial<Record<ResourceType, number>> = {};
    let totalRes = 0;
    for (const tile of previewBoard.values()) {
      if (tile.kind === 'resource' && tile.resource) {
        counts[tile.resource] = (counts[tile.resource] ?? 0) + 1;
        totalRes += 1;
      }
    }
    return { counts, totalRes: Math.max(1, totalRes) };
  }, [previewBoard]);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 2400);
  };

  const buildFinalizedLevel = (source: LevelDefinition = draft): LevelDefinition => {
    const cleanRelics = source.relicSpawns ?? [];
    const cleanSanc = source.sanctuaryCells ?? [];
    const inferredMode: GameMode =
      cleanRelics.length > 0 && cleanSanc.length > 0
        ? source.objectives.length > 0
          ? 'hybrid'
          : 'sanctuary'
        : 'collect';
    const safeAllowed = ensureMinAllowedResources(source.allowedResources);
    const nextObjectives =
      inferredMode === 'collect' && source.objectives.length === 0
        ? [{ resource: safeAllowed[0] ?? 'wood', target: 20 }]
        : source.objectives.filter((o) => safeAllowed.includes(o.resource));
    const enforcedMinCoins =
      inferredMode === 'sanctuary'
        ? Math.max(100, source.minCoins || DEFAULT_SANCTUARY_MIN_COINS)
        : Math.max(0, source.minCoins || 0);
    const cleanRanges = normalizeResourceRanges(safeAllowed, source.resourceRanges);
    const cleanMinPieces =
      typeof source.minPiecesToComplete === 'number' && source.minPiecesToComplete >= 0
        ? Math.round(source.minPiecesToComplete)
        : undefined;
    const cleanMaxPieces =
      typeof source.maxPiecesToComplete === 'number' && source.maxPiecesToComplete >= 0
        ? Math.max(cleanMinPieces ?? 0, Math.round(source.maxPiecesToComplete))
        : undefined;
    const finalized: LevelDefinition = {
      ...source,
      allowedResources: safeAllowed,
      title: source.title.trim() || 'Nível Personalizado',
      tierLabel:
        inferredMode === 'sanctuary'
          ? 'Santuário'
          : inferredMode === 'hybrid'
            ? 'Híbrido'
            : source.tierLabel || 'Personalizado',
      mode: inferredMode,
      pieceStyle: source.pieceStyle ?? 'relief25d',
      isCustom: true,
      customId: source.customId || `custom-${Date.now()}`,
      objectives: nextObjectives,
      minPiecesToComplete: cleanMinPieces,
      maxPiecesToComplete: cleanMaxPieces,
      resourceRanges: Object.keys(cleanRanges).length > 0 ? cleanRanges : undefined,
      relicTarget:
        inferredMode === 'collect'
          ? 0
          : Math.min(Math.max(1, source.relicTarget || cleanRelics.length), cleanRelics.length),
      minCoins: enforcedMinCoins,
    };
    const withFairy = ensureLevelHasFairy(finalized);
    return enforceSingleSpecialObstacle(withFairy, getActiveSpecialObstacle(withFairy));
  };

  const refreshBoardPreview = (lvl: LevelDefinition) => {
    const finalized = buildFinalizedLevel(lvl);
    setPreviewBoard(generateInitialBoard(finalized));
  };

  const currentPieceStyle: PieceStyle = draft.pieceStyle ?? 'relief25d';
  const currentStyleMeta =
    PIECE_STYLE_OPTIONS.find((opt) => opt.id === currentPieceStyle) ?? PIECE_STYLE_OPTIONS[2];

  const handleSetPieceStyle = (nextStyle: PieceStyle) => {
    const nextDraft: LevelDefinition = { ...draft, pieceStyle: nextStyle };
    setDraft(nextDraft);
    if (!previewBoard) {
      refreshBoardPreview(nextDraft);
    }
    const meta = PIECE_STYLE_OPTIONS.find((opt) => opt.id === nextStyle);
    flash(`Estilo: ${meta?.label ?? nextStyle}`);
  };

  const handleCyclePieceStyle = () => {
    const idx = PIECE_STYLE_OPTIONS.findIndex((opt) => opt.id === currentPieceStyle);
    const next = PIECE_STYLE_OPTIONS[(idx + 1) % PIECE_STYLE_OPTIONS.length];
    handleSetPieceStyle(next.id);
  };

  const handleSelectGenLevel = (nextLvl: number) => {
    const clamped = Math.max(1, Math.min(25, nextLvl));
    setGenLevel(clamped);
    const modeForCalc: GameMode =
      genMode !== 'auto'
        ? genMode
        : clamped % 5 === 0
          ? 'hybrid'
          : clamped % 4 === 0
            ? 'sanctuary'
            : 'collect';
    const suggested = getSuggestedPieceRangeForLevel(clamped, modeForCalc);
    setGenMinPieces(suggested.minPieces);
    setGenMaxPieces(suggested.maxPieces);
  };

  const handleSelectGenMode = (nextMode: GameMode | 'auto') => {
    setGenMode(nextMode);
    const modeForCalc: GameMode =
      nextMode !== 'auto'
        ? nextMode
        : genLevel % 5 === 0
          ? 'hybrid'
          : genLevel % 4 === 0
            ? 'sanctuary'
            : 'collect';
    const suggested = getSuggestedPieceRangeForLevel(genLevel, modeForCalc);
    setGenMinPieces(suggested.minPieces);
    setGenMaxPieces(suggested.maxPieces);
  };

  const handleGenerateLevel = () => {
    const generated: LevelDefinition = {
      ...generateProceduralLevel(
        {
          boardShape: genShape,
          targetLevel: genLevel,
          mode: genMode,
          minPiecesToComplete: genMinPieces,
          maxPiecesToComplete: Math.max(genMinPieces, genMaxPieces),
          focusResource: genFocusRes,
        },
        draft.customId
      ),
      pieceStyle: currentPieceStyle,
    };
    setDraft(generated);
    setPreviewBoard(generateInitialBoard(generated));
    flash(
      `Gerado: ${SHAPE_LABELS_PT[genShape]} · Nível ${genLevel} (${getLevelDifficultyLabel(genLevel)})`
    );
  };

  const applyShape = (shape: Exclude<BoardShape, 'custom'>) => {
    const nextCoords = getBoardCoordsForShape(shape);
    const nextSet = new Set(nextCoords.map((c) => coordKey(c.q, c.r)));
    setGenShape(shape);
    setPreviewBoard(null);
    setDraft((prev) => ({
      ...prev,
      boardShape: shape,
      boardCells: undefined,
      frozenCells: (prev.frozenCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      reinforcedCells: (prev.reinforcedCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      inactiveCells: (prev.inactiveCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      vineCells: (prev.vineCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      webCells: (prev.webCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      smokeCells: (prev.smokeCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      cursedCells: (prev.cursedCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      mirrorCells: (prev.mirrorCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      magmaCells: (prev.magmaCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      sanctuaryCells: (prev.sanctuaryCells ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      relicSpawns: (prev.relicSpawns ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
      starterSpecials: (prev.starterSpecials ?? []).filter((c) => nextSet.has(coordKey(c.q, c.r))),
    }));
  };

  const handleCellTap = (key: string) => {
    if (previewBoard) {
      setPreviewBoard(null);
    }
    const [q, r] = key.split(',').map(Number);

    if (tool === 'cell') {
      const next = new Set(activeCellSet);
      if (next.has(key)) {
        if (next.size <= 7) {
          flash('Mantém pelo menos 7 células');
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
        vineCells: (prev.vineCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        webCells: (prev.webCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        smokeCells: (prev.smokeCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        cursedCells: (prev.cursedCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        mirrorCells: (prev.mirrorCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        magmaCells: (prev.magmaCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        sanctuaryCells: (prev.sanctuaryCells ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        relicSpawns: (prev.relicSpawns ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
        starterSpecials: (prev.starterSpecials ?? []).filter((c) => next.has(coordKey(c.q, c.r))),
      }));
      return;
    }

    if (!activeCellSet.has(key)) {
      const nextCells = new Set(activeCellSet);
      nextCells.add(key);
      setDraft((prev) => ({ ...prev, boardShape: 'custom', boardCells: setToCoords(nextCells) }));
    }

    let replacedObstacleLabel: string | null = null;

    setDraft((prev) => {
      const nextIce = coordsToSet(prev.frozenCells);
      const nextReinf = coordsToSet(prev.reinforcedCells);
      const nextInact = coordsToSet(prev.inactiveCells);
      const nextVine = coordsToSet(prev.vineCells);
      const nextWeb = coordsToSet(prev.webCells);
      const nextSmoke = coordsToSet(prev.smokeCells);
      const nextCursed = new Map(
        (prev.cursedCells ?? []).map((c) => [coordKey(c.q, c.r), c])
      );
      const nextMirror = coordsToSet(prev.mirrorCells);
      const nextMagma = coordsToSet(prev.magmaCells);
      const nextSanc = coordsToSet(prev.sanctuaryCells);
      const nextRelic = coordsToSet(prev.relicSpawns);
      const nextSpecs = new Map(
        (prev.starterSpecials ?? []).map((s) => [coordKey(s.q, s.r), s])
      );

      const clearAllSpecialObstaclesOnKey = (k: string) => {
        nextVine.delete(k);
        nextWeb.delete(k);
        nextSmoke.delete(k);
        nextCursed.delete(k);
        nextMirror.delete(k);
        nextMagma.delete(k);
      };

      const prevSpecialObstacle = getActiveSpecialObstacle(prev);

      if (tool === 'erase') {
        nextIce.delete(key);
        nextReinf.delete(key);
        nextInact.delete(key);
        clearAllSpecialObstaclesOnKey(key);
        nextSanc.delete(key);
        nextRelic.delete(key);
        nextSpecs.delete(key);
      } else if (tool === 'ice') {
        if (nextIce.has(key)) nextIce.delete(key);
        else {
          nextIce.add(key);
          clearAllSpecialObstaclesOnKey(key);
          nextRelic.delete(key);
          nextSpecs.delete(key);
        }
      } else if (tool === 'reinforced') {
        if (nextReinf.has(key)) nextReinf.delete(key);
        else {
          nextReinf.add(key);
          clearAllSpecialObstaclesOnKey(key);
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
          nextMirror.delete(key);
          nextMagma.delete(key);
        }
      } else if (tool === 'relic') {
        if (nextRelic.has(key)) nextRelic.delete(key);
        else {
          nextRelic.add(key);
          nextSanc.delete(key);
          nextIce.delete(key);
          nextReinf.delete(key);
          clearAllSpecialObstaclesOnKey(key);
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
          clearAllSpecialObstaclesOnKey(key);
          nextRelic.delete(key);
        }
      } else if (SPECIAL_OBSTACLE_TOOLS.has(tool)) {
        const kind = tool as SpecialObstacleKind;
        const alreadyOnKey =
          (kind === 'vine' && nextVine.has(key)) ||
          (kind === 'web' && nextWeb.has(key)) ||
          (kind === 'smoke' && nextSmoke.has(key)) ||
          (kind === 'cursed' && nextCursed.has(key)) ||
          (kind === 'mirror' && nextMirror.has(key)) ||
          (kind === 'magma' && nextMagma.has(key));

        if (alreadyOnKey) {
          clearAllSpecialObstaclesOnKey(key);
        } else {
          // Enforce strictly 1 special obstacle type per level
          if (prevSpecialObstacle && prevSpecialObstacle !== kind) {
            nextVine.clear();
            nextWeb.clear();
            nextSmoke.clear();
            nextCursed.clear();
            nextMirror.clear();
            nextMagma.clear();
            replacedObstacleLabel = SPECIAL_OBSTACLE_META[kind].label;
          }
          nextIce.delete(key);
          nextReinf.delete(key);
          nextRelic.delete(key);
          nextSpecs.delete(key);
          if (kind === 'mirror' || kind === 'magma') {
            nextSanc.delete(key);
          }
          if (kind === 'vine') nextVine.add(key);
          else if (kind === 'web') nextWeb.add(key);
          else if (kind === 'smoke') nextSmoke.add(key);
          else if (kind === 'cursed') nextCursed.set(key, { q, r, turns: 6 });
          else if (kind === 'mirror') nextMirror.add(key);
          else if (kind === 'magma') nextMagma.add(key);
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
        vineCells: setToCoords(nextVine),
        webCells: setToCoords(nextWeb),
        smokeCells: setToCoords(nextSmoke),
        cursedCells: Array.from(nextCursed.values()),
        mirrorCells: setToCoords(nextMirror),
        magmaCells: setToCoords(nextMagma),
        sanctuaryCells: setToCoords(nextSanc),
        relicSpawns: setToCoords(nextRelic),
        relicTarget: relicCount > 0 ? Math.max(prev.relicTarget || 0, relicCount) : 0,
        starterSpecials: Array.from(nextSpecs.values()),
      };
    });

    if (replacedObstacleLabel) {
      flash(`Máx. 1 obstáculo especial por nível → trocado para ${replacedObstacleLabel}`);
    }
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
      const nextRanges = { ...(prev.resourceRanges ?? {}) };
      if (exists) {
        delete nextRanges[res];
      }
      const updated: LevelDefinition = {
        ...prev,
        allowedResources: nextAllowed,
        objectives: nextObj,
        resourceRanges: nextRanges,
      };
      if (previewBoard) {
        setPreviewBoard(generateInitialBoard(buildFinalizedLevel(updated)));
      }
      return updated;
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

  const updateResourceRange = (
    res: ResourceType,
    field: 'minPct' | 'maxPct',
    rawValue: number
  ) => {
    const val = Math.max(0, Math.min(100, Math.round(Number(rawValue) || 0)));
    setDraft((prev) => {
      const cur: ResourceBoardRange = prev.resourceRanges?.[res] ?? { minPct: 0, maxPct: 100 };
      const nextMin = field === 'minPct' ? val : Math.min(cur.minPct, val);
      const nextMax = field === 'maxPct' ? Math.max(val, nextMin) : Math.max(cur.maxPct, val);
      const nextRanges: Partial<Record<ResourceType, ResourceBoardRange>> = {
        ...(prev.resourceRanges ?? {}),
      };
      if (nextMin === 0 && nextMax === 100) {
        delete nextRanges[res];
      } else {
        nextRanges[res] = { minPct: nextMin, maxPct: nextMax };
      }
      const updated = { ...prev, resourceRanges: nextRanges };
      if (previewBoard) {
        setPreviewBoard(generateInitialBoard(buildFinalizedLevel(updated)));
      }
      return updated;
    });
  };

  const handleAutoBalanceRanges = () => {
    setDraft((prev) => {
      const count = prev.allowedResources.length;
      const fair = Math.round(100 / count);
      const objSet = new Set(prev.objectives.map((o) => o.resource));
      const nextRanges: Partial<Record<ResourceType, ResourceBoardRange>> = {};
      for (const res of prev.allowedResources) {
        if (objSet.has(res)) {
          const minPct = Math.max(12, Math.min(35, fair - 2));
          const maxPct = Math.min(50, Math.max(minPct + 10, fair + 14));
          nextRanges[res] = { minPct, maxPct };
        } else {
          const minPct = Math.max(5, fair - 10);
          const maxPct = Math.min(40, fair + 8);
          nextRanges[res] = { minPct, maxPct };
        }
      }
      const updated = { ...prev, resourceRanges: nextRanges };
      if (previewBoard) {
        setPreviewBoard(generateInitialBoard(buildFinalizedLevel(updated)));
      }
      return updated;
    });
    flash('Percentagens equilibradas automaticamente!');
  };

  const handleClearRanges = () => {
    setDraft((prev) => {
      const updated = { ...prev, resourceRanges: {} };
      if (previewBoard) {
        setPreviewBoard(generateInitialBoard(buildFinalizedLevel(updated)));
      }
      return updated;
    });
    flash('Limites de percentagem limpos (aleatório)');
  };

  const handleFitObjectivesToRange = () => {
    const minP = Math.max(4, draft.minPiecesToComplete ?? 24);
    const maxP = Math.max(minP, draft.maxPiecesToComplete ?? minP + 16);
    const targetResources =
      draft.objectives.length > 0
        ? draft.objectives.map((o) => o.resource)
        : draft.allowedResources.slice(0, 2);
    const nextObjs = distributeObjectiveTargets(targetResources, minP, maxP);
    setDraft((prev) => ({
      ...prev,
      minPiecesToComplete: minP,
      maxPiecesToComplete: maxP,
      objectives: nextObjs,
    }));
    const sum = nextObjs.reduce((s, o) => s + o.target, 0);
    flash(`Objetivos ajustados para ${sum} peças (entre ${minP} e ${maxP})`);
  };

  const handleSave = () => {
    const finalLvl = buildFinalizedLevel();
    setDraft(finalLvl);
    onSaveLevel(finalLvl);
    flash('Guardado nos Níveis Personalizados');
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
      setPreviewBoard(null);
      setJsonOpen(false);
      flash('Nível importado');
    } catch {
      flash('Não foi possível ler o JSON');
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      flash('JSON copiado');
    } catch {
      flash('Seleciona e copia manualmente');
    }
  };

  const handleDownloadCurrentLevelJson = () => {
    const finalLvl = buildFinalizedLevel();
    const slug = (finalLvl.title || 'nivel')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadJsonFile(`nivel-${slug || 'personalizado'}.json`, finalLvl);
    flash('Ficheiro JSON do nível guardado');
  };

  const handleDownloadAllLevelsJson = () => {
    if (customLevels.length === 0) {
      flash('Não há níveis guardados para exportar');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`niveis-personalizados-${stamp}.json`, customLevels);
    flash(`${customLevels.length} nível(is) guardados em JSON`);
  };

  const handleOpenLevelJsonFile = async (file: File) => {
    try {
      const raw = await readJsonFile(file);
      // Supports either a single level JSON, an array of levels, or a full studio backup
      if (Array.isArray(raw)) {
        const list = raw
          .map((item, idx) => sanitizeCustomLevel(item, idx))
          .filter((item): item is LevelDefinition => item !== null);
        if (list.length === 0) {
          flash('Ficheiro JSON sem níveis válidos');
          return;
        }
        list.forEach((lvl) => onSaveLevel(lvl));
        setDraft(structuredClone(list[0]));
        setPreviewBoard(null);
        setJsonOpen(false);
        flash(`${list.length} nível(is) importados do ficheiro`);
        return;
      }

      const obj = raw as Record<string, unknown>;
      if (obj && Array.isArray(obj.customLevels)) {
        const list = obj.customLevels
          .map((item, idx) => sanitizeCustomLevel(item, idx))
          .filter((item): item is LevelDefinition => item !== null);
        if (list.length === 0) {
          flash('Backup sem níveis personalizados');
          return;
        }
        list.forEach((lvl) => onSaveLevel(lvl));
        setDraft(structuredClone(list[0]));
        setPreviewBoard(null);
        setJsonOpen(false);
        flash(`${list.length} nível(is) carregados do backup`);
        return;
      }

      const valid = sanitizeCustomLevel(raw, 0);
      if (!valid) {
        flash(`JSON inválido: mínimo de ${MIN_ALLOWED_RESOURCES} elementos`);
        return;
      }
      setDraft(valid);
      setPreviewBoard(null);
      setJsonOpen(false);
      flash(`Nível "${valid.title}" aberto do ficheiro JSON`);
    } catch {
      flash('Não foi possível ler o ficheiro JSON');
    }
  };

  const paintTools: Array<{ id: PaintTool; label: string; icon: React.ReactNode }> = [
    { id: 'cell', label: 'Célula', icon: <Grid className="w-4 h-4 text-amber-300" /> },
    { id: 'sanctuary', label: 'Santuário', icon: <SanctuaryIcon size={18} /> },
    { id: 'relic', label: 'Fada', icon: <RelicIcon size={18} /> },
    { id: 'ice', label: 'Gelo', icon: <IceIcon size={18} /> },
    { id: 'reinforced', label: 'Armadura', icon: <ReinforcedStoneIcon size={18} /> },
    { id: 'inactive', label: 'Nula', icon: <InactiveCellIcon size={18} /> },
    { id: 'bomb', label: 'Bomba', icon: <MiniSpecialIcon special="bomb" size={18} /> },
    { id: 'rainbow', label: 'Prisma', icon: <MiniSpecialIcon special="rainbow" size={18} /> },
    { id: 'magnet', label: 'Íman', icon: <MiniSpecialIcon special="magnet" size={18} /> },
    { id: 'erase', label: 'Apagar', icon: <Eraser className="w-4 h-4 text-slate-300" /> },
  ];

  const specialObstacleTools: Array<{
    id: SpecialObstacleKind;
    label: string;
    shortHint: string;
    icon: React.ReactNode;
  }> = [
    { id: 'vine', label: 'Raízes', shortHint: 'Bloqueia anel', icon: <VineIcon size={18} /> },
    { id: 'web', label: 'Teia', shortHint: '+1 jogada', icon: <WebIcon size={18} /> },
    { id: 'smoke', label: 'Fumo', shortHint: 'Espalha', icon: <SmokeIcon size={18} /> },
    { id: 'cursed', label: 'Veneno', shortHint: 'Contagem', icon: <CursedIcon size={18} /> },
    { id: 'mirror', label: 'Espelho', shortHint: 'Inverte giro', icon: <MirrorIcon size={18} /> },
    { id: 'magma', label: 'Magma', shortHint: '2 impactos', icon: <MagmaIcon size={18} /> },
  ];

  const minPieceBound = draft.minPiecesToComplete ?? 0;
  const maxPieceBound = draft.maxPiecesToComplete ?? 0;
  const hasPieceBounds = minPieceBound > 0 || maxPieceBound > 0;
  const objectivesInRange =
    !hasPieceBounds ||
    (totalObjectivePieces >= minPieceBound &&
      (maxPieceBound === 0 || totalObjectivePieces <= maxPieceBound));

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
          <span>Voltar</span>
        </button>

        <div className="min-w-0 text-center">
          <div className="font-display text-sm font-bold text-[#FFF8E7] truncate">
            Editor de Níveis
          </div>
          <div className="text-[10px] font-semibold text-amber-300/85 truncate">
            {activeCellSet.size} células · Nv. {draft.level} · {chapter.title}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleOpenJson}
            className="h-9 w-9 rounded-xl bg-white/8 hover:bg-white/14 text-slate-200 flex items-center justify-center cursor-pointer"
            title="Exportar ou Importar JSON"
          >
            <Code2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="h-9 w-9 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-400/45 text-emerald-200 flex items-center justify-center cursor-pointer"
            title="Guardar nível personalizado"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlay}
            className="h-9 px-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Jogar</span>
          </button>
        </div>
      </header>

      {/* Status toast */}
      {statusMsg && (
        <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1 rounded-xl bg-[#0D1E28]/95 border border-emerald-400/60 text-xs font-bold text-emerald-200 shadow-lg whitespace-nowrap">
          {statusMsg}
        </div>
      )}

      {/* Interactive Hex Canvas + Preview Toggle (99% width) */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-[0.5%] py-1">
        {/* Top-left floating-islands info indicator when detached cells exist */}
        {detachedSet.size > 0 && (
          <div className="pointer-events-none absolute top-2 left-2 z-20 px-2 py-1 rounded-xl bg-[#092434]/92 border border-cyan-300/60 text-[10px] font-bold text-cyan-200 shadow-md">
            Ilhas isoladas: {detachedSet.size} (só Especiais)
          </div>
        )}
        {/* Top-right Canvas Mode Buttons */}
        <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
          <button
            onClick={handleCyclePieceStyle}
            title="Alternar estilo do tabuleiro e peças (1. Clássico · 2. Só Desenho · 3. 2.5D Relevo)"
            className={`px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              currentPieceStyle === 'relief25d'
                ? 'bg-amber-400/22 hover:bg-amber-400/32 border-amber-300/65 text-amber-100'
                : currentPieceStyle === 'emblem'
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-300/60 text-emerald-100'
                  : 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-300/60 text-sky-100'
            }`}
          >
            <span>{currentStyleMeta.shortLabel}</span>
          </button>
          {previewBoard && (
            <button
              onClick={() => refreshBoardPreview(draft)}
              title="Gerar nova distribuição de peças"
              className="px-2 py-1 rounded-xl bg-[#0D1F2B]/90 hover:bg-[#143042] border border-cyan-300/45 text-[10px] font-bold text-cyan-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Baralhar</span>
            </button>
          )}
          <button
            onClick={() => {
              if (previewBoard) setPreviewBoard(null);
              else refreshBoardPreview(draft);
            }}
            className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              previewBoard
                ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                : 'bg-[#0D1F2B]/90 hover:bg-[#143042] border-white/15 text-slate-200'
            }`}
          >
            {previewBoard ? (
              <>
                <Pencil className="w-3 h-3" />
                <span>Editar</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-cyan-300" />
                <span>Simular Peças</span>
              </>
            )}
          </button>
        </div>

        <svg
          viewBox={`${bounds.minX.toFixed(1)} ${bounds.minY.toFixed(1)} ${bounds.width.toFixed(1)} ${bounds.height.toFixed(1)}`}
          className="w-full h-full max-w-full max-h-full touch-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)]"
        >
          <defs>
            <linearGradient id="editor-cell-25d-grad" x1="0.12" y1="0" x2="0.88" y2="1">
              <stop offset="0%" stopColor="#355D74" />
              <stop offset="52%" stopColor="#224154" />
              <stop offset="100%" stopColor="#132836" />
            </linearGradient>
          </defs>
          {SORTED_EDITOR_COORDS.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const active = activeCellSet.has(key);
            const isDetached = detachedSet.has(key);
            const isSanc = sanctuarySet.has(key);
            const isInact = inactiveSet.has(key);
            const isIce = iceSet.has(key);
            const isReinf = reinforcedSet.has(key);
            const isVine = vineSet.has(key);
            const isWeb = webSet.has(key);
            const isSmoke = smokeSet.has(key);
            const cursedTurns = cursedMap.get(key);
            const isMirror = mirrorSet.has(key);
            const isMagma = magmaSet.has(key);
            const hasSpecialObs =
              isVine || isWeb || isSmoke || cursedTurns !== undefined || isMirror || isMagma;
            const isRelic = relicSet.has(key);
            const spec = specialMap.get(key);
            const simTile = previewBoard?.get(key);

            return (
              <g
                key={key}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onClick={() => handleCellTap(key)}
                className="cursor-pointer"
              >
                {active && currentPieceStyle === 'relief25d' ? (
                  <Hex25DSocket
                    radius={39.2}
                    depth={isDetached ? 7.6 : isSanc ? 6.6 : 5.8}
                    lift={isDetached ? -3.8 : isSanc ? -3.4 : -3.0}
                    topFill={
                      isSanc
                        ? '#065F46'
                        : isInact
                          ? '#2E1F47'
                          : isDetached
                            ? '#0D2F45'
                            : 'url(#editor-cell-25d-grad)'
                    }
                    leftWallFill={
                      isSanc
                        ? '#10B981'
                        : isInact
                          ? '#4C3B7A'
                          : isDetached
                            ? '#38BDF8'
                            : '#315E78'
                    }
                    frontWallFill={
                      isSanc
                        ? '#047857'
                        : isInact
                          ? '#2B204A'
                          : isDetached
                            ? '#0369A1'
                            : '#18374A'
                    }
                    rightWallFill={
                      isSanc
                        ? '#022C22'
                        : isInact
                          ? '#150F26'
                          : isDetached
                            ? '#082F49'
                            : '#0A1C28'
                    }
                    stroke={
                      isSanc
                        ? '#6EE7B7'
                        : isInact
                          ? '#C4B5FD'
                          : isDetached
                            ? '#38BDF8'
                            : '#76BDD6'
                    }
                    strokeWidth={isSanc || isInact || isDetached ? 2.6 : 1.8}
                    strokeDasharray={isInact || isDetached ? '6 4' : undefined}
                    showCradle={!isSanc && !isInact && !isDetached}
                  />
                ) : (
                  <>
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 2.6)}
                      fill={
                        !active
                          ? 'rgba(10, 18, 26, 0.32)'
                          : isSanc
                            ? '#065F46'
                            : isInact
                              ? '#2E1F47'
                              : isDetached
                                ? '#0D2F45'
                                : '#173041'
                      }
                      stroke={
                        !active
                          ? 'rgba(148, 163, 184, 0.28)'
                          : isSanc
                            ? '#6EE7B7'
                            : isInact
                              ? '#C4B5FD'
                              : isDetached
                                ? '#38BDF8'
                                : currentPieceStyle === 'emblem'
                                  ? '#6BB0C9'
                                  : '#4C7E93'
                      }
                      strokeWidth={isSanc || isInact || isDetached ? 3 : active ? 2.4 : 1.5}
                      strokeDasharray={!active || isInact || isDetached ? '6 4' : undefined}
                    />
                    {active && (
                      <polygon
                        pointerEvents="none"
                        points={hexPolygonPoints(0, 0, HEX_SIZE - 6.2)}
                        fill="none"
                        stroke={
                          isSanc
                            ? 'rgba(167, 243, 208, 0.38)'
                            : isDetached
                              ? 'rgba(125, 211, 252, 0.35)'
                              : currentPieceStyle === 'emblem'
                                ? 'rgba(224, 242, 254, 0.30)'
                                : 'rgba(224, 242, 254, 0.18)'
                        }
                        strokeWidth={1.15}
                      />
                    )}
                  </>
                )}

                {/* Full Live Piece Render (when Preview Mode is active) */}
                {active && simTile && (
                  <g pointerEvents="none">
                    <TileArt tile={simTile} pieceStyle={currentPieceStyle} />
                  </g>
                )}

                {/* Blueprint Markers (when Edit Mode is active) */}
                {active && !simTile && isRelic && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <RelicIcon size={32} />
                  </g>
                )}
                {active && !simTile && spec && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <MiniSpecialIcon special={spec.special} size={32} />
                  </g>
                )}
                {active && !simTile && isReinf && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <ReinforcedStoneIcon size={32} />
                  </g>
                )}
                {active && !simTile && isIce && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <IceIcon size={32} />
                  </g>
                )}
                {active && !simTile && isVine && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <VineIcon size={32} />
                  </g>
                )}
                {active && !simTile && isWeb && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <WebIcon size={32} />
                  </g>
                )}
                {active && !simTile && isSmoke && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <SmokeIcon size={32} />
                  </g>
                )}
                {active && !simTile && cursedTurns !== undefined && (
                  <g pointerEvents="none">
                    <g transform="translate(-16, -16)">
                      <CursedIcon size={32} />
                    </g>
                    <text
                      x={13}
                      y={-11}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#BEF264"
                      fontSize="11"
                      fontWeight="900"
                    >
                      {cursedTurns}
                    </text>
                  </g>
                )}
                {active && !simTile && isMirror && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <MirrorIcon size={32} />
                  </g>
                )}
                {active && !simTile && isMagma && (
                  <g pointerEvents="none" transform="translate(-16, -16)">
                    <MagmaIcon size={32} />
                  </g>
                )}
                {active && isSanc && !isRelic && !simTile && !hasSpecialObs && (
                  <text
                    pointerEvents="none"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FEF08A"
                    fontSize="9"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    SANT.
                  </text>
                )}
                {active &&
                  isInact &&
                  !isRelic &&
                  !spec &&
                  !isIce &&
                  !isReinf &&
                  !hasSpecialObs &&
                  !simTile && (
                    <text
                      pointerEvents="none"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#DDD6FE"
                      fontSize="10"
                      fontWeight="900"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      NULA
                    </text>
                  )}
              </g>
            );
          })}
        </svg>

        {/* Live Simulated Piece Distribution Strip */}
        {previewDistribution && (
          <div className="mt-1 w-full flex flex-wrap items-center justify-center gap-1.5 px-2 py-1 rounded-xl bg-[#091219]/85 border border-white/10">
            {draft.allowedResources.map((res) => {
              const cnt = previewDistribution.counts[res] ?? 0;
              const pct = Math.round((cnt / previewDistribution.totalRes) * 100);
              const range = draft.resourceRanges?.[res];
              const inBounds = !range || (pct >= range.minPct - 2 && pct <= range.maxPct + 2);
              return (
                <div
                  key={res}
                  className="inline-flex items-center gap-1 text-[10px] font-bold tabular-nums"
                  title={`${RESOURCE_META[res].label}: ${cnt} peças (${pct}%)`}
                >
                  <ResourceIcon resource={res} size={13} />
                  <span className={inBounds ? 'text-slate-100' : 'text-amber-300'}>
                    {cnt} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Compact Tabbed Editor Controls */}
      <div className="relative z-10 bg-[#0B1620]/95 backdrop-blur-md border-t border-white/10 shrink-0 max-h-[48%] flex flex-col">
        {/* 4 Single-line Segmented Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1.5 border-b border-white/8 shrink-0">
          {(
            [
              { id: 'generate', label: 'Gerar' },
              { id: 'paint', label: 'Tabuleiro' },
              { id: 'rules', label: 'Regras e %' },
              { id: 'saved', label: `Salvos (${customLevels.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-amber-400 text-[#1A1204]'
                  : 'text-slate-300 hover:bg-white/6'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-3 space-y-3">
          {/* TAB 1: PROCEDURAL GENERATOR (By Board Shape & Target Level + Min/Max Pieces) */}
          {tab === 'generate' && (
            <div className="space-y-3 text-xs">
              {/* Board Type Selector */}
              <div>
                <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                  Tipo de Tabuleiro
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {BOARD_SHAPE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setGenShape(preset.id)}
                      className={`py-1.5 px-1 rounded-xl text-[10px] font-bold cursor-pointer border transition-colors whitespace-nowrap truncate ${
                        genShape === preset.id
                          ? 'bg-amber-400/24 border-amber-300 text-amber-100'
                          : 'bg-[#12232F] border-white/8 text-slate-300 hover:bg-[#193040]'
                      }`}
                    >
                      {SHAPE_LABELS_PT[preset.id]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Level (1..25) & Difficulty */}
              <div className="rounded-xl bg-[#10202B] border border-white/10 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-200">
                    Nível Alvo: <span className="text-amber-300 font-display text-sm">Nv. {genLevel}</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-cyan-200">
                    {getLevelDifficultyLabel(genLevel)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={genLevel}
                  onChange={(e) => handleSelectGenLevel(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { lvl: 2, label: 'Fácil (2)' },
                    { lvl: 8, label: 'Médio (8)' },
                    { lvl: 14, label: 'Difícil (14)' },
                    { lvl: 20, label: 'Extremo (20)' },
                  ].map((q) => (
                    <button
                      key={q.lvl}
                      onClick={() => handleSelectGenLevel(q.lvl)}
                      className={`py-1 rounded-lg text-[10px] font-bold border cursor-pointer whitespace-nowrap ${
                        genLevel === q.lvl
                          ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                          : 'bg-white/5 border-white/8 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Game Mode + Priority Element */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[11px] font-bold text-slate-300 mb-1">Modo</div>
                  <select
                    value={genMode}
                    onChange={(e) => handleSelectGenMode(e.target.value as GameMode | 'auto')}
                    className="w-full h-9 rounded-xl bg-[#12232F] border border-white/12 px-2 text-xs font-bold text-white focus:outline-none focus:border-amber-300"
                  >
                    <option value="auto">Automático (pelo nível)</option>
                    <option value="collect">Recolha de Essências</option>
                    <option value="sanctuary">Santuário (Fadas)</option>
                    <option value="hybrid">Híbrido (Recolha + Fadas)</option>
                  </select>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-300 mb-1">
                    Peça em Destaque
                  </div>
                  <select
                    value={genFocusRes}
                    onChange={(e) =>
                      setGenFocusRes(e.target.value as ResourceType | 'auto')
                    }
                    className="w-full h-9 rounded-xl bg-[#12232F] border border-white/12 px-2 text-xs font-bold text-white focus:outline-none focus:border-amber-300"
                  >
                    <option value="auto">Aleatória</option>
                    {RESOURCES.map((res) => (
                      <option key={res} value={res}>
                        {RESOURCE_META[res].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Min / Max Puzzle Completion Pieces */}
              <div className="rounded-xl bg-[#10202B] border border-amber-300/25 p-2.5">
                <div className="text-[11px] font-bold text-amber-200 mb-1.5">
                  Peças Necessárias para Completar o Puzzle
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                    <span>Mínimo de peças</span>
                    <input
                      type="number"
                      min={0}
                      max={250}
                      value={genMinPieces}
                      onChange={(e) => {
                        const v = Math.max(0, Math.min(250, Number(e.target.value) || 0));
                        setGenMinPieces(v);
                        if (genMaxPieces < v) setGenMaxPieces(v);
                      }}
                      className="h-8 px-2 rounded-lg bg-[#091219] border border-white/12 text-white font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                    <span>Máximo de peças</span>
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={genMaxPieces}
                      onChange={(e) => {
                        const v = Math.max(genMinPieces, Math.min(300, Number(e.target.value) || 0));
                        setGenMaxPieces(v);
                      }}
                      className="h-8 px-2 rounded-lg bg-[#091219] border border-white/12 text-amber-300 font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                    />
                  </label>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateLevel}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] font-display text-sm font-bold flex items-center justify-center gap-2 shadow-[0_3px_0_#92400E] hover:brightness-105 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <Wand2 className="w-4 h-4" />
                <span>Gerar Tabuleiro ({SHAPE_LABELS_PT[genShape]} · Nv. {genLevel})</span>
              </button>

              <p className="text-[10px] text-slate-400 text-center leading-snug">
                Depois de gerar, podes ajustar os limites de % por peça em <strong>Regras e %</strong> ou pintar obstáculos em <strong>Tabuleiro</strong>.
              </p>
            </div>
          )}

          {/* TAB 2: BOARD SHAPE & PAINT TOOLS */}
          {tab === 'paint' && (
            <>
              {/* Piece & Board Visual Style Selector (3 Options) */}
              <div className="rounded-xl bg-[#10202B] border border-white/10 p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-cyan-200">
                    Estilo do Tabuleiro &amp; Peças
                  </span>
                  <span className="text-[10px] font-semibold text-amber-200/90">
                    {currentStyleMeta.label}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PIECE_STYLE_OPTIONS.map((opt) => {
                    const selected = currentPieceStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSetPieceStyle(opt.id)}
                        className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 text-center cursor-pointer transition-colors ${
                          selected
                            ? opt.id === 'relief25d'
                              ? 'bg-amber-400/20 border-amber-300 text-amber-50'
                              : 'bg-emerald-500/20 border-emerald-300 text-emerald-50'
                            : 'bg-[#12232F] border-white/10 text-slate-300 hover:bg-[#193040]'
                        }`}
                      >
                        <svg
                          viewBox="-45 -44 90 92"
                          className="w-11 h-11 shrink-0 overflow-visible"
                        >
                          {opt.id === 'relief25d' ? (
                            <Hex25DSocket
                              radius={39.2}
                              depth={5.8}
                              lift={-3.0}
                              topFill="#224154"
                              stroke="#76BDD6"
                              strokeWidth={1.8}
                            />
                          ) : (
                            <>
                              <polygon
                                points={hexPolygonPoints(0, 0, HEX_SIZE - 2.6)}
                                fill="#173041"
                                stroke={opt.id === 'emblem' ? '#6BB0C9' : '#4C7E93'}
                                strokeWidth={2.6}
                              />
                              <polygon
                                points={hexPolygonPoints(0, 0, HEX_SIZE - 6.2)}
                                fill="none"
                                stroke="rgba(224, 242, 254, 0.30)"
                                strokeWidth={1.2}
                              />
                            </>
                          )}
                          <TileArt tile={STYLE_PREVIEW_TILE} pieceStyle={opt.id} />
                        </svg>
                        <span className="w-full leading-tight">
                          <span className="block text-[10px] font-bold truncate">{opt.label}</span>
                          <span className="block text-[8.5px] text-slate-400 leading-tight truncate">
                            {opt.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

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
                    {SHAPE_LABELS_PT[preset.id]}
                  </button>
                ))}
              </div>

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

              {/* Special Obstacles (Strictly 1 type per level) */}
              <div className="rounded-xl bg-[#10202B] border border-white/10 p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-amber-200">
                    Obstáculos Especiais (máx. 1 por nível)
                  </span>
                  {activeSpecialObstacle && (
                    <span className="text-[10px] font-bold text-emerald-300 truncate">
                      Ativo: {SPECIAL_OBSTACLE_META[activeSpecialObstacle].label}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {specialObstacleTools.map((ot) => {
                    const isActiveType = activeSpecialObstacle === ot.id;
                    return (
                      <button
                        key={ot.id}
                        onClick={() => setTool(ot.id)}
                        className={`py-1.5 px-1.5 rounded-xl flex items-center gap-1.5 text-left cursor-pointer border transition-colors ${
                          tool === ot.id
                            ? 'bg-amber-400/24 border-amber-300 text-amber-100'
                            : isActiveType
                              ? 'bg-emerald-500/18 border-emerald-400/55 text-emerald-100'
                              : 'bg-[#12232F] border-white/8 text-slate-300 hover:bg-[#193040]'
                        }`}
                      >
                        <span className="shrink-0">{ot.icon}</span>
                        <span className="min-w-0 leading-tight">
                          <span className="block text-[10px] font-bold truncate">{ot.label}</span>
                          <span className="block text-[9px] text-slate-400 truncate">
                            {ot.shortHint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                Toca nos hexágonos acima para pintar células, especiais ou escolher 1 obstáculo especial único para este nível.
              </p>
            </>
          )}

          {/* TAB 3: RULES, MIN/MAX PUZZLE PIECES & RESOURCE % BOUNDS */}
          {tab === 'rules' && (
            <div className="space-y-3 text-xs">
              {/* Title, Moves & Min Coins */}
              <div className="grid grid-cols-[1fr_62px_74px] gap-2">
                <label className="flex flex-col gap-1 text-slate-400 font-semibold">
                  <span>Título</span>
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                    maxLength={28}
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
                  title="Moedas mínimas para vencer"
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

              {/* Min / Max Puzzle Completion Pieces */}
              <div className="rounded-xl bg-[#10202B] border border-amber-300/30 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-amber-200">
                    Peças para Completar o Puzzle (Mín – Máx)
                  </div>
                  <span
                    className={`text-[10px] font-extrabold tabular-nums ${
                      objectivesInRange ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    Atual: {totalObjectivePieces}
                  </span>
                </div>
                <div className="grid grid-cols-[1fr_1fr_auto] gap-1.5 items-end">
                  <label className="flex flex-col gap-0.5 text-[10px] text-slate-300 font-semibold">
                    <span>Mínimo</span>
                    <input
                      type="number"
                      min={0}
                      max={250}
                      value={draft.minPiecesToComplete ?? 0}
                      onChange={(e) => {
                        const v = Math.max(0, Math.min(250, Number(e.target.value) || 0));
                        setDraft((p) => ({
                          ...p,
                          minPiecesToComplete: v,
                          maxPiecesToComplete:
                            p.maxPiecesToComplete && p.maxPiecesToComplete < v
                              ? v
                              : p.maxPiecesToComplete,
                        }));
                      }}
                      className="h-8 px-2 rounded-lg bg-[#091219] border border-white/12 text-white font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[10px] text-slate-300 font-semibold">
                    <span>Máximo</span>
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={draft.maxPiecesToComplete ?? 0}
                      onChange={(e) => {
                        const v = Math.max(
                          draft.minPiecesToComplete ?? 0,
                          Math.min(300, Number(e.target.value) || 0)
                        );
                        setDraft((p) => ({ ...p, maxPiecesToComplete: v }));
                      }}
                      className="h-8 px-2 rounded-lg bg-[#091219] border border-white/12 text-amber-300 font-bold tabular-nums text-center focus:outline-none focus:border-amber-400"
                    />
                  </label>
                  <button
                    onClick={handleFitObjectivesToRange}
                    className="h-8 px-2.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-[10px] font-bold text-amber-100 cursor-pointer whitespace-nowrap"
                    title="Distribuir objetivos dentro deste intervalo"
                  >
                    Ajustar
                  </button>
                </div>
              </div>

              {/* Allowed Resources & Objectives */}
              <div>
                <div className="text-slate-300 font-bold text-[11px] mb-1.5">
                  Elementos Ativos e Objetivos (mín. {MIN_ALLOWED_RESOURCES})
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
                          title={`Ativar/desativar ${RESOURCE_META[res].label}`}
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

              {/* Per-Resource Board Percentage Min/Max Bounds */}
              <div className="rounded-xl bg-[#10202B] border border-cyan-300/30 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>% no Tabuleiro (Mín% – Máx%)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleAutoBalanceRanges}
                      className="px-2 py-0.5 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/32 border border-cyan-300/45 text-[10px] font-bold text-cyan-100 cursor-pointer"
                    >
                      Equilibrar
                    </button>
                    <button
                      onClick={handleClearRanges}
                      className="px-2 py-0.5 rounded-lg bg-white/8 hover:bg-white/14 text-[10px] font-bold text-slate-300 cursor-pointer"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-300 tabular-nums">
                  <span className={rangeTotals.minSum > 100 ? 'text-rose-300 font-bold' : ''}>
                    Soma Mín.: {rangeTotals.minSum}%{rangeTotals.minSum > 100 ? ' (acima de 100%!)' : ''}
                  </span>
                  <span className={rangeTotals.maxSum < 100 ? 'text-amber-300 font-bold' : ''}>
                    Soma Máx.: {rangeTotals.maxSum}%{rangeTotals.maxSum < 100 ? ' (abaixo de 100%!)' : ''}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {draft.allowedResources.map((res) => {
                    const range = draft.resourceRanges?.[res] ?? { minPct: 0, maxPct: 100 };
                    const isObjective = draft.objectives.some((o) => o.resource === res);
                    const minSlots = Math.ceil((range.minPct / 100) * resourceSlotCount);
                    const maxSlots = Math.max(
                      minSlots,
                      Math.floor((range.maxPct / 100) * resourceSlotCount)
                    );
                    return (
                      <div
                        key={res}
                        className={`rounded-xl px-2 py-1.5 border ${
                          isObjective
                            ? 'bg-[#142938] border-amber-300/35'
                            : 'bg-[#0C1822] border-white/8'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <ResourceIcon resource={res} size={18} />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-white truncate flex items-center gap-1">
                                <span>{RESOURCE_META[res].label}</span>
                                {isObjective && (
                                  <span className="text-[9px] font-extrabold text-amber-300">
                                    ★ Obj
                                  </span>
                                )}
                              </div>
                              <div className="text-[9px] text-slate-400 tabular-nums">
                                {minSlots}–{maxSlots} peças / {resourceSlotCount}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <label className="flex items-center gap-0.5 text-[10px] text-slate-300">
                              <span>Mín</span>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step={5}
                                value={range.minPct}
                                onChange={(e) =>
                                  updateResourceRange(res, 'minPct', Number(e.target.value))
                                }
                                className="w-11 h-7 rounded-lg bg-[#081018] border border-white/12 text-center text-[11px] font-bold text-cyan-200 tabular-nums focus:outline-none focus:border-cyan-300"
                              />
                              <span>%</span>
                            </label>
                            <label className="flex items-center gap-0.5 text-[10px] text-slate-300">
                              <span>Máx</span>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step={5}
                                value={range.maxPct}
                                onChange={(e) =>
                                  updateResourceRange(res, 'maxPct', Number(e.target.value))
                                }
                                className="w-11 h-7 rounded-lg bg-[#081018] border border-white/12 text-center text-[11px] font-bold text-amber-200 tabular-nums focus:outline-none focus:border-amber-300"
                              />
                              <span>%</span>
                            </label>
                          </div>
                        </div>

                        {/* Visual Percentage Band Bar */}
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-black/45 overflow-hidden relative">
                          <div
                            className="absolute top-0 bottom-0 rounded-full"
                            style={{
                              left: `${range.minPct}%`,
                              width: `${Math.max(2, range.maxPct - range.minPct)}%`,
                              backgroundColor: RESOURCE_META[res].color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Story Backdrop Selector */}
              <div>
                <div className="text-slate-300 font-bold text-[11px] mb-1.5">Cenário / Região</div>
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
            </div>
          )}

          {/* TAB 4: SAVED CUSTOM LEVELS */}
          {tab === 'saved' && (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    setDraft(makeDefaultDraft());
                    setPreviewBoard(null);
                    setTab('generate');
                    flash('Novo nível em branco criado');
                  }}
                  className="py-2 px-2 rounded-xl bg-white/8 hover:bg-white/14 text-slate-100 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>Novo</span>
                </button>
                <button
                  onClick={handleDownloadAllLevelsJson}
                  disabled={customLevels.length === 0}
                  className="py-2 px-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-35 border border-emerald-300/35 text-emerald-100 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Guardar JSON</span>
                </button>
                <label className="relative py-2 px-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/28 border border-amber-300/40 text-amber-100 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>Abrir JSON</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void handleOpenLevelJsonFile(file);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>
              </div>

              {customLevels.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-4">
                  Ainda não tens níveis guardados. Gera ou pinta um tabuleiro e carrega em Guardar.
                </p>
              ) : (
                customLevels.map((lvl) => {
                  const ch = getStoryChapter(lvl.storyChapter);
                  const shapeName =
                    lvl.boardShape && lvl.boardShape !== 'custom'
                      ? SHAPE_LABELS_PT[lvl.boardShape]
                      : 'Personalizado';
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
                          {shapeName} · Nv. {lvl.level} · {ch.title} · {lvl.moves} jog.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setDraft(structuredClone(lvl));
                            setPreviewBoard(null);
                            setTab('rules');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-bold text-slate-100 cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onPlayLevel(lvl)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-[#1A1204] text-[11px] font-bold cursor-pointer"
                        >
                          Jogar
                        </button>
                        <button
                          onClick={() => lvl.customId && onDeleteCustomLevel(lvl.customId)}
                          className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/28 text-rose-300 cursor-pointer"
                          title="Eliminar nível"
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
                Exportar / Importar JSON do Nível
              </span>
              <button
                onClick={() => setJsonOpen(false)}
                className="text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
              >
                Fechar
              </button>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="flex-1 min-h-[200px] rounded-xl bg-[#0A141C] border border-white/10 p-2.5 font-mono text-[11px] text-amber-100 focus:outline-none focus:border-amber-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleDownloadCurrentLevelJson}
                className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#072017] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar Ficheiro .json</span>
              </button>
              <label className="relative py-2 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Abrir Ficheiro .json</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void handleOpenLevelJsonFile(file);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyJson}
                className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Texto</span>
              </button>
              <button
                onClick={handleImportJson}
                className="flex-1 py-2 rounded-xl bg-amber-400 text-[#1A1204] text-xs font-bold cursor-pointer"
              >
                Importar Texto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
