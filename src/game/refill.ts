import { detectClusters } from './clusters';
import {
  coordKey,
  getDetachedBoardKeys,
  getLevelBoardCoords,
  getValidNeighborKeys,
  isValidRotationCenter,
  keyToPixel,
  parseCoordKey,
} from './hexGrid';
import { isTileImmovable, rotateBySteps } from './rotation';
import { hasObstacleWrapper } from './obstacles';
import {
  AxialCoord,
  GravityMove,
  HEX_SIZE,
  HexBoardMap,
  LevelDefinition,
  MIN_CLUSTER_SIZE,
  nextTileId,
  RefillStrategy,
  ResourceType,
  Tile,
} from './types';

interface SlotBound {
  minCount: number;
  maxCount: number;
}

function hasResourceRanges(level: LevelDefinition): boolean {
  if (!level.resourceRanges) return false;
  return level.allowedResources.some((r) => {
    const cfg = level.resourceRanges?.[r];
    return cfg && (cfg.minPct > 0 || cfg.maxPct < 100);
  });
}

function getResourceSlotBounds(
  level: LevelDefinition,
  totalResourceSlots: number
): Map<ResourceType, SlotBound> {
  const bounds = new Map<ResourceType, SlotBound>();
  const pool = level.allowedResources;

  let totalMin = 0;
  for (const res of pool) {
    const cfg = level.resourceRanges?.[res];
    if (!cfg) {
      bounds.set(res, { minCount: 0, maxCount: totalResourceSlots });
      continue;
    }
    const minPct = Math.max(0, Math.min(100, Number(cfg.minPct) || 0));
    const maxPct = Math.max(minPct, Math.min(100, Number(cfg.maxPct) ?? 100));
    const minCount = Math.min(
      totalResourceSlots,
      Math.ceil((minPct / 100) * totalResourceSlots)
    );
    const rawMax = Math.floor((maxPct / 100) * totalResourceSlots);
    const maxCount = Math.min(totalResourceSlots, Math.max(minCount, rawMax));
    bounds.set(res, { minCount, maxCount });
    totalMin += minCount;
  }

  // If user configured minimums whose sum exceeds 100%, scale minCounts down proportionally
  if (totalMin > totalResourceSlots && totalMin > 0) {
    const scale = totalResourceSlots / totalMin;
    let allocated = 0;
    for (const res of pool) {
      const b = bounds.get(res)!;
      const scaledMin = Math.floor(b.minCount * scale);
      allocated += scaledMin;
      bounds.set(res, {
        minCount: scaledMin,
        maxCount: Math.max(scaledMin, b.maxCount),
      });
    }
    // Distribute any rounding remainder up to totalResourceSlots
    let rem = totalResourceSlots - allocated;
    for (const res of pool) {
      if (rem <= 0) break;
      const b = bounds.get(res)!;
      if (b.minCount < b.maxCount) {
        bounds.set(res, { minCount: b.minCount + 1, maxCount: b.maxCount });
        rem -= 1;
      }
    }
  }

  return bounds;
}

function shuffleArray<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickWeightedFromPool(
  pool: ResourceType[],
  weights?: Partial<Record<ResourceType, number>>,
  boostMap?: Map<ResourceType, number>
): ResourceType {
  if (pool.length === 1) return pool[0];
  const entries = pool.map((r) => ({
    resource: r,
    w: Math.max(0.01, (weights?.[r] ?? 1) * (boostMap?.get(r) ?? 1)),
  }));
  const total = entries.reduce((sum, e) => sum + e.w, 0);
  let roll = Math.random() * total;
  for (const entry of entries) {
    roll -= entry.w;
    if (roll <= 0) return entry.resource;
  }
  return entries[entries.length - 1].resource;
}

function isActiveRainbow(tile: Tile | undefined): boolean {
  return !!tile && tile.kind === 'special' && tile.special === 'rainbow' && !tile.frozen;
}

/**
 * Computes the exact connected cluster size that placing an active unfrozen resource
 * tile of `resource` at `targetKey` would immediately create (including Rainbow wildcards
 * and excluding inactive / detached / frozen / reinforced / obstacle / relic cells).
 */
