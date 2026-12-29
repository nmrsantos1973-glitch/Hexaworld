import {
  coordKey,
  getDetachedBoardKeys,
  getLevelBoardCoords,
} from './hexGrid';
import {
  DEFAULT_SANCTUARY_MIN_COINS,
  GameMode,
  LIFE_REGEN_MS,
  LevelDefinition,
  MAX_LIVES,
  MIN_ALLOWED_RESOURCES,
  RESOURCES,
  ResourceType,
  SavedProgress,
  StoryChapterId,
} from './types';

export const TUTORIAL_LEVEL: LevelDefinition = {
  level: 0,
  title: 'Casa da Fada',
  tierLabel: 'Tutorial 1',
  mode: 'collect',
  boardShape: 'hexagon',
  storyChapter: 'forest',
  storyLine:
    'Com a Fada Melvina, aprende passo a passo a clicar no centro, rodar anéis, gerir jogadas e recolher ingredientes mágicos!',
  moves: 18,
  allowedResources: ['wood', 'stone', 'crystal', 'energy'],
  objectives: [
    { resource: 'wood', target: 10 },
    { resource: 'stone', target: 10 },
  ],
  weights: { wood: 1.35, stone: 1.2, crystal: 0.85, energy: 0.85 },
};

export const SPECIALS_TUTORIAL_LEVEL: LevelDefinition = {
  level: -1,
  title: 'Oficina das Especiais',
  tierLabel: 'Tutorial 2',
  mode: 'collect',
  boardShape: 'hexagon',
  storyChapter: 'crystal',
  storyLine:
    'Com a Fada Melvina, domina a Bomba (6+), o Prisma Arco-Íris (7+), o Íman Mágico (8+) e os Super Combos explosivos!',
  moves: 18,
  allowedResources: ['wood', 'stone', 'crystal', 'energy'],
  objectives: [
    { resource: 'wood', target: 16 },
    { resource: 'stone', target: 14 },
  ],
  weights: { wood: 1.3, stone: 1.2, crystal: 1.0, energy: 0.9 },
};

export const ISLANDS_CHALLENGE_LEVEL: LevelDefinition = {
  level: -2,
  title: 'Ilhas Flutuantes',
  tierLabel: 'Só Especiais',
  mode: 'collect',
  boardShape: 'islands',
  storyChapter: 'citadel',
  storyLine:
    'As peças nas ilhas desacopladas só podem ser recolhidas com Peças Especiais (Íman, Bomba na borda ou Super Combos)!',
  moves: 22,
  allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
  objectives: [
    { resource: 'crystal', target: 18 },
    { resource: 'wood', target: 16 },
  ],
  weights: { crystal: 1.15, wood: 1.1, stone: 0.95, energy: 0.95, berry: 0.95 },
  starterSpecials: [
    { q: 0, r: -2, special: 'bomb' },
    { q: 0, r: 0, special: 'magnet', targetResource: 'crystal' },
  ],
};

export const OBSTACLES_TUTORIAL_LEVEL: LevelDefinition = {
  level: -3,
  title: 'Academia dos Obstáculos',
  tierLabel: 'Tutorial 3',
  mode: 'collect',
  boardShape: 'islands',
  storyChapter: 'sanctuary',
  storyLine:
    'Com a Fada Melvina, aprende passo a passo a quebrar Gelo, rachar Armaduras, recolher Peças Desacopladas e guiar a Peça da Fada até ao Santuário!',
  moves: 22,
  allowedResources: ['wood', 'stone', 'crystal', 'energy'],
  objectives: [
    { resource: 'wood', target: 16 },
    { resource: 'crystal', target: 16 },
  ],
  weights: { wood: 1.25, crystal: 1.25, stone: 0.95, energy: 0.95 },
  sanctuaryCells: [{ q: 0, r: 1 }],
  inactiveCells: [{ q: -2, r: 0 }],
};

