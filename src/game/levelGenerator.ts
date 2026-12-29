import {
  BOARD_SHAPE_PRESETS,
  coordKey,
  getBoardCoordsForShape,
  getDetachedBoardKeys,
  isValidRotationCenter,
} from './hexGrid';
import { ensureLevelHasFairy, ensureMinAllowedResources } from './levels';
import { getStoryChapter } from './story';
import {
  AxialCoord,
  BoardShape,
  DEFAULT_SANCTUARY_MIN_COINS,
  GameMode,
  LevelDefinition,
  LevelObjective,
  ResourceBoardRange,
  RESOURCES,
  ResourceType,
  SpecialType,
  StoryChapterId,
} from './types';

export interface LevelGeneratorOptions {
  boardShape: Exclude<BoardShape, 'custom'>;
  /** Target campaign-equivalent level (1..25) that scales complexity, obstacles, moves & resources. */
  targetLevel: number;
  /** 'auto' picks collect/sanctuary/hybrid based on targetLevel. */
  mode: GameMode | 'auto';
  /** Optional explicit story chapter (auto-picked from targetLevel if omitted). */
  storyChapter?: StoryChapterId | 'auto';
  /** Optional explicit minimum total pieces required across objectives. */
  minPiecesToComplete?: number;
  /** Optional explicit maximum total pieces required across objectives. */
  maxPiecesToComplete?: number;
  /** Optional existing resource percentage constraints to preserve or seed. */
  resourceRanges?: Partial<Record<ResourceType, ResourceBoardRange>>;
  /** Optional preferred objective resource (e.g. 'crystal') to prioritize. */
  focusResource?: ResourceType | 'auto';
}

const SHAPE_TITLE_MAP: Record<Exclude<BoardShape, 'custom'>, string[]> = {
  hexagon: ['Hexágono Encantado', 'Clube das Poções', 'Coração Hexagonal'],
  diamond: ['Terraço de Cristal', 'Losango Mágico', 'Pico das Essências'],
  ring: ['Anel da Cidadela', 'Órbita da Fada', 'Círculo Arcano'],
  hourglass: ['Ponte da Ampulheta', 'Vale Estreito', 'Passagem do Tempo'],
  temple: ['Templo das Asas', 'Santuário Duplo', 'Salão Prismático'],
  islands: ['Ilhas Flutuantes', 'Arquipélago Arcano', 'Ilhéus das Especiais'],
};

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function getSuggestedPieceRangeForLevel(
  targetLevel: number,
  mode: GameMode
): { minPieces: number; maxPieces: number } {
  const lvl = clamp(Math.round(targetLevel), 1, 25);
  if (mode === 'sanctuary') {
    return { minPieces: 0, maxPieces: 0 };
  }
  if (mode === 'hybrid') {
    const base = 22 + lvl * 2;
    return {
      minPieces: clamp(base, 16, 70),
      maxPieces: clamp(base + 16, 24, 90),
    };
  }
  const baseMin = 26 + lvl * 2;
  const baseMax = baseMin + 18 + Math.floor(lvl / 3) * 2;
  return {
    minPieces: clamp(baseMin, 16, 110),
    maxPieces: clamp(baseMax, 24, 150),
  };
}

export function getChapterForTargetLevel(targetLevel: number): StoryChapterId {
  if (targetLevel <= 3) return 'forest';
  if (targetLevel <= 6) return 'crystal';
  if (targetLevel <= 9) return 'sanctuary';
  if (targetLevel <= 13) return 'foundry';
  if (targetLevel <= 16) return 'citadel';
  return 'volcano';
}

export function normalizeResourceRanges(
  allowedResources: ResourceType[],
  ranges?: Partial<Record<ResourceType, ResourceBoardRange>>
): Partial<Record<ResourceType, ResourceBoardRange>> {
  if (!ranges) return {};
  const result: Partial<Record<ResourceType, ResourceBoardRange>> = {};
  for (const res of allowedResources) {
    const r = ranges[res];
    if (!r) continue;
    const minPct = clamp(Math.round(Number(r.minPct) || 0), 0, 100);
    const maxPct = clamp(Math.round(Number(r.maxPct) || 100), minPct, 100);
    if (minPct > 0 || maxPct < 100) {
      result[res] = { minPct, maxPct };
    }
  }
  return result;
}