function computeResultingClusterSize(
  board: HexBoardMap,
  targetKey: string,
  resource: ResourceType,
  boardKeySet: ReadonlySet<string>,
  inactiveSet: ReadonlySet<string>,
  detachedSet: ReadonlySet<string>
): number {
  if (inactiveSet.has(targetKey) || detachedSet.has(targetKey)) {
    return 0;
  }

  const visited = new Set<string>([targetKey]);
  const queue: string[] = [targetKey];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const nKey of getValidNeighborKeys(cur, boardKeySet)) {
      if (visited.has(nKey) || inactiveSet.has(nKey) || detachedSet.has(nKey)) continue;
      const nTile = board.get(nKey);
      if (
        !nTile ||
        hasObstacleWrapper(nTile) ||
        nTile.kind === 'obstacle' ||
        nTile.kind === 'relic'
      ) {
        continue;
      }
      if ((nTile.kind === 'resource' && nTile.resource === resource) || isActiveRainbow(nTile)) {
        visited.add(nKey);
        queue.push(nKey);
      }
    }
  }

  return visited.size;
}

function getClumpPenaltyMultiplier(resultingSize: number, colorCount: number): number {
  if (resultingSize <= 1) return 1.0;
  if (colorCount <= 4) {
    if (resultingSize === 2) return 0.3;
    if (resultingSize === 3) return 0.01;
    return 0.002;
  }
  if (colorCount === 5) {
    if (resultingSize === 2) return 0.38;
    if (resultingSize === 3) return 0.015;
    return 0.003;
  }
  if (colorCount === 6) {
    if (resultingSize === 2) return 0.55;
    if (resultingSize === 3) return 0.04;
    return 0.005;
  }
  // 7+ colors: naturally sparse, keep pairs healthy while still blocking 4+ free clusters
  if (resultingSize === 2) return 0.85;
  if (resultingSize === 3) return 0.16;
  return 0.01;
}

/**
 * Chooses a resource for `destKey` that strictly avoids forming an automatic 4+ cluster
 * whenever any safe resource is available, while also discouraging accidental 3-blobs
 * and honoring `level.weights` and `level.resourceRanges`.
 */
function pickAntiClusterResource(
  board: HexBoardMap,
  destKey: string,
  level: LevelDefinition,
  boardKeySet: ReadonlySet<string>,
  inactiveSet: ReadonlySet<string>,
  detachedSet: ReadonlySet<string>,
  counts?: Map<ResourceType, number>,
  bounds?: Map<ResourceType, SlotBound> | null,
  remainingSlots?: number
): ResourceType {
  const pool = level.allowedResources;
  const sizes = new Map<ResourceType, number>();
  for (const r of pool) {
    sizes.set(
      r,
      computeResultingClusterSize(board, destKey, r, boardKeySet, inactiveSet, detachedSet)
    );
  }

  const safePool = pool.filter((r) => (sizes.get(r) ?? 0) < MIN_CLUSTER_SIZE);

  const pickFromSubset = (
    subset: ResourceType[],
    extraBoost?: Map<ResourceType, number>
  ): ResourceType => {
    const boost = new Map<ResourceType, number>();
    for (const r of subset) {
      const penalty = getClumpPenaltyMultiplier(sizes.get(r) ?? 1, pool.length);
      boost.set(r, penalty * (extraBoost?.get(r) ?? 1));
    }
    const chosen = pickWeightedFromPool(subset, level.weights, boost);
    if (counts) {
      counts.set(chosen, (counts.get(chosen) ?? 0) + 1);
    }
    return chosen;
  };

  if (counts && bounds) {
    const deficit: ResourceType[] = [];
    const deficitBoost = new Map<ResourceType, number>();
    let totalRemainingDeficit = 0;
    for (const r of pool) {
      const cur = counts.get(r) ?? 0;
      const minC = bounds.get(r)?.minCount ?? 0;
      if (cur < minC) {
        const diff = minC - cur;
        deficit.push(r);
        deficitBoost.set(r, diff);
        totalRemainingDeficit += diff;
      }
    }

    // 1. Prioritize deficit resources that do NOT form a free 4+ cluster
    const safeDeficit = deficit.filter((r) => (sizes.get(r) ?? 0) < MIN_CLUSTER_SIZE);
    if (safeDeficit.length > 0) {
      return pickFromSubset(safeDeficit, deficitBoost);
    }

    // If remaining slots are tight, we MUST fulfill minimums even if a cluster might form
    if (
      deficit.length > 0 &&
      typeof remainingSlots === 'number' &&
      remainingSlots <= totalRemainingDeficit
    ) {
      const minSize = Math.min(...deficit.map((r) => sizes.get(r) ?? 0));
      const leastBad = deficit.filter((r) => (sizes.get(r) ?? 0) === minSize);
      return pickFromSubset(leastBad, deficitBoost);
    }

    // 2. Otherwise pick under-cap resources that do NOT form a free 4+ cluster
    const underCap = pool.filter((r) => {
      const cur = counts.get(r) ?? 0;
      const maxC = bounds.get(r)?.maxCount ?? Number.POSITIVE_INFINITY;
      return cur < maxC;
    });
    const safeUnderCap = underCap.filter((r) => (sizes.get(r) ?? 0) < MIN_CLUSTER_SIZE);
    if (safeUnderCap.length > 0) {
      return pickFromSubset(safeUnderCap);
    }

    // 3. Any allowed resource that avoids a free 4+ cluster
    if (safePool.length > 0) {
      return pickFromSubset(safePool);
    }

    // 4. Tight-corner fallback: pick resource producing the smallest connected group
    const fallbackSource =
      deficit.length > 0 ? deficit : underCap.length > 0 ? underCap : pool;
    const minSize = Math.min(...fallbackSource.map((r) => sizes.get(r) ?? 0));
    const leastBad = fallbackSource.filter((r) => (sizes.get(r) ?? 0) === minSize);
    return pickFromSubset(leastBad, deficit.length > 0 ? deficitBoost : undefined);
  }

  if (safePool.length > 0) {
    return pickFromSubset(safePool);
  }

  const minSize = Math.min(...pool.map((r) => sizes.get(r) ?? 0));
  const leastBad = pool.filter((r) => (sizes.get(r) ?? 0) === minSize);
  return pickFromSubset(leastBad);
}

