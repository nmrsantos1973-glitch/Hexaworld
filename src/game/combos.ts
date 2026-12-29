import { BOARD_KEYS, hexDistance, parseCoordKey } from './hexGrid';
import {
  COMBO_META,
  HexBoardMap,
  ResourceType,
  SpecialComboEvent,
  SpecialComboType,
  SpecialType,
} from './types';

function pairType(a: SpecialType, b: SpecialType): SpecialComboType | null {
  const pair = [a, b].sort().join('+');
  switch (pair) {
    case 'bomb+bomb':
      return 'bomb_bomb';
    case 'bomb+rainbow':
      return 'bomb_rainbow';
    case 'magnet+rainbow':
      return 'magnet_rainbow';
    case 'bomb+magnet':
      return 'magnet_bomb';
    default:
      return null;
  }
}

/** Finds the most abundant active unfrozen ordinary resource on the board. */
export function findMostAbundantResource(
  board: HexBoardMap,
  fallback: ResourceType = 'wood',
  inactiveCellSet?: ReadonlySet<string>
): ResourceType {
  const counts = new Map<ResourceType, number>();
  for (const [key, tile] of board.entries()) {
    if (inactiveCellSet?.has(key)) continue;
    const blocked =
      tile.frozen || tile.vined || tile.webbed || tile.smoked || (tile.cursedTurns ?? 0) > 0;
    if (tile.kind === 'resource' && !blocked && tile.resource) {
      counts.set(tile.resource, (counts.get(tile.resource) ?? 0) + 1);
    }
  }
  let best: ResourceType = fallback;
  let bestCount = -1;
  for (const [res, count] of counts.entries()) {
    if (count > bestCount) {
      bestCount = count;
      best = res;
    }
  }
  return best;
}

/** Returns all board cell keys within axial hex distance `radius` (excluding `originKey`). */
export function getKeysWithinRadius(originKey: string, radius: number): string[] {
  const origin = parseCoordKey(originKey);
  return BOARD_KEYS.filter((k) => {
    if (k === originKey) return false;
    return hexDistance(origin, parseCoordKey(k)) <= radius;
  });
}

/**
 * Resolves a single pair of adjacent special pieces into a deterministic SpecialComboEvent.
 * Prevents infinite chaining by marking both pieces consumed. Relics are always protected.
 * Specials sitting on inactive cells cannot combo.
 */
export function buildSpecialComboEvent(
  board: HexBoardMap,
  keyA: string,
  keyB: string,
  inactiveCellSet?: ReadonlySet<string>
): SpecialComboEvent | null {
  if (inactiveCellSet?.has(keyA) || inactiveCellSet?.has(keyB)) return null;
  const tileA = board.get(keyA);
  const tileB = board.get(keyB);
  if (!tileA?.special || !tileB?.special) return null;

  const comboType = pairType(tileA.special, tileB.special);
  if (!comboType) return null;

  const meta = COMBO_META[comboType];
  const originKey =
    tileA.special === 'bomb'
      ? keyA
      : tileB.special === 'bomb'
        ? keyB
        : keyA;

  if (comboType === 'bomb_bomb') {
    const affectedKeys = getKeysWithinRadius(originKey, 2).filter((k) => {
      const t = board.get(k);
      return t && t.kind !== 'relic';
    });
    return {
      type: comboType,
      keys: [keyA, keyB],
      originKey,
      affectedKeys,
      bonusCoins: meta.bonusCoins,
      label: meta.label,
    };
  }

  if (comboType === 'bomb_rainbow') {
    const bombTile = tileA.special === 'bomb' ? tileA : tileB;
    const targetResource =
      bombTile.targetResource ?? findMostAbundantResource(board, 'wood', inactiveCellSet);
    const areaKeys = getKeysWithinRadius(originKey, 2);
    const affectedKeys = areaKeys.filter((k) => {
      const t = board.get(k);
      if (!t || t.kind === 'relic') return false;
      if (t.kind === 'obstacle') return true;
      if (t.frozen || t.vined || t.webbed || t.smoked || (t.cursedTurns ?? 0) > 0) return true;
      return t.kind === 'resource' && !inactiveCellSet?.has(k) && t.resource === targetResource;
    });
    return {
      type: comboType,
      keys: [keyA, keyB],
      originKey,
      affectedKeys,
      targetResource,
      bonusCoins: meta.bonusCoins,
      label: meta.label,
    };
  }

  if (comboType === 'magnet_rainbow') {
    const magTile = tileA.special === 'magnet' ? tileA : tileB;
    const targetResource = findMostAbundantResource(
      board,
      magTile.targetResource ?? 'wood',
      inactiveCellSet
    );
    const affectedKeys: string[] = [];
    for (const [k, t] of board.entries()) {
      if (inactiveCellSet?.has(k)) continue;
      const blocked =
        t.frozen || t.vined || t.webbed || t.smoked || (t.cursedTurns ?? 0) > 0;
      if (t.kind === 'resource' && !blocked && t.resource === targetResource) {
        affectedKeys.push(k);
      }
    }
    return {
      type: comboType,
      keys: [keyA, keyB],
      originKey: magTile === tileA ? keyA : keyB,
      affectedKeys,
      targetResource,
      bonusCoins: meta.bonusCoins,
      label: meta.label,
    };
  }

  // magnet_bomb: pulls all active tiles of magnet's targetResource AND detonates bomb's 6 neighbors
  const magTile = tileA.special === 'magnet' ? tileA : tileB;
  const targetResource =
    magTile.targetResource ?? findMostAbundantResource(board, 'wood', inactiveCellSet);
  const set = new Set<string>(
    getKeysWithinRadius(originKey, 1).filter((k) => board.get(k)?.kind !== 'relic')
  );
  for (const [k, t] of board.entries()) {
    if (inactiveCellSet?.has(k)) continue;
    const blocked =
      t.frozen || t.vined || t.webbed || t.smoked || (t.cursedTurns ?? 0) > 0;
    if (t.kind === 'resource' && !blocked && t.resource === targetResource) {
      set.add(k);
    }
  }
  return {
    type: comboType,
    keys: [keyA, keyB],
    originKey,
    affectedKeys: Array.from(set),
    targetResource,
    bonusCoins: meta.bonusCoins,
    label: meta.label,
  };
}
