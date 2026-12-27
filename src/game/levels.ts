import {
  DEFAULT_SANCTUARY_MIN_COINS,
  LIFE_REGEN_MS,
  LevelDefinition,
  MAX_LIVES,
  MIN_ALLOWED_RESOURCES,
  RESOURCES,
  ResourceType,
  SavedProgress,
  StoryChapterId,
} from './types';

export const LEVELS: LevelDefinition[] = [
  // CHAPTER 1: FLORESTA DOS SUSSURROS
  {
    level: 1,
    title: 'Tutorial · Primeiro Elixir',
    tierLabel: 'Tutorial',
    mode: 'collect',
    boardShape: 'hexagon',
    storyChapter: 'forest',
    storyLine: 'Aprende a rodar anéis e recolher folhas verdes e cogumelos vermelhos com a Fada Pipoca!',
    moves: 18,
    allowedResources: ['wood', 'stone', 'crystal', 'energy'],
    objectives: [
      { resource: 'wood', target: 20 },
      { resource: 'stone', target: 16 },
    ],
    weights: { wood: 1.3, stone: 1.15, crystal: 0.9, energy: 0.9 },
  },
  {
    level: 2,
    title: 'Stone Ridge',
    tierLabel: 'Diamond',
    mode: 'collect',
    boardShape: 'diamond',
    storyChapter: 'forest',
    storyLine: 'Carve a clear trail up the tall lozenge terrace.',
    moves: 20,
    allowedResources: ['wood', 'stone', 'crystal', 'energy'],
    objectives: [
      { resource: 'wood', target: 24 },
      { resource: 'stone', target: 20 },
    ],
    weights: { wood: 1.25, stone: 1.15, crystal: 0.9, energy: 0.9 },
  },
  {
    level: 3,
    title: 'Frost Meadow',
    tierLabel: 'Frost',
    mode: 'collect',
    boardShape: 'hexagon',
    storyChapter: 'forest',
    storyLine: 'Rotate frosted timber next to warm clusters to thaw the ice.',
    moves: 20,
    allowedResources: ['wood', 'stone', 'crystal', 'berry'],
    objectives: [
      { resource: 'wood', target: 24 },
      { resource: 'stone', target: 20 },
      { resource: 'berry', target: 16 },
    ],
    weights: { wood: 1.15, stone: 1.05, crystal: 0.95, berry: 1.1 },
    frozenCells: [{ q: 1, r: 0 }, { q: -1, r: 0 }, { q: 0, r: 1 }],
  },

  // CHAPTER 2: SUNLIT SANCTUARY
  {
    level: 4,
    title: 'First Pilgrimage',
    tierLabel: 'Sanctuary',
    mode: 'sanctuary',
    boardShape: 'diamond',
    storyChapter: 'sanctuary',
    storyLine: 'Escort Fada Pipoca down into the glowing jade sanctuary.',
    moves: 20,
    allowedResources: ['wood', 'stone', 'crystal', 'berry'],
    objectives: [],
    weights: { wood: 1.1, stone: 1.0, crystal: 1.0, berry: 1.0 },
    relicSpawns: [{ q: 1, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
    minCoins: 450,
  },

  // CHAPTER 3: CRYSTAL HOLLOW
  {
    level: 5,
    title: 'Crystal Hollow',
    tierLabel: 'Temple',
    mode: 'collect',
    boardShape: 'temple',
    storyChapter: 'crystal',
    storyLine: 'Collect glowing shards inside the twin-winged prism hall.',
    moves: 22,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [
      { resource: 'wood', target: 22 },
      { resource: 'crystal', target: 18 },
      { resource: 'berry', target: 18 },
    ],
    weights: { wood: 1.15, stone: 0.95, crystal: 1.1, energy: 0.9, berry: 1.1 },
    frozenCells: [{ q: 2, r: -1 }, { q: -2, r: 1 }],
  },
  {
    level: 6,
    title: 'Silent Seals',
    tierLabel: 'Null Cells',
    mode: 'collect',
    boardShape: 'hexagon',
    storyChapter: 'crystal',
    storyLine: 'Rotate tiles off violet Null Cells to break their silence.',
    moves: 22,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [
      { resource: 'stone', target: 20 },
      { resource: 'crystal', target: 20 },
      { resource: 'berry', target: 18 },
    ],
    weights: { wood: 0.95, stone: 1.05, crystal: 1.1, energy: 0.95, berry: 1.1 },
    inactiveCells: [{ q: 0, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 1 }],
    starterSpecials: [{ q: 1, r: 0, special: 'bomb' }],
  },

  // CHAPTER 2 (continued): TWIN SHRINES
  {
    level: 7,
    title: 'Twin Shrines',
    tierLabel: 'Sanctuary',
    mode: 'sanctuary',
    boardShape: 'temple',
    storyChapter: 'sanctuary',
    storyLine: 'Guide both Fairy medallions past frozen seals to the sky shrines.',
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'ember'],
    objectives: [],
    weights: { wood: 1.0, stone: 1.0, crystal: 1.0, energy: 1.0, ember: 1.05 },
    inactiveCells: [{ q: 0, r: 0 }, { q: -1, r: 1 }],
    frozenCells: [{ q: 1, r: -1 }, { q: -2, r: 2 }],
    relicSpawns: [{ q: 0, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    minCoins: 750,
  },

  // CHAPTER 4: STORM FOUNDRY
  {
    level: 8,
    title: 'Spark Foundry',
    tierLabel: 'Ring',
    mode: 'collect',
    boardShape: 'ring',
    storyChapter: 'foundry',
    storyLine: 'Spin the hollow Citadel Ring to charge the copper coils.',
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'ember'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'energy', target: 18 },
      { resource: 'ember', target: 18 },
    ],
    weights: { wood: 0.9, stone: 0.9, crystal: 1.05, energy: 1.05, ember: 1.15 },
    inactiveCells: [{ q: 2, r: -2 }, { q: -2, r: 2 }],
    starterSpecials: [{ q: 0, r: 3, special: 'bomb' }],
  },
  {
    level: 9,
    title: 'Prism Relay',
    tierLabel: 'Hourglass',
    mode: 'collect',
    boardShape: 'hourglass',
    storyChapter: 'foundry',
    storyLine: 'Link Bomb and Rainbow across the narrow valley bridge.',
    moves: 24,
    allowedResources: ['stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'crystal', target: 22 },
      { resource: 'energy', target: 20 },
      { resource: 'ember', target: 20 },
    ],
    weights: { stone: 0.95, crystal: 1.05, energy: 1.05, berry: 0.95, ember: 1.1 },
    frozenCells: [{ q: 1, r: -1 }, { q: -1, r: 1 }],
    inactiveCells: [{ q: 0, r: -1 }, { q: 0, r: 2 }],
    starterSpecials: [
      { q: 0, r: 0, special: 'bomb' },
      { q: 1, r: 0, special: 'rainbow' },
    ],
  },

  // CHAPTER 5: GILDED CITADEL
  {
    level: 10,
    title: 'Sacred Harvest',
    tierLabel: 'Hybrid',
    mode: 'hybrid',
    boardShape: 'diamond',
    storyChapter: 'citadel',
    storyLine: 'Gather sunset gold while guiding two Fairy medallions home.',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry'],
    objectives: [
      { resource: 'crystal', target: 14 },
      { resource: 'gold', target: 14 },
    ],
    weights: { wood: 0.9, stone: 0.9, crystal: 1.1, energy: 0.95, gold: 1.2, berry: 1.0 },
    relicSpawns: [{ q: -1, r: -2 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 2,
    inactiveCells: [{ q: 1, r: 0 }, { q: -1, r: 1 }],
    starterSpecials: [{ q: 0, r: 0, special: 'magnet', targetResource: 'gold' }],
  },
  {
    level: 11,
    title: 'Gilded Citadel',
    tierLabel: 'Gold & Seals',
    mode: 'collect',
    boardShape: 'hexagon',
    storyChapter: 'citadel',
    storyLine: 'Crack reinforced alpine stone to unlock the royal treasury.',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'berry', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.9, stone: 0.9, crystal: 1.05, energy: 0.95, gold: 1.15, berry: 1.1 },
    reinforcedCells: [{ q: 2, r: -1 }, { q: -2, r: 1 }],
    inactiveCells: [{ q: 0, r: 2 }, { q: 0, r: -2 }, { q: 1, r: -1 }],
    starterSpecials: [{ q: 0, r: 0, special: 'magnet', targetResource: 'gold' }],
  },
  {
    level: 12,
    title: 'Magnetic Vault',
    tierLabel: 'Ring',
    mode: 'collect',
    boardShape: 'ring',
    storyChapter: 'foundry',
    storyLine: 'Pair Magnet and Bomb along the outer foundry ring.',
    moves: 28,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'ember'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'energy', target: 20 },
      { resource: 'ember', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.85, stone: 0.85, crystal: 1.05, energy: 1.05, gold: 1.1, ember: 1.1 },
    reinforcedCells: [{ q: 3, r: 0 }, { q: -3, r: 0 }],
    frozenCells: [{ q: 0, r: -3 }, { q: 2, r: 1 }],
    inactiveCells: [{ q: -2, r: 0 }, { q: 2, r: -2 }],
    starterSpecials: [
      { q: 0, r: 3, special: 'magnet', targetResource: 'crystal' },
      { q: 1, r: 2, special: 'bomb' },
    ],
  },
  {
    level: 13,
    title: 'Frozen Temple',
    tierLabel: 'Sanctuary',
    mode: 'sanctuary',
    boardShape: 'temple',
    storyChapter: 'citadel',
    storyLine: 'Thaw the snow-swept courtyard to clear the path.',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'ember'],
    objectives: [],
    weights: { wood: 1.0, stone: 1.0, crystal: 1.0, energy: 1.0, gold: 1.0, ember: 1.0 },
    relicSpawns: [{ q: 0, r: -3 }, { q: -1, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 2,
    minCoins: 950,
    frozenCells: [{ q: 0, r: -1 }, { q: 1, r: -1 }, { q: -1, r: 0 }, { q: 0, r: 1 }],
    inactiveCells: [{ q: 1, r: 1 }, { q: -2, r: 2 }],
  },
  {
    level: 14,
    title: 'Storm Vault',
    tierLabel: 'Hourglass',
    mode: 'hybrid',
    boardShape: 'hourglass',
    storyChapter: 'foundry',
    storyLine: 'Balance storm energy, orange flame, and dual escort.',
    moves: 28,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [
      { resource: 'energy', target: 18 },
      { resource: 'ember', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.85, stone: 0.85, crystal: 0.95, energy: 1.15, gold: 1.15, berry: 0.9, ember: 1.15 },
    relicSpawns: [{ q: 1, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    reinforcedCells: [{ q: 0, r: 1 }, { q: -1, r: 1 }],
    inactiveCells: [{ q: 0, r: -1 }, { q: -1, r: 2 }, { q: 1, r: -2 }],
    starterSpecials: [
      { q: 0, r: 0, special: 'magnet', targetResource: 'energy' },
      { q: 1, r: -1, special: 'bomb' },
    ],
  },
  {
    level: 15,
    title: 'Grand Sanctuary',
    tierLabel: 'Finale',
    mode: 'sanctuary',
    boardShape: 'hexagon',
    storyChapter: 'sanctuary',
    storyLine: 'Return all three Fairy medallions to awaken the Sky Kingdom.',
    moves: 32,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [],
    weights: { wood: 0.95, stone: 0.95, crystal: 1.0, energy: 1.0, gold: 1.0, berry: 1.0, ember: 1.0 },
    relicSpawns: [{ q: -1, r: -2 }, { q: 1, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 4 }, { q: 0, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 3,
    minCoins: 1400,
    reinforcedCells: [{ q: 0, r: 1 }, { q: -1, r: 2 }],
    frozenCells: [{ q: 1, r: 0 }, { q: -1, r: 0 }],
    inactiveCells: [{ q: 0, r: -1 }, { q: -2, r: 1 }, { q: 2, r: -1 }],
    starterSpecials: [
      { q: 0, r: 0, special: 'rainbow' },
      { q: 0, r: 2, special: 'bomb' },
    ],
  },

  // CHAPTER 6: VULCÃO DE MAGMA (DIFÍCIL & MUITO DIFÍCIL)
  {
    level: 16,
    title: 'Borda da Cratera',
    tierLabel: 'Difícil',
    difficulty: 'hard',
    mode: 'collect',
    boardShape: 'ring',
    storyChapter: 'volcano',
    storyLine: 'Parte as armaduras no anel da cratera entre gelo e Casas Nulas.',
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'ember', target: 26 },
      { resource: 'crystal', target: 24 },
      { resource: 'berry', target: 22 },
    ],
    weights: { wood: 0.85, stone: 0.85, crystal: 1.08, energy: 0.9, berry: 1.08, ember: 1.15 },
    reinforcedCells: [{ q: 3, r: 0 }, { q: -3, r: 0 }, { q: 0, r: 3 }, { q: 0, r: -3 }],
    frozenCells: [{ q: 2, r: -1 }, { q: -2, r: 1 }, { q: 1, r: 2 }, { q: -1, r: -2 }],
    inactiveCells: [{ q: 2, r: -2 }, { q: -2, r: 2 }, { q: 2, r: 0 }],
    starterSpecials: [{ q: 0, r: 2, special: 'bomb' }],
  },
  {
    level: 17,
    title: 'Ponte de Obsidiana',
    tierLabel: 'Difícil',
    difficulty: 'hard',
    mode: 'sanctuary',
    boardShape: 'hourglass',
    storyChapter: 'volcano',
    storyLine: 'Escolta duas Fadas pela ponte estreita de lava e atinge o mínimo de moedas.',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'ember'],
    objectives: [],
    weights: { wood: 0.9, stone: 0.9, crystal: 1.05, energy: 1.05, gold: 1.1, ember: 1.1 },
    relicSpawns: [{ q: 0, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 3 }, { q: 0, r: 3 }],
    relicTarget: 2,
    minCoins: 1550,
    reinforcedCells: [{ q: 0, r: 0 }, { q: -1, r: 1 }, { q: 1, r: -1 }],
    frozenCells: [{ q: 0, r: -1 }, { q: 0, r: 1 }, { q: -1, r: 2 }, { q: 1, r: -2 }],
    inactiveCells: [{ q: -1, r: 0 }, { q: 1, r: 0 }, { q: -1, r: 3 }],
    starterSpecials: [{ q: 1, r: 1, special: 'bomb' }],
  },
  {
    level: 18,
    title: 'Caldeira das Mil Brasas',
    tierLabel: 'Muito Difícil',
    difficulty: 'very_hard',
    mode: 'hybrid',
    boardShape: 'temple',
    storyChapter: 'volcano',
    storyLine: 'Todos os 7 elementos num templo vulcânico cheio de gelo, armaduras e Casas Nulas.',
    moves: 28,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [
      { resource: 'ember', target: 24 },
      { resource: 'berry', target: 22 },
      { resource: 'gold', target: 20 },
    ],
    weights: { wood: 0.8, stone: 0.8, crystal: 0.95, energy: 0.95, gold: 1.15, berry: 1.15, ember: 1.2 },
    relicSpawns: [{ q: 0, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    minCoins: 1700,
    reinforcedCells: [{ q: 0, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 1 }, { q: 0, r: 2 }],
    frozenCells: [{ q: 1, r: -1 }, { q: -1, r: 1 }, { q: -1, r: -1 }, { q: 1, r: 1 }],
    inactiveCells: [{ q: 0, r: -2 }, { q: -2, r: 0 }, { q: 2, r: 0 }, { q: 0, r: 1 }],
    starterSpecials: [{ q: -1, r: 0, special: 'magnet', targetResource: 'ember' }],
  },
  {
    level: 19,
    title: 'Coração do Vulcão',
    tierLabel: 'Muito Difícil',
    difficulty: 'very_hard',
    mode: 'sanctuary',
    boardShape: 'hexagon',
    storyChapter: 'volcano',
    storyLine: 'O desafio supremo: 3 Fadas, todos os 7 elementos e 2200 moedas na cratera central!',
    moves: 30,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [],
    weights: { wood: 0.9, stone: 0.9, crystal: 1.05, energy: 1.05, gold: 1.1, berry: 1.0, ember: 1.1 },
    relicSpawns: [{ q: -1, r: -3 }, { q: 1, r: -3 }, { q: 3, r: -3 }],
    sanctuaryCells: [{ q: -3, r: 3 }, { q: -1, r: 3 }, { q: 1, r: 3 }],
    relicTarget: 3,
    minCoins: 2200,
    reinforcedCells: [{ q: -2, r: 1 }, { q: 0, r: 1 }, { q: 2, r: 1 }, { q: 0, r: -1 }],
    frozenCells: [{ q: -1, r: 0 }, { q: 1, r: 0 }, { q: -2, r: 2 }, { q: 2, r: -2 }, { q: 0, r: 2 }],
    inactiveCells: [{ q: 0, r: 0 }, { q: -2, r: 0 }, { q: 2, r: 0 }, { q: -1, r: 2 }, { q: 1, r: -2 }],
    starterSpecials: [
      { q: 0, r: -2, special: 'rainbow' },
      { q: -1, r: 1, special: 'bomb' },
    ],
  },
];

export function getLevelDefinition(levelNumber: number): LevelDefinition {
  return LEVELS.find((l) => l.level === levelNumber) ?? LEVELS[0];
}

export interface SectorInfo {
  id: StoryChapterId;
  number: number;
  title: string;
  subtitle: string;
  levels: LevelDefinition[];
}

const SECTOR_META: ReadonlyArray<{
  id: SectorInfo['id'];
  number: number;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'forest',
    number: 1,
    title: 'Floresta dos Sussurros',
    subtitle: 'Madeira, pólen, cogumelos e os primeiros selos de gelo',
  },
  {
    id: 'crystal',
    number: 2,
    title: 'Grutas dos Cristais',
    subtitle: 'Cristais luminosos, pedras lunares e Casas Nulas',
  },
  {
    id: 'sanctuary',
    number: 3,
    title: 'Reino do Gelo',
    subtitle: 'Aldeias geladas e Fadas a caminho do Santuário',
  },
  {
    id: 'foundry',
    number: 4,
    title: 'Montanhas do Fogo',
    subtitle: 'Brasas mágicas, dragões simpáticos e especiais',
  },
  {
    id: 'citadel',
    number: 5,
    title: 'Ilhas Flutuantes',
    subtitle: 'Vento, estrelas, ouro e a grande festa das poções',
  },
  {
    id: 'volcano',
    number: 6,
    title: 'Vulcão de Magma',
    subtitle: 'Níveis difíceis e muito difíceis na cratera ardente',
  },
];

export function getLevelSectors(): SectorInfo[] {
  return SECTOR_META.map((meta) => ({
    ...meta,
    levels: LEVELS.filter((lvl) => (lvl.storyChapter ?? 'forest') === meta.id),
  })).filter((sector) => sector.levels.length > 0);
}

export function getSectorForLevel(levelNumber: number): SectorInfo {
  const sectors = getLevelSectors();
  return (
    sectors.find((s) => s.levels.some((l) => l.level === levelNumber)) ?? sectors[0]
  );
}

const STORAGE_KEY = 'hexamatch_progress_v2';
const CUSTOM_LEVELS_KEY = 'hexamatch_custom_levels_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  unlockedLevel: 1,
  walletCoins: 0,
  bestCoins: {},
  muted: false,
  lives: MAX_LIVES,
  lastLifeAt: null,
  extraMovesBoosts: 0,
  doubleRotateBoosts: 0,
  seenRegions: [],
  tutorialCompleted: false,
};

export function syncLivesRegen(progress: SavedProgress, now = Date.now()): SavedProgress {
  if (progress.lives >= MAX_LIVES) {
    if (progress.lastLifeAt === null && progress.lives === MAX_LIVES) return progress;
    return { ...progress, lives: MAX_LIVES, lastLifeAt: null };
  }
  const anchor = typeof progress.lastLifeAt === 'number' ? progress.lastLifeAt : now;
  const elapsed = Math.max(0, now - anchor);
  const gained = Math.floor(elapsed / LIFE_REGEN_MS);
  if (gained <= 0) {
    if (progress.lastLifeAt === anchor) return progress;
    return { ...progress, lastLifeAt: anchor };
  }
  const nextLives = Math.min(MAX_LIVES, progress.lives + gained);
  return {
    ...progress,
    lives: nextLives,
    lastLifeAt: nextLives >= MAX_LIVES ? null : anchor + gained * LIFE_REGEN_MS,
  };
}

export function getMsUntilNextLife(progress: SavedProgress, now = Date.now()): number {
  if (progress.lives >= MAX_LIVES || typeof progress.lastLifeAt !== 'number') return 0;
  return Math.max(0, LIFE_REGEN_MS - (now - progress.lastLifeAt));
}

export function consumeLife(progress: SavedProgress, now = Date.now()): SavedProgress {
  const synced = syncLivesRegen(progress, now);
  if (synced.lives <= 0) return synced;
  const nextLives = Math.max(0, synced.lives - 1);
  return {
    ...synced,
    lives: nextLives,
    lastLifeAt: synced.lives >= MAX_LIVES ? now : synced.lastLifeAt ?? now,
  };
}

export function createFreshProgress(muted: boolean): SavedProgress {
  return {
    ...DEFAULT_PROGRESS,
    bestCoins: {},
    seenRegions: [],
    tutorialCompleted: false,
    muted,
  };
}

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const hydrated: SavedProgress = {
      unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
      walletCoins: Math.max(0, Number(parsed.walletCoins) || 0),
      bestCoins: parsed.bestCoins && typeof parsed.bestCoins === 'object' ? parsed.bestCoins : {},
      muted: Boolean(parsed.muted),
      lives:
        typeof parsed.lives === 'number'
          ? Math.max(0, Math.min(MAX_LIVES, Math.floor(parsed.lives)))
          : MAX_LIVES,
      lastLifeAt: typeof parsed.lastLifeAt === 'number' ? parsed.lastLifeAt : null,
      extraMovesBoosts: Math.max(0, Math.floor(Number(parsed.extraMovesBoosts) || 0)),
      doubleRotateBoosts: Math.max(0, Math.floor(Number(parsed.doubleRotateBoosts) || 0)),
      seenRegions: Array.isArray(parsed.seenRegions) ? parsed.seenRegions : [],
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
    };
    return syncLivesRegen(hydrated);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function ensureMinAllowedResources(list: ResourceType[]): ResourceType[] {
  const unique = Array.from(new Set(list.filter((r) => RESOURCES.includes(r))));
  for (const res of RESOURCES) {
    if (unique.length >= MIN_ALLOWED_RESOURCES) break;
    if (!unique.includes(res)) unique.push(res);
  }
  return unique;
}

export function loadCustomLevels(): LevelDefinition[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_LEVELS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((lvl) => lvl && typeof lvl.title === 'string' && Array.isArray(lvl.allowedResources) && lvl.allowedResources.length > 0)
      .map((lvl, idx) => {
        const isSanctuary =
          lvl.mode === 'sanctuary' ||
          ((lvl.relicTarget ?? 0) > 0 && (!Array.isArray(lvl.objectives) || lvl.objectives.length === 0));
        return {
          ...lvl,
          allowedResources: ensureMinAllowedResources(lvl.allowedResources),
          minCoins:
            typeof lvl.minCoins === 'number' && lvl.minCoins > 0
              ? lvl.minCoins
              : isSanctuary
                ? DEFAULT_SANCTUARY_MIN_COINS
                : 0,
          isCustom: true,
          customId: typeof lvl.customId === 'string' ? lvl.customId : `custom-${Date.now()}-${idx}`,
          level: 100 + idx + 1,
        };
      });
  } catch {
    return [];
  }
}

export function saveCustomLevels(levels: LevelDefinition[]): void {
  try {
    window.localStorage.setItem(CUSTOM_LEVELS_KEY, JSON.stringify(levels));
  } catch {
    // Ignore storage quota errors
  }
}