/**
 * Distributes objective piece counts across `objectiveResources` so the total falls inside
 * `[minTotal, maxTotal]` while respecting sensible per-resource bounds.
 */
export function distributeObjectiveTargets(
  objectiveResources: ResourceType[],
  minTotal: number,
  maxTotal: number
): LevelObjective[] {
  if (objectiveResources.length === 0) return [];
  const safeMin = Math.max(objectiveResources.length * 4, Math.round(minTotal));
  const safeMax = Math.max(safeMin, Math.round(maxTotal));
  const chosenTotal =
    safeMin === safeMax
      ? safeMin
      : safeMin + Math.floor(Math.random() * (safeMax - safeMin + 1));

  // Weighted split so earlier / primary objective gets slightly higher share
  const rawWeights = objectiveResources.map((_, idx) => 1.15 - idx * 0.1 + Math.random() * 0.2);
  const weightSum = rawWeights.reduce((a, b) => a + b, 0);

  const targets = rawWeights.map((w) =>
    Math.max(4, Math.round((w / weightSum) * chosenTotal))
  );

  // Adjust rounding difference to guarantee exact sum within [safeMin, safeMax]
  let currentSum = targets.reduce((a, b) => a + b, 0);
  let guard = 0;
  while (currentSum < safeMin && guard < 200) {
    const idx = guard % targets.length;
    if (targets[idx] < 99) {
      targets[idx] += 1;
      currentSum += 1;
    }
    guard += 1;
  }
  guard = 0;
  while (currentSum > safeMax && guard < 200) {
    const idx = guard % targets.length;
    if (targets[idx] > 4) {
      targets[idx] -= 1;
      currentSum -= 1;
    }
    guard += 1;
  }

  return objectiveResources.map((resource, idx) => ({
    resource,
    target: clamp(targets[idx], 4, 99),
  }));
}

/**
 * Generates a balanced, playable LevelDefinition tailored to a chosen board shape,
 * target level (1..25), game mode, min/max puzzle pieces, and per-resource board % ranges.
 */
