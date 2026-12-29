import { getValidNeighborKeys } from './hexGrid';
import { HexBoardMap, LevelDefinition, SpecialObstacleKind, Tile } from './types';

/** Returns true when a resource tile has any active obstacle wrapper blocking ordinary clusters. */
export function hasObstacleWrapper(tile: Tile | undefined): boolean {
  if (!tile) return false;
  return Boolean(
    tile.frozen ||
      tile.reinforced ||
      tile.vined ||
      tile.webbed ||
      tile.smoked ||
      (tile.cursedTurns ?? 0) > 0
  );
}

/**
 * Returns the single featured special obstacle kind on a level (enforcing max 1 per level).
 */
export function getActiveSpecialObstacle(level: LevelDefinition): SpecialObstacleKind | null {
  if (level.vineCells && level.vineCells.length > 0) return 'vine';
  if (level.webCells && level.webCells.length > 0) return 'web';
  if (level.smokeCells && level.smokeCells.length > 0) return 'smoke';
  if (level.cursedCells && level.cursedCells.length > 0) return 'cursed';
  if (level.mirrorCells && level.mirrorCells.length > 0) return 'mirror';
  if (level.magmaCells && level.magmaCells.length > 0) return 'magma';
  return null;
}

/**
 * Returns a copy of `level` with all special obstacle arrays cleared EXCEPT `keep` (if provided).
 * Guarantees the "1 new obstacle type per level" rule cleanly.
 */
export function enforceSingleSpecialObstacle(
  level: LevelDefinition,
  keep: SpecialObstacleKind | null
): LevelDefinition {
  return {
    ...level,
    vineCells: keep === 'vine' ? level.vineCells ?? [] : [],
    webCells: keep === 'web' ? level.webCells ?? [] : [],
    smokeCells: keep === 'smoke' ? level.smokeCells ?? [] : [],
    cursedCells: keep === 'cursed' ? level.cursedCells ?? [] : [],
    mirrorCells: keep === 'mirror' ? level.mirrorCells ?? [] : [],
    magmaCells: keep === 'magma' ? level.magmaCells ?? [] : [],
  };
}

export interface PostRotationObstacleTickResult {
  board: HexBoardMap;
  nextSmokeIdleRotations: number;
  smokeSpreadKey: string | null;
  cursedBurstKeys: string[];
  frozenByBurstKeys: string[];
  movesStolen: number;
}

/**
 * Resolves turn-based obstacle dynamics right after a ring rotation completes:
 * 1. Cursed Poison Vials tick down by 1; any reaching 0 bursts (-1 move & freezes up to 2 adjacent clean tiles).
 * 2. Unstable Smoke Bubbles track idle rotations; after 2 rotations without clearing smoke,
 *    1 random smoke bubble spreads to an adjacent clean resource tile.
 */
export function tickPostRotationObstacles(
  board: HexBoardMap,
  boardKeySet: ReadonlySet<string>,
  inactiveSet: ReadonlySet<string>,
  detachedSet: ReadonlySet<string>,
  smokeIdleRotations: number
): PostRotationObstacleTickResult {
  const nextBoard: HexBoardMap = new Map(board);
  const cursedBurstKeys: string[] = [];
  const frozenByBurstKeys: string[] = [];
  let movesStolen = 0;

  // 1. Tick Cursed Poison Vials
  for (const [key, tile] of board.entries()) {
    if (tile.kind === 'resource' && (tile.cursedTurns ?? 0) > 0) {
      const nextTurns = (tile.cursedTurns ?? 1) - 1;
      if (nextTurns <= 0) {
        cursedBurstKeys.push(key);
        movesStolen += 1;
        nextBoard.set(key, {
          ...tile,
          cursedTurns: undefined,
          justCracked: true,
        });
      } else {
        nextBoard.set(key, {
          ...tile,
          cursedTurns: nextTurns,
        });
      }
    }
  }

  // Apply burst freeze shockwaves for any exploded cursed vials
  for (const burstKey of cursedBurstKeys) {
    const cleanNeighbors = getValidNeighborKeys(burstKey, boardKeySet).filter((nk) => {
      if (inactiveSet.has(nk) || detachedSet.has(nk)) return false;
      const nt = nextBoard.get(nk);
      return Boolean(nt && nt.kind === 'resource' && !hasObstacleWrapper(nt));
    });
    // Freeze up to 2 clean adjacent resource tiles
    for (let i = cleanNeighbors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cleanNeighbors[i], cleanNeighbors[j]] = [cleanNeighbors[j], cleanNeighbors[i]];
    }
    for (const targetKey of cleanNeighbors.slice(0, 2)) {
      const targetTile = nextBoard.get(targetKey);
      if (targetTile) {
        nextBoard.set(targetKey, { ...targetTile, frozen: true, justCracked: true });
        frozenByBurstKeys.push(targetKey);
      }
    }
  }

  // 2. Unstable Smoke Bubble spread (after 2 consecutive rotations without clearing any smoke)
  const smokeKeys: string[] = [];
  for (const [key, tile] of nextBoard.entries()) {
    if (tile.smoked) smokeKeys.push(key);
  }

  let nextSmokeIdleRotations = smokeIdleRotations;
  let smokeSpreadKey: string | null = null;

  if (smokeKeys.length > 0) {
    nextSmokeIdleRotations = smokeIdleRotations + 1;
    if (nextSmokeIdleRotations >= 2) {
      nextSmokeIdleRotations = 0;
      const spreadCandidates: string[] = [];
      const seen = new Set<string>();
      for (const sk of smokeKeys) {
        for (const nk of getValidNeighborKeys(sk, boardKeySet)) {
          if (seen.has(nk) || inactiveSet.has(nk) || detachedSet.has(nk)) continue;
          const nt = nextBoard.get(nk);
          if (nt && nt.kind === 'resource' && !hasObstacleWrapper(nt)) {
            seen.add(nk);
            spreadCandidates.push(nk);
          }
        }
      }
      if (spreadCandidates.length > 0) {
        smokeSpreadKey =
          spreadCandidates[Math.floor(Math.random() * spreadCandidates.length)];
        const target = nextBoard.get(smokeSpreadKey)!;
        nextBoard.set(smokeSpreadKey, {
          ...target,
          smoked: true,
          justCracked: true,
        });
      }
    }
  } else {
    nextSmokeIdleRotations = 0;
  }

  return {
    board: nextBoard,
    nextSmokeIdleRotations,
    smokeSpreadKey,
    cursedBurstKeys,
    frozenByBurstKeys,
    movesStolen,
  };
}