export function createResourceTile(
  resource: ResourceType,
  isNew = false
): Tile {
  return {
    id: nextTileId(resource[0]),
    kind: 'resource',
    resource,
    isNew,
  };
}

export interface GravityRefillResult {
  board: HexBoardMap;
  moves: Map<string, GravityMove>;
  spawnedKeys: string[];
  maxAnimMs: number;
}

/**
 * Groups all board cells into exact vertical pixel columns (`col = q` in flat-top axial coords).
 * Every cell in a lane shares the exact same `x` coordinate, sorted top-to-bottom (`r` ascending).
 */
export function getVerticalColumns(activeCoords?: readonly AxialCoord[]): string[][] {
  const source = activeCoords ?? [];
  const cols = new Map<number, AxialCoord[]>();
  for (const c of source) {
    const colId = c.q;
    const list = cols.get(colId) ?? [];
    list.push(c);
    cols.set(colId, list);
  }
  const sortedIds = Array.from(cols.keys()).sort((a, b) => a - b);
  return sortedIds.map((id) =>
    cols
      .get(id)!
      .sort((a, b) => a.r - b.r)
      .map((c) => coordKey(c.q, c.r))
  );
}

/**
 * Applies straight-down vertical gravity inside each hexagonal lane and spawns new
 * resources strictly from `level.allowedResources` while preventing automatic free
 * clusters and honoring `level.resourceRanges`.
 */
