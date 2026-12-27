import { HexBoardMap } from './types';

export const RELIC_DELIVERY_BONUS_COINS = 250;

export interface SanctuaryDeliveryResult {
  boardAfterDelivery: HexBoardMap;
  deliveredKeys: string[];
  deliveredCount: number;
}

/**
 * Pure check for any Relic pieces currently resting on a Sanctuary floor cell.
 * Delivered relics are removed so gravity cascades cleanly to fill their cells.
 */
export function checkSanctuaryDeliveries(
  board: HexBoardMap,
  sanctuarySet: ReadonlySet<string>
): SanctuaryDeliveryResult {
  if (sanctuarySet.size === 0) {
    return { boardAfterDelivery: board, deliveredKeys: [], deliveredCount: 0 };
  }

  const deliveredKeys: string[] = [];
  for (const sKey of sanctuarySet) {
    const tile = board.get(sKey);
    if (tile && tile.kind === 'relic') {
      deliveredKeys.push(sKey);
    }
  }

  if (deliveredKeys.length === 0) {
    return { boardAfterDelivery: board, deliveredKeys: [], deliveredCount: 0 };
  }

  const nextBoard: HexBoardMap = new Map(board);
  for (const dk of deliveredKeys) {
    nextBoard.delete(dk);
  }

  return {
    boardAfterDelivery: nextBoard,
    deliveredKeys,
    deliveredCount: deliveredKeys.length,
  };
}
