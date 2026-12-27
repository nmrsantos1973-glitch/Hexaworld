import {
  chooseSpecialSpawnCell,
  detectClusters,
  getActiveSpecialKeys,
  getBombTargets,
  getMagnetTargets,
} from './clusters';
import { buildSpecialComboEvent } from './combos';
import { getValidNeighborKeys } from './hexGrid';
import { computeMeterUpdate, INITIAL_METERS } from './meters';
import {
  BASE_COIN_VALUE,
  CollectionPlan,
  getMultiplier,
  getNextMultiplierInfo,
  HexBoardMap,
  LevelObjective,
  MeterState,
  nextTileId,
  ResourceType,
  SpecialComboEvent,
  Tile,
} from './types';

const WALL_BONUS_COINS = 25;
const THAW_BONUS_COINS = 15;
const CRACK_BONUS_COINS = 15;
const MULTI_OBJECTIVE_BONUS_COINS = 75;

export interface PlanCollectionOptions {
  selectedPivot?: string | null;
  meters?: MeterState;
  objectives?: LevelObjective[];
  currentCollected?: Record<ResourceType, number>;
  inactiveCellSet?: ReadonlySet<string>;
}

/**
 * Pure deterministic planner for COLLECT.
 * GUARANTEES:
 * - Zero double counting via Sets.
 * - Zero infinite special activation loops via consumed/visited Sets.
 * - Newly created special pieces NEVER trigger in the same collection step.
 * - Special bonuses are NEVER multiplied twice.
 * - Live reward preview uses this exact function so preview === final reward ALWAYS!
 */