export function generateProceduralLevel(
  options: LevelGeneratorOptions,
  existingCustomId?: string
): LevelDefinition {
  const lvl = clamp(Math.round(options.targetLevel), 1, 25);
  const boardShape = options.boardShape;
  const coords = getBoardCoordsForShape(boardShape);
  const detachedKeySet = getDetachedBoardKeys(coords);
  const mainCoords = coords.filter((c) => !detachedKeySet.has(coordKey(c.q, c.r)));
  const keySet = new Set(coords.map((c) => coordKey(c.q, c.r)));

  const resolvedMode: GameMode =
    options.mode !== 'auto'
      ? options.mode
      : lvl % 5 === 0
        ? 'hybrid'
        : lvl % 4 === 0
          ? 'sanctuary'
          : 'collect';

  const storyChapter: StoryChapterId =
    options.storyChapter && options.storyChapter !== 'auto'
      ? options.storyChapter
      : getChapterForTargetLevel(lvl);
  const chapterMeta = getStoryChapter(storyChapter);

  // Scale resource variety by target level (4 -> 7 resources)
  const resourceCount = lvl <= 4 ? 4 : lvl <= 9 ? 5 : lvl <= 14 ? 6 : 7;
  const baseOrder: ResourceType[] =
    options.focusResource && options.focusResource !== 'auto'
      ? [
          options.focusResource,
          ...RESOURCES.filter((r) => r !== options.focusResource),
        ]
      : [...RESOURCES];

  const allowedResources = ensureMinAllowedResources(baseOrder.slice(0, resourceCount));

  // Compute min/max puzzle pieces
  const suggested = getSuggestedPieceRangeForLevel(lvl, resolvedMode);
  const minPieces =
    typeof options.minPiecesToComplete === 'number' && options.minPiecesToComplete >= 0
      ? Math.round(options.minPiecesToComplete)
      : suggested.minPieces;
  const maxPieces =
    typeof options.maxPiecesToComplete === 'number' && options.maxPiecesToComplete >= minPieces
      ? Math.round(options.maxPiecesToComplete)
      : Math.max(minPieces, suggested.maxPieces);

  // Pick objective resources (2 for easy, 3 for mid/hard, 2 for hybrid)
  const objCount =
    resolvedMode === 'sanctuary'
      ? 0
      : resolvedMode === 'hybrid'
        ? 2
        : lvl <= 3
          ? 2
          : lvl <= 15
            ? 3
            : Math.min(4, allowedResources.length - 1);

  const objectivePool =
    options.focusResource && options.focusResource !== 'auto'
      ? [
          options.focusResource,
          ...shuffleArray(allowedResources.filter((r) => r !== options.focusResource)),
        ]
      : shuffleArray(allowedResources);

  const objectiveResources = objectivePool.slice(0, objCount);
  const objectives =
    objCount > 0 ? distributeObjectiveTargets(objectiveResources, minPieces, maxPieces) : [];

  // Build smart default resource % ranges for objective resources (or preserve user's ranges)
  const resourceRanges: Partial<Record<ResourceType, ResourceBoardRange>> =
    normalizeResourceRanges(allowedResources, options.resourceRanges);

  if (Object.keys(resourceRanges).length === 0 && objectiveResources.length > 0) {
    // Give each required resource a helpful default % band scaled by resource count
    const fairShare = Math.round(100 / allowedResources.length);
    const defaultMin = clamp(fairShare - 3, 12, Math.floor(75 / objectiveResources.length));
    const defaultMax = clamp(fairShare + 14, defaultMin + 8, 45);
    for (const res of objectiveResources) {
      resourceRanges[res] = { minPct: defaultMin, maxPct: defaultMax };
    }
  }

  // Compute balanced relative weights
  const weights: Partial<Record<ResourceType, number>> = {};
  for (const res of allowedResources) {
    const isObj = objectiveResources.includes(res);
    weights[res] = isObj ? 1.15 : 0.9;
  }

  // Place Sanctuary + Relics cleanly along top & bottom edges of this exact board shape
  const occupied = new Set<string>();
  const relicSpawns: AxialCoord[] = [];
  const sanctuaryCells: AxialCoord[] = [];

  const sortedByRow = [...mainCoords].sort((a, b) => a.r - b.r || a.q - b.q);
  const minR = sortedByRow[0]?.r ?? -2;
  const maxR = sortedByRow[sortedByRow.length - 1]?.r ?? 2;

  const relicCount = lvl >= 15 ? 3 : lvl >= 7 ? 2 : 1;

  if (relicCount > 0) {
    const topCandidates = shuffleArray(mainCoords.filter((c) => c.r <= minR + 1));
    const bottomCandidates = shuffleArray(mainCoords.filter((c) => c.r >= maxR - 1));

    for (const c of topCandidates) {
      if (relicSpawns.length >= relicCount) break;
      const k = coordKey(c.q, c.r);
      if (!occupied.has(k)) {
        relicSpawns.push(c);
        occupied.add(k);
      }
    }

    const shrineCount = Math.max(relicCount, 2);
    for (const c of bottomCandidates) {
      if (sanctuaryCells.length >= shrineCount) break;
      const k = coordKey(c.q, c.r);
      if (!occupied.has(k)) {
        sanctuaryCells.push(c);
        occupied.add(k);
      }
    }
  }

  // Place Obstacles (ice, reinforced stone, null cells) on main board only
  const interiorCandidates = shuffleArray(
    mainCoords.filter((c) => {
      const k = coordKey(c.q, c.r);
      return !occupied.has(k) && c.r > minR && c.r < maxR;
    })
  );

  const takeFreeCells = (count: number): AxialCoord[] => {
    const picked: AxialCoord[] = [];
    for (const c of interiorCandidates) {
      if (picked.length >= count) break;
      const k = coordKey(c.q, c.r);
      if (!occupied.has(k)) {
        picked.push(c);
        occupied.add(k);
      }
    }
    return picked;
  };

  const iceCount = lvl >= 3 ? clamp(Math.floor(lvl / 3), 1, 5) : 0;
  const inactiveCount = lvl >= 6 ? clamp(Math.floor((lvl - 3) / 3), 1, 5) : 0;
  const reinforcedCount = lvl >= 10 ? clamp(Math.floor((lvl - 7) / 3), 1, 4) : 0;

  const frozenCells = takeFreeCells(iceCount);
  const inactiveCells = takeFreeCells(inactiveCount);
  const reinforcedCells = takeFreeCells(reinforcedCount);

  // Place 1-2 starter specials on valid rotation pivots for mid/high levels
  const starterSpecials: Array<{
    q: number;
    r: number;
    special: SpecialType;
    targetResource?: ResourceType;
  }> = [];

  if (lvl >= 6 || boardShape === 'islands') {
    const pivotCandidates = shuffleArray(
      mainCoords.filter((c) => {
        const k = coordKey(c.q, c.r);
        return !occupied.has(k) && isValidRotationCenter(k, keySet);
      })
    );
    const specialCount = boardShape === 'islands' || lvl >= 12 ? 2 : 1;
    const pool: SpecialType[] =
      boardShape === 'islands'
        ? ['magnet', 'bomb']
        : lvl >= 10
          ? ['bomb', 'magnet', 'rainbow']
          : ['bomb', 'rainbow'];
    for (let i = 0; i < specialCount && i < pivotCandidates.length; i++) {
      const c = pivotCandidates[i];
      const sp = pool[i % pool.length];
      starterSpecials.push({
        q: c.q,
        r: c.r,
        special: sp,
        targetResource:
          sp === 'magnet'
            ? objectiveResources[0] ?? allowedResources[0]
            : undefined,
      });
      occupied.add(coordKey(c.q, c.r));
    }
  }

  // Moves & minCoins scaled smoothly to board size, objective total, and difficulty
  const totalObjPieces = objectives.reduce((s, o) => s + o.target, 0);
  const baseMoves =
    resolvedMode === 'sanctuary'
      ? 18 + Math.round(lvl * 0.55) + relicCount * 2
      : Math.round(14 + totalObjPieces * 0.18 + lvl * 0.25) + relicCount * 2;
  const moves = clamp(baseMoves, 14, 38);

  const minCoins =
    resolvedMode === 'sanctuary'
      ? Math.max(DEFAULT_SANCTUARY_MIN_COINS, Math.round((300 + lvl * 95) / 50) * 50)
      : resolvedMode === 'hybrid' && lvl >= 14
        ? Math.round((600 + lvl * 60) / 50) * 50
        : 0;

  const difficulty: LevelDefinition['difficulty'] =
    lvl >= 18 ? 'very_hard' : lvl >= 14 ? 'hard' : undefined;

  const shapeLabel =
    BOARD_SHAPE_PRESETS.find((p) => p.id === boardShape)?.label ?? boardShape;
  const titles = SHAPE_TITLE_MAP[boardShape];
  const title = `${titles[lvl % titles.length]} ${lvl}`;

  return ensureLevelHasFairy({
    level: lvl,
    customId: existingCustomId || `custom-${Date.now()}`,
    isCustom: true,
    title,
    tierLabel:
      difficulty === 'very_hard'
        ? 'Muito Difícil'
        : difficulty === 'hard'
          ? 'Difícil'
          : shapeLabel,
    difficulty,
    mode: resolvedMode,
    boardShape,
    boardCells: undefined,
    storyChapter,
    storyLine: `Tabuleiro ${shapeLabel} gerado para o Nível ${lvl} em ${chapterMeta.title}.`,
    moves,
    allowedResources,
    objectives,
    minPiecesToComplete: minPieces,
    maxPiecesToComplete: maxPieces,
    resourceRanges,
    weights,
    frozenCells,
    reinforcedCells,
    inactiveCells,
    sanctuaryCells,
    relicSpawns,
    relicTarget: relicSpawns.length,
    minCoins,
    starterSpecials,
  });
}
