import {
  buildClusterContourPaths,
  getValidNeighborKeys,
  isValidRotationCenter,
  keyToPixel,
} from './hexGrid';
import {
  BASE_COIN_VALUE,
  ClusterInfo,
  getClusterBonusCoins,
  getClusterSpecialReward,
  getMultiplier,
  HEX_SIZE,
  HexBoardMap,
  MIN_CLUSTER_SIZE,
  RESOURCES,
  ResourceType,
  Tile,
} from './types';

function isRainbow(tile: Tile | undefined): boolean {
  return !!tile && tile.kind === 'special' && tile.special === 'rainbow';
}

function matchesResourceOrWildcard(
  tile: Tile | undefined,
  resource: ResourceType,
  key?: string,
  inactiveCellSet?: ReadonlySet<string>
): boolean {
  if (!tile) return false;
  if (key && inactiveCellSet?.has(key)) return false;
  // Frozen tiles, Wall obstacles, Reinforced Stone, and Relics cannot join clusters
  if (tile.frozen || tile.reinforced || tile.kind === 'obstacle' || tile.kind === 'relic') {
    return false;
  }
  if (tile.kind === 'resource' && tile.resource === resource) return true;
  if (isRainbow(tile)) return true;
  return false;
}

/**
 * Computes the visual centroid of a cluster, snapping to the cell closest to average.
 */