export function applyGravityAndRefill(
  board: HexBoardMap,
  level: LevelDefinition
): GravityRefillResult {
  const nextBoard: HexBoardMap = new Map();
  const moves = new Map<string, GravityMove>();
  const spawnedKeys: string[] = [];
  let maxAnimMs = 0;

  const activeCoords = getLevelBoardCoords(level);
  const boardKeySet = new Set(activeCoords.map((c) => coordKey(c.q, c.r)));
  const inactiveSet = new Set((level.inactiveCells ?? []).map((c) => coordKey(c.q, c.r)));
  const detachedKeySet = getDetachedBoardKeys(activeCoords);
  const columns = getVerticalColumns(activeCoords);

  interface PendingSpawn {
    destKey: string;
    rowR: number;
    topCellY: number;
    spawnOrder: number;
    isTopSegment: boolean;
  }

  const pendingSpawns: PendingSpawn[] = [];

  // Pass 1: Pack all surviving tiles straight down and record every empty slot to spawn
  // Segments split on immovable obstacles, empty sky gaps (Δr > 2), and detached-island boundaries
  // so tiles NEVER teleport across void chasms between floating islands and the main board!
  for (const colKeys of columns) {
    const segments: Array<{ keys: string[]; isTopSegment: boolean; topCellY: number }> = [];
    let currentSegment: string[] = [];
    let segmentStartIdx = 0;

    const flushSegment = () => {
      if (currentSegment.length === 0) return;
      const firstKey = currentSegment[0];
      const isDetachedSeg = detachedKeySet.has(firstKey);
      const isTopOfMain =
        !isDetachedSeg &&
        (segmentStartIdx === 0 ||
          colKeys.slice(0, segmentStartIdx).every((pk) => detachedKeySet.has(pk)));
      segments.push({
        keys: currentSegment,
        isTopSegment: isTopOfMain,
        topCellY: keyToPixel(firstKey, HEX_SIZE).y,
      });
      currentSegment = [];
    };

    for (let i = 0; i < colKeys.length; i++) {
      const k = colKeys[i];
      if (currentSegment.length > 0) {
        const prevKey = currentSegment[currentSegment.length - 1];
        const rowGap = parseCoordKey(k).r - parseCoordKey(prevKey).r;
        const crossesDetachedBoundary = detachedKeySet.has(k) !== detachedKeySet.has(prevKey);
        if (rowGap > 1 || crossesDetachedBoundary) {
          flushSegment();
          segmentStartIdx = i;
        }
      }

      const t = board.get(k);
      if (t && isTileImmovable(t)) {
        nextBoard.set(k, t);
        flushSegment();
        segmentStartIdx = i + 1;
      } else {
        if (currentSegment.length === 0) segmentStartIdx = i;
        currentSegment.push(k);
      }
    }
    flushSegment();

    for (const seg of segments) {
      const surviving: Array<{ fromKey: string; tile: Tile }> = [];
      for (let i = seg.keys.length - 1; i >= 0; i--) {
        const k = seg.keys[i];
        const t = board.get(k);
        if (t) {
          surviving.push({ fromKey: k, tile: t });
        }
      }

      let writeIdx = seg.keys.length - 1;

      for (let s = 0; s < surviving.length; s++) {
        const { fromKey, tile } = surviving[s];
        const destKey = seg.keys[writeIdx];
        writeIdx -= 1;

        nextBoard.set(destKey, tile);

        if (fromKey !== destKey) {
          const fromPx = keyToPixel(fromKey, HEX_SIZE);
          const destPx = keyToPixel(destKey, HEX_SIZE);
          const dy = fromPx.y - destPx.y;
          const dx = fromPx.x - destPx.x;
          const rows = Math.max(1, Math.abs(dy) / (HEX_SIZE * Math.sqrt(3)));
          const durationMs = Math.round(Math.min(440, Math.max(230, 210 + rows * 48)));
          const delayMs = Math.min(70, s * 18);

          moves.set(destKey, {
            tileId: tile.id,
            key: destKey,
            fromKey,
            dx,
            dy,
            durationMs,
            delayMs,
            isSpawn: false,
            underObstacle: false,
          });
          if (durationMs + delayMs > maxAnimMs) {
            maxAnimMs = durationMs + delayMs;
          }
        }
      }

      let spawnOrder = 0;
      while (writeIdx >= 0) {
        const destKey = seg.keys[writeIdx];
        writeIdx -= 1;
        spawnOrder += 1;
        pendingSpawns.push({
          destKey,
          rowR: parseCoordKey(destKey).r,
          topCellY: seg.topCellY,
          spawnOrder,
          isTopSegment: seg.isTopSegment,
        });
      }
    }
  }

  // Pass 2: Spawn fresh resource tiles bottom-up (randomized within each row)
  // using anti-auto-cluster selection so refills never gift endless free combos.
  const enforceRanges = hasResourceRanges(level);
  const liveCounts = new Map<ResourceType, number>();
  let survivingResourceCount = 0;

  if (enforceRanges) {
    for (const t of nextBoard.values()) {
      if (t.kind === 'resource' && t.resource) {
        liveCounts.set(t.resource, (liveCounts.get(t.resource) ?? 0) + 1);
        survivingResourceCount += 1;
      }
    }
  }

  const totalResourceSlots = survivingResourceCount + pendingSpawns.length;
  const bounds = enforceRanges
    ? getResourceSlotBounds(level, totalResourceSlots)
    : null;

  const spawnFillOrder = shuffleArray([...pendingSpawns]).sort((a, b) => b.rowR - a.rowR);

  for (let i = 0; i < spawnFillOrder.length; i++) {
    const sp = spawnFillOrder[i];
    const remainingSlots = spawnFillOrder.length - i;
    const res = pickAntiClusterResource(
      nextBoard,
      sp.destKey,
      level,
      boardKeySet,
      inactiveSet,
      detachedKeySet,
      enforceRanges ? liveCounts : undefined,
      bounds,
      remainingSlots
    );
    const newTile = createResourceTile(res, true);
    nextBoard.set(sp.destKey, newTile);
    spawnedKeys.push(sp.destKey);

    const destPx = keyToPixel(sp.destKey, HEX_SIZE);
    const startY = sp.isTopSegment
      ? Math.min(
          sp.topCellY - HEX_SIZE * 2.2 - (sp.spawnOrder - 1) * HEX_SIZE * 1.55,
          destPx.y - HEX_SIZE * 2.4
        )
      : destPx.y - HEX_SIZE * 1.45;
    const dy = startY - destPx.y;
    const rows = Math.max(1, Math.abs(dy) / (HEX_SIZE * Math.sqrt(3)));
    const durationMs = Math.round(Math.min(500, Math.max(270, 240 + rows * 45)));
    const delayMs = Math.min(130, 35 + (sp.spawnOrder - 1) * 32);

    moves.set(sp.destKey, {
      tileId: newTile.id,
      key: sp.destKey,
      fromKey: null,
      dx: 0,
      dy,
      durationMs,
      delayMs,
      isSpawn: true,
      underObstacle: !sp.isTopSegment,
    });
    if (durationMs + delayMs > maxAnimMs) {
      maxAnimMs = durationMs + delayMs;
    }
  }

  return { board: nextBoard, moves, spawnedKeys, maxAnimMs };
}

