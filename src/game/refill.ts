import { detectClusters } from './clusters';
import { coordKey, getLevelBoardCoords, keyToPixel } from './hexGrid';
import { isTileImmovable } from './rotation';
import {
  AxialCoord,
  GravityMove,
  HEX_SIZE,
  HexBoardMap,
  LevelDefinition,
  nextTileId,
  RefillStrategy,
  ResourceType,
  Tile,
} from './types';

function pickWeightedResource(level: LevelDefinition): ResourceType {
  const pool = level.allowedResources;
  const weights = level.weights;
  if (!weights) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const entries = pool.map((r) => ({ resource: r, w: weights[r] ?? 1 }));
  const total = entries.reduce((sum, e) => sum + e.w, 0);
  let roll = Math.random() * total;
  for (const entry of entries) {
    roll -= entry.w;
    if (roll <= 0) return entry.resource;
  }
  return entries[entries.length - 1].resource;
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
 * Groups all board cells into exact vertical pixel columns (`col = 2*q + r` in pointy-top axial coords).
 * Every cell in a lane shares the exact same `x` coordinate, sorted top-to-bottom (`r` ascending).
 */
export function getVerticalColumns(activeCoords?: readonly AxialCoord[]): string[][] {
  const source = activeCoords ?? [];
  const cols = new Map<number, AxialCoord[]>();
  for (const c of source) {
    const colId = 2 * c.q + c.r;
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
 * resources strictly from `level.allowedResources`.
 *
 * - Walls (`obstacle === 'wall'`) and Frozen (`frozen === true`) tiles stay anchored in place.
 * - Existing movable tiles fall straight down to fill gaps below them within each lane segment.
 * - New tiles drop in from above the top hex bezel (or gently beneath an obstacle if trapped under one).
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
  const columns = getVerticalColumns(activeCoords);

  for (const colKeys of columns) {
    const topCellPx = keyToPixel(colKeys[0], HEX_SIZE);

    // Split column into contiguous segments separated by immovable obstacles (walls / frozen tiles)
    const segments: Array<{ keys: string[]; isTopSegment: boolean }> = [];
    let currentSegment: string[] = [];
    let segmentStartIdx = 0;

    for (let i = 0; i < colKeys.length; i++) {
      const k = colKeys[i];
      const t = board.get(k);
      if (t && isTileImmovable(t)) {
        nextBoard.set(k, t);
        if (currentSegment.length > 0) {
          segments.push({ keys: currentSegment, isTopSegment: segmentStartIdx === 0 });
          currentSegment = [];
        }
        segmentStartIdx = i + 1;
      } else {
        if (currentSegment.length === 0) segmentStartIdx = i;
        currentSegment.push(k);
      }
    }
    if (currentSegment.length > 0) {
      segments.push({ keys: currentSegment, isTopSegment: segmentStartIdx === 0 });
    }

    // Resolve gravity inside each open segment bottom-to-top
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

      // 1. Pack surviving movable tiles straight down to the bottom of the segment
      for (let s = 0; s < surviving.length; s++) {
        const { fromKey, tile } = surviving[s];
        const destKey = seg.keys[writeIdx];
        writeIdx -= 1;

        nextBoard.set(destKey, tile);

        if (fromKey !== destKey) {
          const fromPx = keyToPixel(fromKey, HEX_SIZE);
          const destPx = keyToPixel(destKey, HEX_SIZE);
          const dy = fromPx.y - destPx.y; // negative (starts above destination)
          const dx = fromPx.x - destPx.x; // 0 in vertical column
          const rows = Math.max(1, Math.abs(dy) / (HEX_SIZE * 1.5));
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

      // 2. Spawn fresh resource tiles for remaining empty slots at top of this segment
      let spawnOrder = 0;
      while (writeIdx >= 0) {
        const destKey = seg.keys[writeIdx];
        writeIdx -= 1;
        spawnOrder += 1;

        const newTile = createResourceTile(pickWeightedResource(level), true);
        nextBoard.set(destKey, newTile);
        spawnedKeys.push(destKey);

        const destPx = keyToPixel(destKey, HEX_SIZE);
        // Top-open segments drop smoothly from above the hex bezel; obstacle-blocked pockets emerge right below the obstacle
        const startY = seg.isTopSegment
          ? Math.min(topCellPx.y - HEX_SIZE * 2.2 - (spawnOrder - 1) * HEX_SIZE * 1.55, destPx.y - HEX_SIZE * 2.4)
          : destPx.y - HEX_SIZE * 1.45;
        const dy = startY - destPx.y;
        const rows = Math.max(1, Math.abs(dy) / (HEX_SIZE * 1.5));
        const durationMs = Math.round(Math.min(500, Math.max(270, 240 + rows * 45)));
        const delayMs = Math.min(130, 35 + (spawnOrder - 1) * 32);

        moves.set(destKey, {
          tileId: newTile.id,
          key: destKey,
          fromKey: null,
          dx: 0,
          dy,
          durationMs,
          delayMs,
          isSpawn: true,
          underObstacle: !seg.isTopSegment,
        });
        if (durationMs + delayMs > maxAnimMs) {
          maxAnimMs = durationMs + delayMs;
        }
      }
    }
  }

  return { board: nextBoard, moves, spawnedKeys, maxAnimMs };
}

/**
 * Refills vacated cells strictly using the level's `allowedResources`.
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
  for (const key of vacatedKeys) {
    if (!nextBoard.has(key)) {
      const res = pickWeightedResource(level);
      nextBoard.set(key, createResourceTile(res, true));
    }
  }
  return nextBoard;
}

function applyLevelLayout(board: HexBoardMap, level: LevelDefinition): void {
  if (level.walls) {
    for (const w of level.walls) {
      const k = `${w.q},${w.r}`;
      if (board.has(k)) {
        board.set(k, {
          id: nextTileId('wall'),
          kind: 'obstacle',
          obstacle: 'wall',
          isNew: false,
        });
      }
    }
  }

  if (level.reinforcedCells) {
    for (const rc of level.reinforcedCells) {
      const k = `${rc.q},${rc.r}`;
      if (board.has(k)) {
        board.set(k, {
          id: nextTileId('rstone'),
          kind: 'resource',
          resource: 'stone',
          reinforced: true,
          isNew: false,
        });
      }
    }
  }

  if (level.frozenCells) {
    for (const f of level.frozenCells) {
      const k = `${f.q},${f.r}`;
      const existing = board.get(k);
      if (existing && existing.kind === 'resource') {
        board.set(k, { ...existing, frozen: true, isNew: false });
      }
    }
  }

  if (level.starterSpecials) {
    for (const s of level.starterSpecials) {
      const k = `${s.q},${s.r}`;
      if (board.has(k)) {
        board.set(k, {
          id: nextTileId(s.special[0]),
          kind: 'special',
          special: s.special,
          targetResource: s.targetResource,
          isNew: false,
        });
      }
    }
  }

  if (level.relicSpawns) {
    for (const rc of level.relicSpawns) {
      const k = `${rc.q},${rc.r}`;
      if (board.has(k)) {
        board.set(k, {
          id: nextTileId('relic'),
          kind: 'relic',
          isNew: false,
        });
      }
    }
  }
}

export function generateInitialBoard(level: LevelDefinition): HexBoardMap {
  // Levels with only 2 resources naturally form huge blobs quickly — keep a clean cap
  const maxStarterSize = level.allowedResources.length <= 2 ? 9 : 6;
  const maxClusters = level.allowedResources.length <= 2 ? 5 : 4;
  const inactiveSet = new Set(
    (level.inactiveCells ?? []).map((c) => `${c.q},${c.r}`)
  );
  const activeKeys = getLevelBoardCoords(level).map((c) => coordKey(c.q, c.r));

  for (let attempt = 0; attempt < 90; attempt++) {
    const board: HexBoardMap = new Map();
    for (const key of activeKeys) {
      board.set(key, createResourceTile(pickWeightedResource(level), false));
    }
    applyLevelLayout(board, level);

    const clusters = detectClusters(board, inactiveSet);
    const hasTooBig = clusters.some((c) => c.size >= maxStarterSize);

    if (!hasTooBig && clusters.length <= maxClusters && (clusters.length >= 1 || level.mode === 'sanctuary')) {
      return board;
    }
  }

  // Guaranteed valid fallback
  const fallback: HexBoardMap = new Map();
  for (const key of activeKeys) {
    fallback.set(key, createResourceTile(pickWeightedResource(level), false));
  }
  applyLevelLayout(fallback, level);
  return fallback;
}
