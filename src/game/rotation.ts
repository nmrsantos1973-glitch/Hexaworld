import { BOARD_KEY_SET, getNeighborKeys, isValidRotationCenter } from './hexGrid';
import { HexBoardMap, RotationDirection } from './types';

export interface RotationResult {
  board: HexBoardMap;
  centerKey: string;
  direction: RotationDirection;
  steps: number;
  /** The 6 ring keys in exact clockwise screen order before rotation. */
  ringKeys: string[];
  moved: Array<{ fromKey: string; toKey: string }>;
}

/** Frozen tiles now rotate & fall freely; only wall obstacles remain anchored. */
export function isTileImmovable(tile: { kind: string; frozen?: boolean } | undefined): boolean {
  if (!tile) return false;
  return tile.kind === 'obstacle';
}

/** Returns true if any of the 6 ring tiles around `centerKey` is an immovable obstacle. */
export function isRingBlocked(
  board: HexBoardMap,
  centerKey: string,
  boardKeySet?: ReadonlySet<string>
): boolean {
  const activeSet = boardKeySet ?? BOARD_KEY_SET;
  if (!isValidRotationCenter(centerKey, activeSet)) return true;
  const ringKeys = getNeighborKeys(centerKey);
  return ringKeys.some((k) => !board.has(k) || isTileImmovable(board.get(k)));
}

/**
 * Rotates the 6 neighbors surrounding `centerKey` by `signedSteps * 60°`
 * (positive = CW, negative = CCW). Preserves the stationary center cell
 * (including Bombs and Magnets used as pivots!) and underlying axial topology.
 */
export function rotateBySteps(
  board: HexBoardMap,
  centerKey: string,
  signedSteps: number,
  boardKeySet?: ReadonlySet<string>
): RotationResult | null {
  const activeSet = boardKeySet ?? BOARD_KEY_SET;
  if (!activeSet.has(centerKey) || !isValidRotationCenter(centerKey, activeSet)) {
    return null;
  }

  const ringKeys = getNeighborKeys(centerKey);
  if (ringKeys.some((k) => !board.has(k) || isTileImmovable(board.get(k)))) {
    return null;
  }

  const normalized = ((signedSteps % 6) + 6) % 6;
  const nextBoard: HexBoardMap = new Map(board);
  const moved: Array<{ fromKey: string; toKey: string }> = [];

  for (let i = 0; i < 6; i++) {
    const fromKey = ringKeys[i];
    const toKey = ringKeys[(i + normalized) % 6];
    const tile = board.get(fromKey)!;
    nextBoard.set(toKey, { ...tile, isNew: false, justThawed: false, justCracked: false });
    moved.push({ fromKey, toKey });
  }

  return {
    board: nextBoard,
    centerKey,
    direction: signedSteps >= 0 ? 'cw' : 'ccw',
    steps: signedSteps,
    ringKeys,
    moved,
  };
}

/**
 * Rotates the 6 neighbors surrounding `centerKey` by 60 degrees CW or CCW.
 * Preserves the stationary center cell and the underlying axial topology.
 */
export function rotateAroundCell(
  board: HexBoardMap,
  centerKey: string,
  direction: RotationDirection
): RotationResult | null {
  return rotateBySteps(board, centerKey, direction === 'cw' ? 1 : -1);
}