/**
 * Refills vacated cells strictly using the level's `allowedResources` & `resourceRanges`.
 * Defaults to vertical hexagonal `'gravity'` refill; `'direct'` remains available if specified.
 */
export function refillBoard(
  board: HexBoardMap,
  vacatedKeys: string[],
  level: LevelDefinition,
  strategy: RefillStrategy = 'gravity'
): HexBoardMap {
  if (strategy === 'gravity') {
    return applyGravityAndRefill(board, level).board;
  }

  const nextBoard: HexBoardMap = new Map(board);
  const activeCoords = getLevelBoardCoords(level);
  const boardKeySet = new Set(activeCoords.map((c) => coordKey(c.q, c.r)));
  const inactiveSet = new Set((level.inactiveCells ?? []).map((c) => coordKey(c.q, c.r)));
  const detachedKeySet = getDetachedBoardKeys(activeCoords);

  const enforceRanges = hasResourceRanges(level);
  const liveCounts = new Map<ResourceType, number>();
  let survivingResourceCount = 0;
  const emptyKeys = shuffleArray(vacatedKeys.filter((k) => !nextBoard.has(k)));

  if (enforceRanges) {
    for (const t of nextBoard.values()) {
      if (t.kind === 'resource' && t.resource) {
        liveCounts.set(t.resource, (liveCounts.get(t.resource) ?? 0) + 1);
        survivingResourceCount += 1;
      }
    }
  }

  const bounds = enforceRanges
    ? getResourceSlotBounds(level, survivingResourceCount + emptyKeys.length)
    : null;

  for (let i = 0; i < emptyKeys.length; i++) {
    const key = emptyKeys[i];
    const res = pickAntiClusterResource(
      nextBoard,
      key,
      level,
      boardKeySet,
      inactiveSet,
      detachedKeySet,
      enforceRanges ? liveCounts : undefined,
      bounds,
      emptyKeys.length - i
    );
    nextBoard.set(key, createResourceTile(res, true));
  }
  return nextBoard;
}

