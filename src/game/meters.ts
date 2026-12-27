import {
  CRYSTAL_METER_BONUS_COINS,
  CRYSTAL_METER_THRESHOLD,
  ENERGY_METER_THRESHOLD,
  MAX_DOUBLE_ROTATE_CHARGES,
  MeterState,
} from './types';

export const INITIAL_METERS: MeterState = {
  crystal: 0,
  energy: 0,
  doubleRotateCharges: 0,
};

export interface MeterUpdateResult {
  nextMeters: MeterState;
  crystalBonusCoins: number;
  crystalTriggeredCount: number;
  energyChargesGained: number;
}

/**
 * Computes updated Crystal Bonus Meter and Energy Meter after collecting resources.
 * Pure & deterministic so live preview matches final committed reward exactly.
 */
export function computeMeterUpdate(
  current: MeterState,
  crystalsCollected: number,
  energyCollected: number
): MeterUpdateResult {
  let nextCrystal = current.crystal + Math.max(0, crystalsCollected);
  let crystalTriggeredCount = 0;

  while (nextCrystal >= CRYSTAL_METER_THRESHOLD) {
    nextCrystal -= CRYSTAL_METER_THRESHOLD;
    crystalTriggeredCount += 1;
  }

  let nextEnergy = current.energy + Math.max(0, energyCollected);
  let nextCharges = current.doubleRotateCharges;
  let energyChargesGained = 0;

  while (nextEnergy >= ENERGY_METER_THRESHOLD) {
    nextEnergy -= ENERGY_METER_THRESHOLD;
    if (nextCharges < MAX_DOUBLE_ROTATE_CHARGES) {
      nextCharges += 1;
      energyChargesGained += 1;
    }
  }

  return {
    nextMeters: {
      crystal: nextCrystal,
      energy: nextEnergy,
      doubleRotateCharges: nextCharges,
    },
    crystalBonusCoins: crystalTriggeredCount * CRYSTAL_METER_BONUS_COINS,
    crystalTriggeredCount,
    energyChargesGained,
  };
}

export function consumeDoubleRotateCharge(current: MeterState): MeterState {
  return {
    ...current,
    doubleRotateCharges: Math.max(0, current.doubleRotateCharges - 1),
  };
}