export function planCollection(
  board: HexBoardMap,
  selectedPivotOrOpts: string | null | PlanCollectionOptions = null
): CollectionPlan {
  const opts: PlanCollectionOptions =
    selectedPivotOrOpts && typeof selectedPivotOrOpts === 'object'
      ? selectedPivotOrOpts
      : { selectedPivot: selectedPivotOrOpts };

  const selectedPivot = opts.selectedPivot ?? null;
  const currentMeters = opts.meters ?? INITIAL_METERS;
  const objectives = opts.objectives ?? [];
  const currentCollected: Record<ResourceType, number> = opts.currentCollected ?? {
    wood: 0,
    stone: 0,
    crystal: 0,
    energy: 0,
    gold: 0,
    berry: 0,
    ember: 0,
  };
  const inactiveCellSet = opts.inactiveCellSet;

  const clusters = detectClusters(board, inactiveCellSet);
  const collectedKeySet = new Set<string>();
  const activatedSpecialSet = new Set<string>();
  const destroyedWallKeySet = new Set<string>();
  const unlockedIceKeySet = new Set<string>();
  const crackedStoneKeySet = new Set<string>();
  const specialRemovedKeySet = new Set<string>();

  const activatedBombs: string[] = [];
  const activatedRainbows: string[] = [];
  const activatedMagnets: CollectionPlan['activatedMagnets'] = [];
  const combos: SpecialComboEvent[] = [];
  const bombBlasts: CollectionPlan['bombBlasts'] = [];
  const rainbowBeams: CollectionPlan['rainbowBeams'] = [];

  // 1. Collect all eligible 4+ connected clusters (ordinary unfrozen/unreinforced + Rainbow)
  for (const cluster of clusters) {
    for (const key of cluster.cellKeys) {
      collectedKeySet.add(key);

      // Ordinary cluster collection thaws adjacent Ice and cracks Reinforced Stone
      for (const nKey of getValidNeighborKeys(key)) {
        const nTile = board.get(nKey);
        if (!nTile) continue;
        if (nTile.frozen) {
          unlockedIceKeySet.add(nKey);
        } else if (nTile.reinforced) {
          crackedStoneKeySet.add(nKey);
        }
      }
    }

    if (cluster.includesRainbow) {
      for (const key of cluster.cellKeys) {
        const t = board.get(key);
        if (t?.kind === 'special' && t.special === 'rainbow') {
          if (!activatedRainbows.includes(key)) {
            activatedRainbows.push(key);
          }
          const targets = cluster.cellKeys.filter((k) => k !== key);
          rainbowBeams.push({ originKey: key, targetKeys: targets, resource: cluster.resource });

          // Rainbow Gem effect shatters adjacent Walls, breaks Reinforced Stone, thaws Ice
          for (const nKey of getValidNeighborKeys(key)) {
            const nTile = board.get(nKey);
            if (!nTile) continue;
            if (nTile.kind === 'obstacle' && nTile.obstacle === 'wall') {
              destroyedWallKeySet.add(nKey);
            } else if (nTile.frozen) {
              unlockedIceKeySet.add(nKey);
            } else if (nTile.reinforced) {
              specialRemovedKeySet.add(nKey);
              collectedKeySet.add(nKey);
            }
          }
        }
      }
    }
  }

  // 2. Deliberate activation of existing ACTIVE Bombs & Magnets (and Special-Piece Combinations!)
  // NOTE: Combos consume BOTH specials cleanly in one single pass — no infinite loops!
  const candidateSpecials = getActiveSpecialKeys(board, inactiveCellSet);
  const specialsToActivate: string[] = [];

  for (const spKey of candidateSpecials) {
    const spTile = board.get(spKey);
    if (!spTile) continue;

    const isSelected = selectedPivot === spKey;
    const adjToCollectedCluster = getValidNeighborKeys(spKey).some((nk) =>
      collectedKeySet.has(nk)
    );

    if (isSelected || adjToCollectedCluster) {
      specialsToActivate.push(spKey);
    }
  }

  for (const spKey of [...specialsToActivate]) {
    if (activatedSpecialSet.has(spKey)) continue;
    const spTile = board.get(spKey);
    if (!spTile || spTile.kind !== 'special' || inactiveCellSet?.has(spKey)) continue;

    // Check if an unconsumed adjacent ACTIVE special forms a deliberate combo!
    const partnerKey = getValidNeighborKeys(spKey).find((nk) => {
      if (activatedSpecialSet.has(nk) || inactiveCellSet?.has(nk)) return false;
      const nt = board.get(nk);
      if (!nt || nt.kind !== 'special') return false;
      return true;
    });

    if (partnerKey) {
      const combo = buildSpecialComboEvent(board, spKey, partnerKey, inactiveCellSet);
      if (combo) {
        combos.push(combo);
        activatedSpecialSet.add(spKey);
        activatedSpecialSet.add(partnerKey);
        collectedKeySet.add(spKey);
        collectedKeySet.add(partnerKey);

        if (combo.type === 'bomb_bomb' || combo.type === 'bomb_rainbow' || combo.type === 'magnet_bomb') {
          activatedBombs.push(combo.originKey);
          bombBlasts.push({
            originKey: combo.originKey,
            hitKeys: combo.affectedKeys,
            expanded: combo.type === 'bomb_bomb' || combo.type === 'bomb_rainbow',
          });
        }
        if (combo.type === 'magnet_rainbow' || combo.type === 'magnet_bomb') {
          activatedMagnets.push({
            key: combo.originKey,
            targetResource: combo.targetResource ?? 'wood',
            pulledKeys: combo.affectedKeys,
          });
        }
        if (combo.type === 'bomb_rainbow' || combo.type === 'magnet_rainbow') {
          const rbKey = board.get(spKey)?.special === 'rainbow' ? spKey : partnerKey;
          if (!activatedRainbows.includes(rbKey)) activatedRainbows.push(rbKey);
          rainbowBeams.push({
            originKey: rbKey,
            targetKeys: combo.affectedKeys,
            resource: combo.targetResource ?? 'crystal',
          });
        }

        for (const ak of combo.affectedKeys) {
          const at = board.get(ak);
          if (!at || at.kind === 'relic') continue;
          if (at.kind === 'obstacle' && at.obstacle === 'wall') {
            destroyedWallKeySet.add(ak);
          } else if (at.frozen) {
            unlockedIceKeySet.add(ak);
          } else {
            if (at.reinforced) specialRemovedKeySet.add(ak);
            collectedKeySet.add(ak);
          }
        }
        continue;
      }
    }

    // Standard single special activation (Bomb removes ALL 6 non-relic neighbors; Magnet pulls ALL matching!)
    activatedSpecialSet.add(spKey);
    collectedKeySet.add(spKey);

    if (spTile.special === 'bomb') {
      activatedBombs.push(spKey);
      const targets = getBombTargets(board, spKey, inactiveCellSet);
      const allNeighbors = getValidNeighborKeys(spKey).filter(
        (nk) => board.get(nk)?.kind !== 'relic'
      );
      bombBlasts.push({ originKey: spKey, hitKeys: allNeighbors, expanded: false });

      for (const nk of targets.matchingKeys) {
        const nt = board.get(nk);
        if (!nt || nt.kind === 'relic') continue;
        if (nt.reinforced) specialRemovedKeySet.add(nk);
        collectedKeySet.add(nk);
      }
      for (const wk of targets.wallKeys) {
        destroyedWallKeySet.add(wk);
      }
      for (const ik of targets.iceKeys) {
        unlockedIceKeySet.add(ik);
      }
    } else if (spTile.special === 'magnet') {
      const targets = getMagnetTargets(board, spKey, inactiveCellSet);
      const pulledKeys: string[] = [];

      for (const mk of targets.matchingKeys) {
        const mt = board.get(mk);
        if (!mt || mt.kind === 'relic') continue;
        if (mt.reinforced) specialRemovedKeySet.add(mk);
        pulledKeys.push(mk);
        collectedKeySet.add(mk);
      }
      for (const ik of targets.iceKeys) {
        unlockedIceKeySet.add(ik);
      }

      activatedMagnets.push({
        key: spKey,
        targetResource: targets.targetResource,
        pulledKeys,
      });
    }
  }

  // 3. Determine newly created special pieces from qualifying clusters (size >= 6)
  // Newly spawned specials NEVER activate in this same turn!
  const qualifying = clusters
    .filter((c) => c.specialReward !== null)
    .sort((a, b) => b.size - a.size);

  const reservedSpawnKeys = new Set<string>();
  const newSpawns: CollectionPlan['newSpawns'] = [];

  for (const cluster of qualifying) {
    const spawnKey = chooseSpecialSpawnCell(cluster, board, reservedSpawnKeys, inactiveCellSet);
    if (!spawnKey || !cluster.specialReward) continue;

    reservedSpawnKeys.add(spawnKey);
    newSpawns.push({
      key: spawnKey,
      special: cluster.specialReward,
      targetResource:
        cluster.specialReward === 'magnet' || cluster.specialReward === 'bomb'
          ? cluster.resource
          : undefined,
      sourceClusterId: cluster.id,
    });
  }

  // Ensure Relics are NEVER collected/destroyed by clusters, bombs, magnets, or combos
  for (const ck of Array.from(collectedKeySet)) {
    if (board.get(ck)?.kind === 'relic') {
      collectedKeySet.delete(ck);
    }
  }

  // Ensure thawed Ice tiles stay on board as playable resources
  for (const ik of unlockedIceKeySet) {
    collectedKeySet.delete(ik);
  }

  // Any reinforced stone destroyed outright by a special is NOT merely cracked
  for (const srk of specialRemovedKeySet) {
    crackedStoneKeySet.delete(srk);
  }

  // Ensure merely cracked reinforced stones stay on board (downgraded to ordinary stone)
  for (const ck of crackedStoneKeySet) {
    collectedKeySet.delete(ck);
  }

  // Include smashed Walls in collected set for count & direct refill
  for (const wk of destroyedWallKeySet) {
    collectedKeySet.add(wk);
  }

  // 4. Count collected ordinary resources (for objectives & meters)
  const collectedKeys = Array.from(collectedKeySet);
  const collectedResources: Record<ResourceType, number> = {
    wood: 0,
    stone: 0,
    crystal: 0,
    energy: 0,
    gold: 0,
    berry: 0,
    ember: 0,
  };

  for (const key of collectedKeys) {
    const tile = board.get(key);
    if (tile?.kind === 'resource' && !tile.frozen && tile.resource) {
      collectedResources[tile.resource] += 1;
    }
  }

  // 5. Update Crystal Bonus Meter & Energy Meter deterministically
  const meterUpdate = computeMeterUpdate(
    currentMeters,
    collectedResources.crystal,
    collectedResources.energy
  );

  // 6. Compute multi-objective completion bonus
  let objectivesCompletedNow = 0;
  for (const obj of objectives) {
    const before = currentCollected[obj.resource] ?? 0;
    const after = before + (collectedResources[obj.resource] ?? 0);
    if (before < obj.target && after >= obj.target) {
      objectivesCompletedNow += 1;
    }
  }
  const multiObjectiveBonusCoins =
    objectivesCompletedNow >= 2 ? MULTI_OBJECTIVE_BONUS_COINS : 0;

  // 7. Exact reward calculation (special bonuses NEVER multiplied twice!)
  const destroyedWallKeys = Array.from(destroyedWallKeySet);
  const unlockedIceKeys = Array.from(unlockedIceKeySet);
  const crackedStoneKeys = Array.from(crackedStoneKeySet);

  const totalCollectedCount = collectedKeys.length;
  const baseValue = totalCollectedCount * BASE_COIN_VALUE;
  const multiplier = getMultiplier(totalCollectedCount);
  const { nextMultiplier, nextThreshold } = getNextMultiplierInfo(totalCollectedCount);
  const multipliedBaseCoins = Math.round(baseValue * multiplier);

  const clusterBonusCoins = clusters.reduce((sum, c) => sum + c.bonusCoins, 0);
  const crystalBonusCoins = meterUpdate.crystalBonusCoins;
  const specialComboBonusCoins = combos.reduce((sum, c) => sum + c.bonusCoins, 0);
  const wallBonusCoins = destroyedWallKeys.length * WALL_BONUS_COINS;
  const thawBonusCoins = unlockedIceKeys.length * THAW_BONUS_COINS;
  const crackBonusCoins = crackedStoneKeys.length * CRACK_BONUS_COINS;

  const totalSpecialBonus =
    clusterBonusCoins +
    crystalBonusCoins +
    specialComboBonusCoins +
    wallBonusCoins +
    thawBonusCoins +
    crackBonusCoins +
    multiObjectiveBonusCoins;

  const totalCoins = multipliedBaseCoins + totalSpecialBonus;

  const potentialNextReward =
    nextMultiplier && nextThreshold
      ? Math.round(nextThreshold * BASE_COIN_VALUE * nextMultiplier) + totalSpecialBonus
      : null;

  return {
    clusters,
    collectedKeys,
    collectedResources,
    activatedBombs,
    activatedRainbows,
    activatedMagnets,
    combos,
    bombBlasts,
    rainbowBeams,
    newSpawns,
    destroyedWallKeys,
    unlockedIceKeys,
    crackedStoneKeys,
    nextMeters: meterUpdate.nextMeters,
    crystalMeterTriggered: meterUpdate.crystalTriggeredCount > 0,
    energyChargeGained: meterUpdate.energyChargesGained,
    rewards: {
      resourcesCount: totalCollectedCount,
      baseValue,
      multiplier,
      nextMultiplier,
      nextMultiplierThreshold: nextThreshold,
      potentialNextReward,
      multipliedBaseCoins,
      clusterBonusCoins,
      crystalBonusCoins,
      specialComboBonusCoins,
      wallBonusCoins,
      thawBonusCoins,
      crackBonusCoins,
      multiObjectiveBonusCoins,
      totalSpecialBonus,
      totalCoins,
      objectivesCompletedNow,
    },
    totalCollectedCount,
    multiplier,
    baseCoins: multipliedBaseCoins,
    clusterBonusCoins,
    wallBonusCoins,
    thawBonusCoins,
    totalCoins,
  };
}