export const LEVELS: LevelDefinition[] = [
  // CHAPTER 1: FLORESTA DOS SUSSURROS
  {
    level: 1,
    title: 'Primeiro Elixir',
    tierLabel: 'Floresta',
    mode: 'hybrid',
    boardShape: 'hexagon',
    storyChapter: 'forest',
    storyLine: 'Entra na Floresta dos Sussurros e recolhe folhas verdes e cogumelos vermelhos para o primeiro elixir!',
    moves: 22,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [
      { resource: 'wood', target: 20 },
      { resource: 'stone', target: 16 },
    ],
    weights: { wood: 1.12, stone: 1.08, crystal: 0.95, energy: 0.95, berry: 0.95 },
    relicSpawns: [{ q: 0, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
  },
  {
    level: 2,
    title: 'Stone Ridge',
    tierLabel: 'Diamond',
    mode: 'hybrid',
    boardShape: 'diamond',
    storyChapter: 'forest',
    storyLine: 'Carve a clear trail up the tall lozenge terrace.',
    moves: 23,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [
      { resource: 'wood', target: 24 },
      { resource: 'stone', target: 20 },
    ],
    weights: { wood: 1.12, stone: 1.08, crystal: 0.95, energy: 0.95, berry: 0.95 },
    relicSpawns: [{ q: 1, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: -2, r: 3 }],
    relicTarget: 1,
  },
  {
    level: 3,
    title: 'Frost Meadow',
    tierLabel: 'Frost',
    mode: 'hybrid',
    boardShape: 'hexagon',
    storyChapter: 'forest',
    storyLine: 'Rotate frosted timber next to warm clusters to thaw the ice.',
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [
      { resource: 'wood', target: 24 },
      { resource: 'stone', target: 20 },
      { resource: 'berry', target: 16 },
    ],
    weights: { wood: 1.08, stone: 1.05, crystal: 0.95, energy: 0.95, berry: 1.05 },
    frozenCells: [{ q: 1, r: 0 }, { q: -1, r: 0 }, { q: 0, r: 1 }],
    relicSpawns: [{ q: 0, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
  },

  // CHAPTER 2: SUNLIT SANCTUARY
  {
    level: 4,
    title: 'First Pilgrimage',
    tierLabel: 'Sanctuary',
    mode: 'sanctuary',
    boardShape: 'diamond',
    storyChapter: 'sanctuary',
    storyLine: 'Escort Fada Lumina down into the glowing jade sanctuary.',
    moves: 18,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry'],
    objectives: [],
    weights: { wood: 1.0, stone: 1.0, crystal: 1.0, energy: 1.0, berry: 1.0 },
    relicSpawns: [{ q: 1, r: -3 }],
    sanctuaryCells: [{ q: -2, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
    minCoins: 550,
  },

  // CHAPTER 3: CRYSTAL HOLLOW
  {
    level: 5,
    title: 'Crystal Hollow',
    tierLabel: 'Temple',
    mode: 'hybrid',
    boardShape: 'temple',
    storyChapter: 'crystal',
    storyLine: 'Corta as Raízes Espinhosas com recolhas adjacentes para soltar o templo dos cristais!',
    moves: 25,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'wood', target: 22 },
      { resource: 'crystal', target: 18 },
      { resource: 'berry', target: 18 },
    ],
    weights: { wood: 1.08, stone: 0.95, crystal: 1.08, energy: 0.95, berry: 1.08, ember: 0.95 },
    frozenCells: [{ q: 2, r: -1 }, { q: -2, r: 1 }],
    vineCells: [{ q: 0, r: -2 }, { q: 0, r: 2 }],
    relicSpawns: [{ q: 0, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 3 }],
    relicTarget: 1,
  },
  {
    level: 6,
    title: 'Silent Seals',
    tierLabel: 'Null Cells',
    mode: 'hybrid',
    boardShape: 'hexagon',
    storyChapter: 'crystal',
    storyLine: 'Rotate tiles off violet Null Cells to break their silence.',
    moves: 25,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'stone', target: 20 },
      { resource: 'crystal', target: 20 },
      { resource: 'berry', target: 18 },
    ],
    weights: { wood: 0.95, stone: 1.05, crystal: 1.08, energy: 0.95, berry: 1.08, ember: 0.95 },
    inactiveCells: [{ q: 0, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 1 }],
    starterSpecials: [{ q: 1, r: 0, special: 'bomb' }],
    relicSpawns: [{ q: 0, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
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
    moves: 22,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [],
    weights: { wood: 1.0, stone: 1.0, crystal: 1.0, energy: 1.0, berry: 1.0, ember: 1.0 },
    inactiveCells: [{ q: 0, r: 0 }, { q: -1, r: 1 }],
    frozenCells: [{ q: 1, r: -1 }, { q: -2, r: 2 }],
    relicSpawns: [{ q: 0, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    minCoins: 850,
  },

  // CHAPTER 4: STORM FOUNDRY
  {
    level: 8,
    title: 'Spark Foundry',
    tierLabel: 'Ring',
    mode: 'hybrid',
    boardShape: 'ring',
    storyChapter: 'foundry',
    storyLine: 'Cuidado com as Teias de Aranha no anel — rodar uma teia custa +1 jogada até a limpares!',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'energy', target: 18 },
      { resource: 'ember', target: 18 },
    ],
    weights: { wood: 0.92, stone: 0.92, crystal: 1.06, energy: 1.06, berry: 0.95, ember: 1.08 },
    inactiveCells: [{ q: 2, r: -2 }, { q: -2, r: 2 }],
    webCells: [{ q: 3, r: -1 }, { q: -3, r: 1 }, { q: 0, r: -3 }],
    starterSpecials: [{ q: 0, r: 3, special: 'bomb' }],
    relicSpawns: [{ q: 0, r: -4 }],
    sanctuaryCells: [{ q: 0, r: 4 }, { q: -1, r: 4 }],
    relicTarget: 1,
  },
  {
    level: 9,
    title: 'Prism Relay',
    tierLabel: 'Hourglass',
    mode: 'hybrid',
    boardShape: 'hourglass',
    storyChapter: 'foundry',
    storyLine: 'O Cristal Invertido na ponte gira o anel ao contrário — usa-o a teu favor ou parte-o com a Bomba!',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'berry', 'ember'],
    objectives: [
      { resource: 'crystal', target: 22 },
      { resource: 'energy', target: 20 },
      { resource: 'ember', target: 20 },
    ],
    weights: { wood: 0.92, stone: 0.92, crystal: 1.06, energy: 1.06, berry: 0.95, ember: 1.08 },
    frozenCells: [{ q: 1, r: -1 }, { q: -1, r: 1 }],
    inactiveCells: [{ q: 0, r: -1 }, { q: 0, r: 2 }],
    mirrorCells: [{ q: -1, r: 0 }],
    starterSpecials: [
      { q: 0, r: 0, special: 'bomb' },
      { q: 1, r: 0, special: 'rainbow' },
    ],
    relicSpawns: [{ q: 1, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 3 }],
    relicTarget: 1,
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
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry'],
    objectives: [
      { resource: 'crystal', target: 14 },
      { resource: 'gold', target: 14 },
    ],
    weights: { wood: 0.92, stone: 0.92, crystal: 1.08, energy: 0.95, gold: 1.12, berry: 0.98 },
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
    mode: 'hybrid',
    boardShape: 'hexagon',
    storyChapter: 'citadel',
    storyLine: 'Crack reinforced alpine stone to unlock the royal treasury.',
    moves: 28,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'berry', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.92, stone: 0.92, crystal: 1.05, energy: 0.95, gold: 1.1, berry: 1.08 },
    reinforcedCells: [{ q: 2, r: -1 }, { q: -2, r: 1 }],
    inactiveCells: [{ q: 0, r: 2 }, { q: 0, r: -2 }, { q: 1, r: -1 }],
    starterSpecials: [{ q: 0, r: 0, special: 'magnet', targetResource: 'gold' }],
    relicSpawns: [{ q: 0, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 1,
  },
  {
    level: 12,
    title: 'Magnetic Vault',
    tierLabel: 'Ring',
    mode: 'hybrid',
    boardShape: 'ring',
    storyChapter: 'foundry',
    storyLine: 'Dissipa as Bolhas de Fumo no anel antes que se espalhem a cada 2 rotações!',
    moves: 29,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'ember'],
    objectives: [
      { resource: 'crystal', target: 20 },
      { resource: 'energy', target: 20 },
      { resource: 'ember', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.88, stone: 0.88, crystal: 1.05, energy: 1.05, gold: 1.08, ember: 1.08 },
    reinforcedCells: [{ q: 3, r: 0 }, { q: -3, r: 0 }],
    frozenCells: [{ q: 0, r: -3 }, { q: 2, r: 1 }],
    inactiveCells: [{ q: -2, r: 0 }, { q: 2, r: -2 }],
    smokeCells: [{ q: 3, r: -2 }, { q: -3, r: 2 }],
    starterSpecials: [
      { q: 0, r: 3, special: 'magnet', targetResource: 'crystal' },
      { q: 1, r: 2, special: 'bomb' },
    ],
    relicSpawns: [{ q: 1, r: -4 }],
    sanctuaryCells: [{ q: 0, r: 4 }, { q: -1, r: 4 }],
    relicTarget: 1,
  },
  {
    level: 13,
    title: 'Frozen Temple',
    tierLabel: 'Sanctuary',
    mode: 'sanctuary',
    boardShape: 'temple',
    storyChapter: 'citadel',
    storyLine: 'Thaw the snow-swept courtyard to clear the path.',
    moves: 24,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'ember'],
    objectives: [],
    weights: { wood: 1.0, stone: 1.0, crystal: 1.0, energy: 1.0, gold: 1.0, ember: 1.0 },
    relicSpawns: [{ q: 0, r: -3 }, { q: -1, r: -3 }],
    sanctuaryCells: [{ q: 0, r: 3 }, { q: -1, r: 3 }],
    relicTarget: 2,
    minCoins: 1050,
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
    storyLine: 'Neutraliza os Frascos Venenosos antes que a contagem chegue a 0!',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [
      { resource: 'energy', target: 18 },
      { resource: 'ember', target: 18 },
      { resource: 'gold', target: 18 },
    ],
    weights: { wood: 0.88, stone: 0.88, crystal: 0.95, energy: 1.1, gold: 1.1, berry: 0.92, ember: 1.1 },
    relicSpawns: [{ q: 1, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    reinforcedCells: [{ q: 0, r: 1 }, { q: -1, r: 1 }],
    inactiveCells: [{ q: 0, r: -1 }, { q: -1, r: 2 }, { q: 1, r: -2 }],
    cursedCells: [
      { q: -1, r: -1, turns: 7 },
      { q: 1, r: 1, turns: 6 },
    ],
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
    moves: 30,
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
    mode: 'hybrid',
    boardShape: 'ring',
    storyChapter: 'volcano',
    storyLine: 'Parte as Pedras de Magma no anel da cratera (2 recolhas adjacentes ou 1 Especial)!',
    moves: 27,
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
    magmaCells: [{ q: 3, r: -2 }, { q: -3, r: 2 }],
    starterSpecials: [{ q: 0, r: 2, special: 'bomb' }],
    relicSpawns: [{ q: 1, r: -4 }],
    sanctuaryCells: [{ q: 0, r: 4 }, { q: -1, r: 4 }],
    relicTarget: 1,
  },
  {
    level: 17,
    title: 'Ponte de Obsidiana',
    tierLabel: 'Difícil',
    difficulty: 'hard',
    mode: 'sanctuary',
    boardShape: 'hourglass',
    storyChapter: 'volcano',
    storyLine: 'Dois Cristais Invertidos guardam a ponte — escolta as Fadas até ao Santuário!',
    moves: 25,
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
    mirrorCells: [{ q: 0, r: -2 }, { q: 0, r: 2 }],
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
    storyLine: 'Contém as Bolhas de Fumo vulcânicas enquanto recolhes essências e escoltas as Fadas!',
    moves: 26,
    allowedResources: ['wood', 'stone', 'crystal', 'energy', 'gold', 'berry', 'ember'],
    objectives: [
      { resource: 'ember', target: 24 },
      { resource: 'berry', target: 22 },
      { resource: 'gold', target: 20 },
    ],
    weights: { wood: 0.85, stone: 0.85, crystal: 0.95, energy: 0.95, gold: 1.12, berry: 1.12, ember: 1.15 },
    relicSpawns: [{ q: 0, r: -3 }, { q: 2, r: -3 }],
    sanctuaryCells: [{ q: -1, r: 3 }, { q: 1, r: 2 }],
    relicTarget: 2,
    minCoins: 1700,
    reinforcedCells: [{ q: 0, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 1 }, { q: 0, r: 2 }],
    frozenCells: [{ q: 1, r: -1 }, { q: -1, r: 1 }, { q: -1, r: -1 }, { q: 1, r: 1 }],
    inactiveCells: [{ q: 0, r: -2 }, { q: -2, r: 0 }, { q: 2, r: 0 }, { q: 0, r: 1 }],
    smokeCells: [{ q: 2, r: -2 }, { q: -2, r: 2 }],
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
    storyLine: 'O desafio supremo: 3 Fadas, Pedras de Magma ardentes e 2200 moedas na cratera central!',
    moves: 28,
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
    magmaCells: [{ q: 3, r: -1 }, { q: -3, r: 1 }],
    starterSpecials: [
      { q: 0, r: -2, special: 'rainbow' },
      { q: -1, r: 1, special: 'bomb' },
    ],
  },
];

export function getLevelDefinition(levelNumber: number): LevelDefinition {
  if (levelNumber === 0) return TUTORIAL_LEVEL;
  if (levelNumber === -1) return SPECIALS_TUTORIAL_LEVEL;
  if (levelNumber === -2) return ISLANDS_CHALLENGE_LEVEL;
  if (levelNumber === -3) return OBSTACLES_TUTORIAL_LEVEL;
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
    const bestCoins =
      parsed.bestCoins && typeof parsed.bestCoins === 'object' ? parsed.bestCoins : {};
    const unlockedLevel = Math.max(1, Number(parsed.unlockedLevel) || 1);
    const hasCompletedDedicatedTutorial = (bestCoins[0] ?? 0) > 0;
    const hydrated: SavedProgress = {
      unlockedLevel,
      walletCoins: Math.max(0, Number(parsed.walletCoins) || 0),
      bestCoins,
      muted: Boolean(parsed.muted),
      lives:
        typeof parsed.lives === 'number'
          ? Math.max(0, Math.min(MAX_LIVES, Math.floor(parsed.lives)))
          : MAX_LIVES,
      lastLifeAt: typeof parsed.lastLifeAt === 'number' ? parsed.lastLifeAt : null,
      extraMovesBoosts: Math.max(0, Math.floor(Number(parsed.extraMovesBoosts) || 0)),
      doubleRotateBoosts: Math.max(0, Math.floor(Number(parsed.doubleRotateBoosts) || 0)),
      seenRegions: Array.isArray(parsed.seenRegions) ? parsed.seenRegions : [],
      tutorialCompleted:
        unlockedLevel > 1
          ? Boolean(parsed.tutorialCompleted)
          : hasCompletedDedicatedTutorial && Boolean(parsed.tutorialCompleted),
      specialsTutorialCompleted: Boolean(parsed.specialsTutorialCompleted),
      obstaclesTutorialCompleted: Boolean(parsed.obstaclesTutorialCompleted),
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

export function ensureLevelHasFairy(lvl: LevelDefinition): LevelDefinition {
  const existingRelics = lvl.relicSpawns ?? [];
  const existingSanctuaries = lvl.sanctuaryCells ?? [];
  const mode: GameMode =
    (lvl.objectives ?? []).length > 0 ? 'hybrid' : 'sanctuary';

  if (existingRelics.length > 0 && existingSanctuaries.length > 0) {
    return {
      ...lvl,
      mode,
      relicTarget: Math.min(
        existingRelics.length,
        Math.max(1, lvl.relicTarget || existingRelics.length)
      ),
    };
  }

  const relicSpawns = [...existingRelics];
  const sanctuaryCells = [...existingSanctuaries];
  const coords = getLevelBoardCoords(lvl);
  const detached = getDetachedBoardKeys(coords);
  const active = coords.filter((c) => !detached.has(coordKey(c.q, c.r)));
  const blocked = new Set<string>();
  const block = (cells?: ReadonlyArray<{ q: number; r: number }>) => {
    for (const c of cells ?? []) blocked.add(coordKey(c.q, c.r));
  };
  block(lvl.walls);
  block(lvl.frozenCells);
  block(lvl.reinforcedCells);
  block(lvl.vineCells);
  block(lvl.webCells);
  block(lvl.smokeCells);
  block(lvl.cursedCells);
  block(lvl.mirrorCells);
  block(lvl.magmaCells);
  block(lvl.inactiveCells);
  block(lvl.starterSpecials);
  block(relicSpawns);
  block(sanctuaryCells);

  const free = () =>
    active.filter((c) => !blocked.has(coordKey(c.q, c.r)));

  if (relicSpawns.length === 0) {
    const candidates = [...free()].sort((a, b) => a.r - b.r || a.q - b.q);
    const pick = candidates[0];
    if (pick) {
      relicSpawns.push(pick);
      blocked.add(coordKey(pick.q, pick.r));
    }
  }
  if (sanctuaryCells.length === 0) {
    const candidates = [...free()].sort((a, b) => b.r - a.r || b.q - a.q);
    for (const pick of candidates) {
      if (sanctuaryCells.length >= 2) break;
      sanctuaryCells.push(pick);
      blocked.add(coordKey(pick.q, pick.r));
    }
  }

  const relicTarget = Math.min(
    relicSpawns.length,
    Math.max(1, lvl.relicTarget || relicSpawns.length)
  );
  return {
    ...lvl,
    mode,
    relicSpawns,
    sanctuaryCells,
    relicTarget: relicTarget > 0 ? relicTarget : undefined,
    minCoins:
      mode === 'sanctuary' && !lvl.minCoins
        ? DEFAULT_SANCTUARY_MIN_COINS
        : lvl.minCoins,
  };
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
        const safeAllowed = ensureMinAllowedResources(lvl.allowedResources);
        const rawRanges =
          lvl.resourceRanges && typeof lvl.resourceRanges === 'object'
            ? lvl.resourceRanges
            : undefined;
        const cleanRanges: LevelDefinition['resourceRanges'] = rawRanges ? {} : undefined;
        if (rawRanges && cleanRanges) {
          for (const res of safeAllowed) {
            const entry = rawRanges[res];
            if (entry && typeof entry === 'object') {
              const minPct = Math.max(0, Math.min(100, Math.round(Number(entry.minPct) || 0)));
              const maxPct = Math.max(minPct, Math.min(100, Math.round(Number(entry.maxPct) || 100)));
              if (minPct > 0 || maxPct < 100) {
                cleanRanges[res] = { minPct, maxPct };
              }
            }
          }
        }
        return ensureLevelHasFairy({
          ...lvl,
          allowedResources: safeAllowed,
          minPiecesToComplete:
            typeof lvl.minPiecesToComplete === 'number' && lvl.minPiecesToComplete >= 0
              ? Math.round(lvl.minPiecesToComplete)
              : undefined,
          maxPiecesToComplete:
            typeof lvl.maxPiecesToComplete === 'number' && lvl.maxPiecesToComplete >= 0
              ? Math.round(lvl.maxPiecesToComplete)
              : undefined,
          resourceRanges:
            cleanRanges && Object.keys(cleanRanges).length > 0 ? cleanRanges : undefined,
          minCoins:
            typeof lvl.minCoins === 'number' && lvl.minCoins > 0
              ? lvl.minCoins
              : isSanctuary
                ? DEFAULT_SANCTUARY_MIN_COINS
                : 0,
          isCustom: true,
          customId: typeof lvl.customId === 'string' ? lvl.customId : `custom-${Date.now()}-${idx}`,
          level: typeof lvl.level === 'number' && lvl.level > 0 ? lvl.level : 100 + idx + 1,
        });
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