function buildClusterFreeCandidateBoard(
  activeKeys: string[],
  level: LevelDefinition,
  boardKeySet: ReadonlySet<string>,
  inactiveSet: ReadonlySet<string>,
  detachedKeySet: ReadonlySet<string>
): HexBoardMap {
  const board: HexBoardMap = new Map();
  const nonResourceKeys = new Set<string>();
  const fixedStoneKeys = new Set<string>();
  const frozenKeys = new Set<string>();
  const vineKeys = new Set<string>();
  const webKeys = new Set<string>();
  const smokeKeys = new Set<string>();
  const cursedMap = new Map<string, number>();

  // 1. Place fixed obstacles (Wall, Mirror, Magma), starter specials, and relics first
  for (const w of level.walls ?? []) {
    const k = coordKey(w.q, w.r);
    if (boardKeySet.has(k)) {
      nonResourceKeys.add(k);
      board.set(k, {
        id: nextTileId('wall'),
        kind: 'obstacle',
        obstacle: 'wall',
        isNew: false,
      });
    }
  }

  for (const m of level.mirrorCells ?? []) {
    const k = coordKey(m.q, m.r);
    if (boardKeySet.has(k)) {
      nonResourceKeys.add(k);
      board.set(k, {
        id: nextTileId('mirror'),
        kind: 'obstacle',
        obstacle: 'mirror',
        isNew: false,
      });
    }
  }

  for (const mg of level.magmaCells ?? []) {
    const k = coordKey(mg.q, mg.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k)) {
      nonResourceKeys.add(k);
      board.set(k, {
        id: nextTileId('magma'),
        kind: 'obstacle',
        obstacle: 'magma',
        magmaHp: 2,
        isNew: false,
      });
    }
  }

  for (const rc of level.reinforcedCells ?? []) {
    const k = coordKey(rc.q, rc.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k)) {
      fixedStoneKeys.add(k);
      board.set(k, {
        id: nextTileId('rstone'),
        kind: 'resource',
        resource: 'stone',
        reinforced: true,
        isNew: false,
      });
    }
  }

  for (const s of level.starterSpecials ?? []) {
    const k = coordKey(s.q, s.r);
    if (boardKeySet.has(k)) {
      nonResourceKeys.add(k);
      fixedStoneKeys.delete(k);
      board.set(k, {
        id: nextTileId(s.special[0]),
        kind: 'special',
        special: s.special,
        targetResource: s.targetResource,
        isNew: false,
      });
    }
  }

  for (const rc of level.relicSpawns ?? []) {
    const k = coordKey(rc.q, rc.r);
    if (boardKeySet.has(k)) {
      nonResourceKeys.add(k);
      fixedStoneKeys.delete(k);
      board.set(k, {
        id: nextTileId('relic'),
        kind: 'relic',
        isNew: false,
      });
    }
  }

  for (const f of level.frozenCells ?? []) {
    const k = coordKey(f.q, f.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)) {
      frozenKeys.add(k);
    }
  }
  for (const v of level.vineCells ?? []) {
    const k = coordKey(v.q, v.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)) {
      vineKeys.add(k);
    }
  }
  for (const wb of level.webCells ?? []) {
    const k = coordKey(wb.q, wb.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)) {
      webKeys.add(k);
    }
  }
  for (const sm of level.smokeCells ?? []) {
    const k = coordKey(sm.q, sm.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)) {
      smokeKeys.add(k);
    }
  }
  for (const cu of level.cursedCells ?? []) {
    const k = coordKey(cu.q, cu.r);
    if (boardKeySet.has(k) && !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)) {
      cursedMap.set(k, Math.max(2, Math.round(cu.turns ?? 6)));
    }
  }

  const openResourceKeys = activeKeys.filter(
    (k) => !nonResourceKeys.has(k) && !fixedStoneKeys.has(k)
  );
  const enforceRanges = hasResourceRanges(level);
  const totalResourceSlots = openResourceKeys.length + fixedStoneKeys.size;
  const bounds = enforceRanges
    ? getResourceSlotBounds(level, totalResourceSlots)
    : null;
  const liveCounts = new Map<ResourceType, number>();
  if (fixedStoneKeys.size > 0) {
    liveCounts.set('stone', fixedStoneKeys.size);
  }

  const isWrappedKey = (k: string) =>
    frozenKeys.has(k) || vineKeys.has(k) || webKeys.has(k) || smokeKeys.has(k) || cursedMap.has(k);

  // 2. Fill wrapped cells first (they cannot form starter clusters anyway) then active open cells
  const wrappedList = shuffleArray(openResourceKeys.filter(isWrappedKey));
  const unwrappedOpenKeys = shuffleArray(openResourceKeys.filter((k) => !isWrappedKey(k)));
  const fillOrder = [...wrappedList, ...unwrappedOpenKeys];

  for (let i = 0; i < fillOrder.length; i++) {
    const k = fillOrder[i];
    const remainingSlots = fillOrder.length - i;
    const res = pickAntiClusterResource(
      board,
      k,
      level,
      boardKeySet,
      inactiveSet,
      detachedKeySet,
      enforceRanges ? liveCounts : undefined,
      bounds,
      remainingSlots
    );
    const tile: Tile = createResourceTile(res, false);
    if (frozenKeys.has(k)) tile.frozen = true;
    if (vineKeys.has(k)) tile.vined = true;
    if (webKeys.has(k)) tile.webbed = true;
    if (smokeKeys.has(k)) tile.smoked = true;
    if (cursedMap.has(k)) tile.cursedTurns = cursedMap.get(k);
    board.set(k, tile);
  }

  // Re-apply frozen flag to any reinforced stone cell that was also marked frozen
  for (const f of level.frozenCells ?? []) {
    const k = coordKey(f.q, f.r);
    const existing = board.get(k);
    if (existing && existing.kind === 'resource' && !existing.frozen) {
      board.set(k, { ...existing, frozen: true, isNew: false });
    }
  }

  return board;
}