function computeClusterBadgeAnchor(cellKeys: string[]): { x: number; y: number } {
  const pixels = cellKeys.map((k) => keyToPixel(k, HEX_SIZE));
  const avgX = pixels.reduce((sum, p) => sum + p.x, 0) / pixels.length;
  const avgY = pixels.reduce((sum, p) => sum + p.y, 0) / pixels.length;

  let best = pixels[0];
  let bestDist = Infinity;
  for (const p of pixels) {
    const d = (p.x - avgX) ** 2 + (p.y - avgY) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

/**
 * Detects all connected resource clusters of size >= MIN_CLUSTER_SIZE (4) using flood-fill.
 *
 * Rainbow Gem wildcard rule:
 * - Each resource type runs its own flood-fill over ordinary unfrozen/unreinforced
 *   tiles of that resource PLUS Rainbow Gems.
 * - Ordinary tiles of different resources NEVER merge together through a Rainbow Gem.
 * - A Rainbow Gem can participate in multiple adjacent resource clusters simultaneously;
 *   collection deduplication ensures it is only removed and counted once.
 */
export function detectClusters(
  board: HexBoardMap,
  inactiveCellSet?: ReadonlySet<string>
): ClusterInfo[] {
  const clusters: ClusterInfo[] = [];

  for (const resource of RESOURCES) {
    const visited = new Set<string>();

    for (const [startKey, startTile] of board.entries()) {
      if (visited.has(startKey)) continue;
      if (!matchesResourceOrWildcard(startTile, resource, startKey, inactiveCellSet)) continue;

      const queue: string[] = [startKey];
      const component: string[] = [];
      let ordinaryCount = 0;
      let includesRainbow = false;
      visited.add(startKey);

      while (queue.length > 0) {
        const currentKey = queue.shift()!;
        const currentTile = board.get(currentKey);
        component.push(currentKey);

        if (currentTile?.kind === 'resource' && currentTile.resource === resource) {
          ordinaryCount += 1;
        } else if (isRainbow(currentTile)) {
          includesRainbow = true;
        }

        for (const nKey of getValidNeighborKeys(currentKey)) {
          if (visited.has(nKey)) continue;
          const nTile = board.get(nKey);
          if (matchesResourceOrWildcard(nTile, resource, nKey, inactiveCellSet)) {
            visited.add(nKey);
            queue.push(nKey);
          }
        }
      }

      if (ordinaryCount === 0) continue;

      if (component.length >= MIN_CLUSTER_SIZE) {
        const size = component.length;
        const sortedKeys = [...component].sort();
        const bonusCoins = getClusterBonusCoins(size, resource);
        const estMult = getMultiplier(size);
        clusters.push({
          id: `${resource}:${sortedKeys.join('|')}`,
          resource,
          cellKeys: sortedKeys,
          size,
          centroid: computeClusterBadgeAnchor(sortedKeys),
          contourPaths: buildClusterContourPaths(sortedKeys, HEX_SIZE, 4.5),
          specialReward: getClusterSpecialReward(size),
          bonusCoins,
          includesRainbow,
          estimatedCoins: Math.round(size * BASE_COIN_VALUE * estMult) + bonusCoins,
        });
      }
    }
  }

  // Handle pure clusters of 4+ active Rainbow Gems
  const visitedRainbow = new Set<string>();
  for (const [startKey, startTile] of board.entries()) {
    if (visitedRainbow.has(startKey) || inactiveCellSet?.has(startKey) || !isRainbow(startTile)) {
      continue;
    }
    const queue = [startKey];
    const comp: string[] = [];
    visitedRainbow.add(startKey);
    while (queue.length > 0) {
      const k = queue.shift()!;
      comp.push(k);
      for (const nk of getValidNeighborKeys(k)) {
        if (!visitedRainbow.has(nk) && !inactiveCellSet?.has(nk) && isRainbow(board.get(nk))) {
          visitedRainbow.add(nk);
          queue.push(nk);
        }
      }
    }
    if (comp.length >= MIN_CLUSTER_SIZE) {
      const size = comp.length;
      const sortedKeys = [...comp].sort();
      const bonusCoins = getClusterBonusCoins(size, 'crystal');
      clusters.push({
        id: `rainbow:${sortedKeys.join('|')}`,
        resource: 'crystal',
        cellKeys: sortedKeys,
        size,
        centroid: computeClusterBadgeAnchor(sortedKeys),
        contourPaths: buildClusterContourPaths(sortedKeys, HEX_SIZE, 4.5),
        specialReward: getClusterSpecialReward(size),
        bonusCoins,
        includesRainbow: true,
        estimatedCoins: Math.round(size * BASE_COIN_VALUE * getMultiplier(size)) + bonusCoins,
      });
    }
  }

  clusters.sort((a, b) => a.size - b.size);
  return clusters;
}

export function getActiveSpecialKeys(
  board: HexBoardMap,
  inactiveCellSet?: ReadonlySet<string>
): string[] {
  const keys: string[] = [];
  for (const [key, tile] of board.entries()) {
    if (inactiveCellSet?.has(key)) continue;
    if (tile.kind === 'special' && (tile.special === 'bomb' || tile.special === 'magnet')) {
      keys.push(key);
    }
  }
  return keys;
}

/**
 * Returns live target previews for a Bomb special piece.
 * A Bomb removes ALL 6 adjacent non-Relic neighbors (breaks Reinforced Stone, thaws Ice,
 * and combos with adjacent active Specials). An inactive Bomb has no targets.
 */
export function getBombTargets(
  board: HexBoardMap,
  bombKey: string,
  inactiveCellSet?: ReadonlySet<string>
): {
  targetResource: ResourceType | undefined;
  matchingKeys: string[];
  wallKeys: string[];
  iceKeys: string[];
  comboSpecialKeys: string[];
  silenced?: boolean;
} {
  if (inactiveCellSet?.has(bombKey)) {
    return {
      targetResource: board.get(bombKey)?.targetResource,
      matchingKeys: [],
      wallKeys: [],
      iceKeys: [],
      comboSpecialKeys: [],
      silenced: true,
    };
  }
  const tile = board.get(bombKey);
  const targetResource = tile?.targetResource;
  const matchingKeys: string[] = [];
  const wallKeys: string[] = [];
  const iceKeys: string[] = [];
  const comboSpecialKeys: string[] = [];

  for (const nKey of getValidNeighborKeys(bombKey)) {
    const nTile = board.get(nKey);
    if (!nTile || nTile.kind === 'relic') continue;

    if (nTile.kind === 'obstacle' && nTile.obstacle === 'wall') {
      wallKeys.push(nKey);
    } else if (nTile.frozen) {
      iceKeys.push(nKey);
    } else if (nTile.kind === 'special' && !inactiveCellSet?.has(nKey)) {
      comboSpecialKeys.push(nKey);
    } else {
      matchingKeys.push(nKey);
    }
  }

  return { targetResource, matchingKeys, wallKeys, iceKeys, comboSpecialKeys };
}

/**
 * Returns live target previews for a Magnet special piece:
 * - matchingKeys: ALL active ordinary unfrozen tiles of its targetResource across the board
 * - iceKeys: adjacent frozen tiles unlocked around the Magnet
 * - comboSpecialKeys: adjacent active special pieces (Bomb/Rainbow) ready for a combo!
 */
export function getMagnetTargets(
  board: HexBoardMap,
  magnetKey: string,
  inactiveCellSet?: ReadonlySet<string>
): {
  targetResource: ResourceType;
  matchingKeys: string[];
  iceKeys: string[];
  comboSpecialKeys: string[];
  silenced?: boolean;
} {
  const tile = board.get(magnetKey);
  const targetResource: ResourceType = tile?.targetResource ?? 'wood';
  if (inactiveCellSet?.has(magnetKey)) {
    return { targetResource, matchingKeys: [], iceKeys: [], comboSpecialKeys: [], silenced: true };
  }
  const matchingKeys: string[] = [];
  const iceKeys: string[] = [];
  const comboSpecialKeys: string[] = [];

  for (const [cellKey, cellTile] of board.entries()) {
    if (inactiveCellSet?.has(cellKey)) continue;
    if (
      cellTile.kind === 'resource' &&
      !cellTile.frozen &&
      cellTile.resource === targetResource
    ) {
      matchingKeys.push(cellKey);
    }
  }

  for (const nKey of getValidNeighborKeys(magnetKey)) {
    const nTile = board.get(nKey);
    if (!nTile) continue;
    if (nTile.frozen) {
      iceKeys.push(nKey);
    } else if (
      !inactiveCellSet?.has(nKey) &&
      nTile.kind === 'special' &&
      (nTile.special === 'bomb' || nTile.special === 'rainbow')
    ) {
      comboSpecialKeys.push(nKey);
    }
  }

  return { targetResource, matchingKeys, iceKeys, comboSpecialKeys };
}

/**
 * Picks the most strategically central ordinary cell inside a qualifying cluster,
 * preferring valid pivot cells (radius <= 3) that are NOT inactive floor cells.
 */
export function chooseSpecialSpawnCell(
  cluster: ClusterInfo,
  board: HexBoardMap,
  reservedKeys: Set<string>,
  inactiveCellSet?: ReadonlySet<string>
): string | null {
  const candidates = cluster.cellKeys.filter((k) => {
    if (reservedKeys.has(k)) return false;
    const t = board.get(k);
    return !!t && t.kind === 'resource' && !t.frozen && !t.reinforced;
  });

  if (candidates.length === 0) {
    const fallback = cluster.cellKeys.filter((k) => !reservedKeys.has(k));
    if (fallback.length === 0) return null;
    return fallback[0];
  }

  const centroid = cluster.centroid;
  candidates.sort((a, b) => {
    const aInactive = inactiveCellSet?.has(a) ? 1 : 0;
    const bInactive = inactiveCellSet?.has(b) ? 1 : 0;
    if (aInactive !== bInactive) return aInactive - bInactive;

    const aPivot = isValidRotationCenter(a) ? 0 : 1;
    const bPivot = isValidRotationCenter(b) ? 0 : 1;
    if (aPivot !== bPivot) return aPivot - bPivot;

    const pa = keyToPixel(a, HEX_SIZE);
    const pb = keyToPixel(b, HEX_SIZE);
    const da = (pa.x - centroid.x) ** 2 + (pa.y - centroid.y) ** 2;
    const db = (pb.x - centroid.x) ** 2 + (pb.y - centroid.y) ** 2;
    return da - db;
  });

  return candidates[0];
}