/**
 * Applies removals, Ice unlocks, Reinforced Stone cracks, and Special spawns.
 */
export function applyCollectionPlan(board: HexBoardMap, plan: CollectionPlan): {
  boardAfterClear: HexBoardMap;
  vacatedKeys: string[];
} {
  const nextBoard: HexBoardMap = new Map(board);
  const spawnMap = new Map<string, Tile>();

  for (const spawn of plan.newSpawns) {
    spawnMap.set(spawn.key, {
      id: nextTileId(spawn.special[0]),
      kind: 'special',
      special: spawn.special,
      targetResource: spawn.targetResource,
      isNew: true,
    });
  }

  const vacatedKeys: string[] = [];

  for (const key of plan.collectedKeys) {
    const spawned = spawnMap.get(key);
    if (spawned) {
      nextBoard.set(key, spawned);
    } else {
      nextBoard.delete(key);
      vacatedKeys.push(key);
    }
  }

  for (const iceKey of plan.unlockedIceKeys) {
    const existing = nextBoard.get(iceKey);
    if (existing && existing.kind === 'resource') {
      nextBoard.set(iceKey, { ...existing, frozen: false, justThawed: true });
    }
  }

  for (const stoneKey of plan.crackedStoneKeys) {
    const existing = nextBoard.get(stoneKey);
    if (existing && existing.kind === 'resource') {
      nextBoard.set(stoneKey, { ...existing, reinforced: false, justCracked: true });
    }
  }

  return { boardAfterClear: nextBoard, vacatedKeys };
}