/**
 * Checks whether at least one unblocked rotation pivot on the board can form a valid 4+
 * cluster in 1 or 2 steps, ensuring players always have an actionable first move.
 */
function hasOneMoveClusterOpportunity(
  board: HexBoardMap,
  activeKeys: string[],
  boardKeySet: ReadonlySet<string>,
  inactiveSet: ReadonlySet<string>,
  detachedSet: ReadonlySet<string>
): boolean {
  const pivots = shuffleArray(
    activeKeys.filter((k) => isValidRotationCenter(k, boardKeySet))
  );

  for (const pivotKey of pivots) {
    for (const step of [1, -1, 2, -2]) {
      const rot = rotateBySteps(board, pivotKey, step, boardKeySet);
      if (!rot) break;
      if (detectClusters(rot.board, inactiveSet, detachedSet).length > 0) {
        return true;
      }
    }
  }
  return false;
}

export function generateInitialBoard(level: LevelDefinition): HexBoardMap {
  const inactiveSet = new Set(
    (level.inactiveCells ?? []).map((c) => `${c.q},${c.r}`)
  );
  const activeCoords = getLevelBoardCoords(level);
  const detachedKeySet = getDetachedBoardKeys(activeCoords);
  const activeKeys = activeCoords.map((c) => coordKey(c.q, c.r));
  const boardKeySet = new Set(activeKeys);

  let bestBoard: HexBoardMap | null = null;
  let bestClusterCount = Number.POSITIVE_INFINITY;
  let bestMaxSize = Number.POSITIVE_INFINITY;

  // Prefer a board with ZERO free starter clusters AND at least 1 valid rotation match
  for (let attempt = 0; attempt < 40; attempt++) {
    const board = buildClusterFreeCandidateBoard(
      activeKeys,
      level,
      boardKeySet,
      inactiveSet,
      detachedKeySet
    );
    const clusters = detectClusters(board, inactiveSet, detachedKeySet);
    const maxSize = clusters.reduce((m, c) => Math.max(m, c.size), 0);

    if (
      clusters.length < bestClusterCount ||
      (clusters.length === bestClusterCount && maxSize < bestMaxSize)
    ) {
      bestBoard = board;
      bestClusterCount = clusters.length;
      bestMaxSize = maxSize;
    }

    if (clusters.length === 0) {
      if (
        hasOneMoveClusterOpportunity(
          board,
          activeKeys,
          boardKeySet,
          inactiveSet,
          detachedKeySet
        )
      ) {
        return board;
      }
    }
  }

  return (
    bestBoard ??
    buildClusterFreeCandidateBoard(
      activeKeys,
      level,
      boardKeySet,
      inactiveSet,
      detachedKeySet
    )
  );
}

