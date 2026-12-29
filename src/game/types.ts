export type ResourceType = 'wood' | 'stone' | 'crystal' | 'energy' | 'gold' | 'berry' | 'ember';

export type SpecialType = 'bomb' | 'rainbow' | 'magnet';

export type SpecialComboType =
  | 'bomb_bomb'
  | 'bomb_rainbow'
  | 'magnet_rainbow'
  | 'magnet_bomb';

export type ObstacleType = 'wall' | 'mirror' | 'magma';

export type SpecialObstacleKind =
  | 'vine'
  | 'web'
  | 'smoke'
  | 'cursed'
  | 'mirror'
  | 'magma';

export interface SpecialObstacleMeta {
  kind: SpecialObstacleKind;
  label: string;
  shortLabel: string;
  color: string;
  ruleHint: string;
}

export const SPECIAL_OBSTACLE_META: Record<SpecialObstacleKind, SpecialObstacleMeta> = {
  vine: {
    kind: 'vine',
    label: 'Raízes Espinhosas',
    shortLabel: 'Raízes',
    color: '#4ADE80',
    ruleHint: 'Prende a peça e trava anéis à volta. Corta-se com uma recolha adjacente ou especial.',
  },
  web: {
    kind: 'web',
    label: 'Teia de Aranha',
    shortLabel: 'Teia',
    color: '#CBD5E1',
    ruleHint: 'Rodar um anel com Teia custa +1 jogada extra. Limpa-se recolhendo ao lado.',
  },
  smoke: {
    kind: 'smoke',
    label: 'Bolha de Fumo',
    shortLabel: 'Fumo',
    color: '#A855F7',
    ruleHint: 'Espalha-se a cada 2 rotações sem limpar fumo. Dispersa-se com recolha adjacente.',
  },
  cursed: {
    kind: 'cursed',
    label: 'Frasco Venenoso',
    shortLabel: 'Veneno',
    color: '#84CC16',
    ruleHint: 'Conta regressiva a cada rotação! Limpa antes de chegar a 0 ou rouba 1 jogada e congela peças.',
  },
  mirror: {
    kind: 'mirror',
    label: 'Cristal Invertido',
    shortLabel: 'Espelho',
    color: '#C084FC',
    ruleHint: 'Usar como pivô roda o anel no sentido contrário! Só parte com Bomba ou Super Combo.',
  },
  magma: {
    kind: 'magma',
    label: 'Pedra de Magma',
    shortLabel: 'Magma',
    color: '#F97316',
    ruleHint: 'Obstáculo de 2 golpes: racha no 1.º e explode por +60 moedas no 2.º (ou 1 golpe com Bomba).',
  },
};

export type RotationDirection = 'cw' | 'ccw';

export type GameScreen =
  | 'TITLE'
  | 'SHOP'
  | 'LEVEL_SELECT'
  | 'RANKING'
  | 'SETTINGS'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type GameMode = 'collect' | 'sanctuary' | 'hybrid';

export type BoardShape = 'hexagon' | 'diamond' | 'ring' | 'hourglass' | 'temple' | 'islands' | 'custom';

export type PieceStyle = 'puck' | 'emblem' | 'relief25d';

export type StoryChapterId =
  | 'forest'
  | 'sanctuary'
  | 'crystal'
  | 'foundry'
  | 'citadel'
  | 'volcano';

export type RefillStrategy = 'direct' | 'gravity';

export interface GravityMove {
  tileId: string;
  key: string;
  fromKey: string | null;
  dx: number;
  dy: number;
  durationMs: number;
  delayMs: number;
  isSpawn: boolean;
  underObstacle: boolean;
}

export interface AxialCoord {
  q: number;
  r: number;
}

export interface Tile {
  id: string;
  kind: 'resource' | 'special' | 'obstacle' | 'relic';
  resource?: ResourceType;
  special?: SpecialType;
  /** Resource targeted by a Magnet special piece. */
  targetResource?: ResourceType;
  /** Obstacle subtype when kind === 'obstacle'. */
  obstacle?: ObstacleType;
  /** Remaining hits for 2-hit Magma Stone obstacles (2 -> 1 -> shattered). */
  magmaHp?: number;
  /** Frozen resource tiles can rotate freely, but must be thawed before joining clusters. */
  frozen?: boolean;
  /** Reinforced stone takes 2 adjacent hits or 1 special-piece effect to remove. */
  reinforced?: boolean;
  /** Spiny Vines anchor a resource tile (blocks rings & gravity) until cut by an adjacent match. */
  vined?: boolean;
  /** Spider Web allows rotation but adds +1 move cost to any ring containing this tile. */
  webbed?: boolean;
  /** Unstable Smoke Bubble blocks clusters and spreads every 2 idle rotations if not cleared. */
  smoked?: boolean;
  /** Cursed Poison Vial countdown (> 0); bursts when reaching 0 if not neutralized in time. */
  cursedTurns?: number;
  /** True right after reinforcement/magma cracks so a crisp shake/pop plays. */
  justCracked?: boolean;
  /** True right after being spawned so pop-in animation plays. */
  isNew?: boolean;
  /** True right after ice/vine/web/smoke/curse is cleared so a crisp unlock pulse plays. */
  justThawed?: boolean;
}

export type HexBoardMap = Map<string, Tile>;

export interface ClusterInfo {
  id: string;
  resource: ResourceType;
  cellKeys: string[];
  size: number;
  centroid: { x: number; y: number };
  contourPaths: string[];
  specialReward: SpecialType | null;
  bonusCoins: number;
  includesRainbow: boolean;
  estimatedCoins: number;
}

export interface SpecialComboEvent {
  type: SpecialComboType;
  keys: [string, string];
  originKey: string;
  affectedKeys: string[];
  targetResource?: ResourceType;
  bonusCoins: number;
  label: string;
}

export interface MeterState {
  crystal: number;
  energy: number;
  doubleRotateCharges: number;
}

export interface RewardBreakdown {
  resourcesCount: number;
  baseValue: number;
  multiplier: number;
  nextMultiplier: number | null;
  nextMultiplierThreshold: number | null;
  potentialNextReward: number | null;
  multipliedBaseCoins: number;
  clusterBonusCoins: number;
  crystalBonusCoins: number;
  specialComboBonusCoins: number;
  wallBonusCoins: number;
  thawBonusCoins: number;
  crackBonusCoins: number;
  obstacleBonusCoins: number;
  multiObjectiveBonusCoins: number;
  totalSpecialBonus: number;
  totalCoins: number;
  /** Number of level objectives newly completed by this collection. */
  objectivesCompletedNow: number;
}

export interface CollectionPlan {
  clusters: ClusterInfo[];
  /** Unique keys of all tiles removed in this collection action (no double counting). */
  collectedKeys: string[];
  /** Subset of collected keys that are ordinary resources (for level objectives). */
  collectedResources: Record<ResourceType, number>;
  /** Keys of existing special pieces triggered in this collection. */
  activatedBombs: string[];
  activatedRainbows: string[];
  activatedMagnets: Array<{ key: string; targetResource: ResourceType; pulledKeys: string[] }>;
  /** Special-piece combinations activated during this collection. */
  combos: SpecialComboEvent[];
  /** Bomb explosion blast neighbor keys for visual shockwaves. */
  bombBlasts: Array<{ originKey: string; hitKeys: string[]; expanded?: boolean }>;
  /** Rainbow beam connections for visual light arcs. */
  rainbowBeams: Array<{ originKey: string; targetKeys: string[]; resource: ResourceType }>;
  /** Newly spawned special pieces placed after removals (survive this collection). */
  newSpawns: Array<{
    key: string;
    special: SpecialType;
    targetResource?: ResourceType;
    sourceClusterId: string;
  }>;
  /** Wall obstacle keys smashed by an adjacent Bomb or Rainbow Gem. */
  destroyedWallKeys: string[];
  /** Frozen tile keys unlocked (thawed) this collection — they remain on the board! */
  unlockedIceKeys: string[];
  /** Reinforced stone keys cracked down to ordinary stone (they remain on board!). */
  crackedStoneKeys: string[];
  /** Spiny Vine keys cut free this collection — tiles stay on board unlocked! */
  cutVineKeys: string[];
  /** Spider Web keys cleaned this collection — tiles stay on board unlocked! */
  clearedWebKeys: string[];
  /** Unstable Smoke Bubble keys dispersed this collection — tiles stay on board unlocked! */
  clearedSmokeKeys: string[];
  /** Cursed Poison Vial keys neutralized this collection — tiles stay on board unlocked! */
  neutralizedCursedKeys: string[];
  /** Magma Stone keys cracked from 2 HP -> 1 HP (remain on board!). */
  crackedMagmaKeys: string[];
  /** Magma Stone keys shattered completely (+60 coins each!). */
  shatteredMagmaKeys: string[];
  /** Inverted Mirror Crystal keys shattered by a Bomb or Super Combo. */
  shatteredMirrorKeys: string[];
  /** Updated meters after this collection resolves. */
  nextMeters: MeterState;
  crystalMeterTriggered: boolean;
  energyChargeGained: number;
  /** Exact reward calculation (shared between live preview and final commit!). */
  rewards: RewardBreakdown;
  /** Convenience mirrors of rewards fields. */
  totalCollectedCount: number;
  multiplier: number;
  baseCoins: number;
  clusterBonusCoins: number;
  wallBonusCoins: number;
  thawBonusCoins: number;
  totalCoins: number;
}

export interface LevelObjective {
  resource: ResourceType;
  target: number;
}

export interface ResourceBoardRange {
  /** Minimum percentage (0..100) of board resource slots that should contain this resource. */
  minPct: number;
  /** Maximum percentage (0..100) of board resource slots allowed to contain this resource. */
  maxPct: number;
}

export interface LevelDefinition {
  level: number;
  title: string;
  tierLabel: string;
  difficulty?: 'hard' | 'very_hard';
  mode?: GameMode;
  /** Board silhouette preset (defaults to 'hexagon'). */
  boardShape?: BoardShape;
  /** Visual piece style: 'emblem' (artwork only on delineated cells) or 'puck' (hex block + artwork). Defaults to 'emblem'. */
  pieceStyle?: PieceStyle;
  /** Explicit active cells when boardShape === 'custom'. */
  boardCells?: AxialCoord[];
  /** Story backdrop chapter shown behind the board. */
  storyChapter?: StoryChapterId;
  /** Short evocative story line for this level. */
  storyLine?: string;
  /** True when created via the built-in Level Editor. */
  isCustom?: boolean;
  customId?: string;
  moves: number;
  /** Which resource types spawn on this level (progressive unlock!). */
  allowedResources: ResourceType[];
  objectives: LevelObjective[];
  /** Optional minimum total pieces required across objectives to complete the puzzle. */
  minPiecesToComplete?: number;
  /** Optional maximum total pieces required across objectives to complete the puzzle. */
  maxPiecesToComplete?: number;
  /** Optional per-resource min/max percentage constraints on the board (enforced on spawn & refill). */
  resourceRanges?: Partial<Record<ResourceType, ResourceBoardRange>>;
  /** Optional relative weights for resource spawning so objectives feel balanced. */
  weights?: Partial<Record<ResourceType, number>>;
  /** Optional fixed Wall obstacle coordinates (legacy — removed from active levels). */
  walls?: AxialCoord[];
  /** Optional starting Frozen resource tile coordinates (rotatable!). */
  frozenCells?: AxialCoord[];
  /** Optional starting Reinforced Stone coordinates (2 hits or 1 special). */
  reinforcedCells?: AxialCoord[];
  /** Optional Spiny Vine coordinates (anchors tile & blocks rings until adjacent match). */
  vineCells?: AxialCoord[];
  /** Optional Spider Web coordinates (rotatable, +1 extra move when rotating its ring). */
  webCells?: AxialCoord[];
  /** Optional Unstable Smoke Bubble coordinates (spreads every 2 rotations if ignored). */
  smokeCells?: AxialCoord[];
  /** Optional Cursed Poison Vial coordinates with countdown turns (default 6). */
  cursedCells?: Array<{ q: number; r: number; turns?: number }>;
  /** Optional Inverted Mirror Crystal coordinates (pivots spin in reverse!). */
  mirrorCells?: AxialCoord[];
  /** Optional 2-hit Magma Stone coordinates (cracks on hit 1, shatters on hit 2). */
  magmaCells?: AxialCoord[];
  /** Optional board floor sockets that deactivate/silence the piece sitting on them. */
  inactiveCells?: AxialCoord[];
  /** Optional Sanctuary destination floor sockets where Relics must be delivered. */
  sanctuaryCells?: AxialCoord[];
  /** Optional starting Relic piece positions to guide into a Sanctuary. */
  relicSpawns?: AxialCoord[];
  /** Number of Relics to deliver into Sanctuary cells to win. */
  relicTarget?: number;
  /** Minimum coins required to complete the level (required on Sanctuary levels). */
  minCoins?: number;
  /** Optional starter special pieces placed on valid pivots. */
  starterSpecials?: Array<{ q: number; r: number; special: SpecialType; targetResource?: ResourceType }>;
}

export interface SavedProgress {
  unlockedLevel: number;
  walletCoins: number;
  bestCoins: Record<number, number>;
  muted: boolean;
  lives: number;
  lastLifeAt: number | null;
  extraMovesBoosts: number;
  doubleRotateBoosts: number;
  seenRegions: StoryChapterId[];
  tutorialCompleted: boolean;
  specialsTutorialCompleted?: boolean;
  obstaclesTutorialCompleted?: boolean;
}

export const MAX_LIVES = 5;
export const LIFE_REGEN_MS = 15 * 60 * 1000;

export const BOARD_RADIUS = 4;
export const HEX_SIZE = 48;
export const BOARD_VIEW_BOX_SIZE = 432;
export const MIN_CLUSTER_SIZE = 4;

export const CRYSTAL_METER_THRESHOLD = 12;
export const CRYSTAL_METER_BONUS_COINS = 150;
export const ENERGY_METER_THRESHOLD = 10;
export const MAX_DOUBLE_ROTATE_CHARGES = 3;

export const MIN_ALLOWED_RESOURCES = 4;
export const DEFAULT_SANCTUARY_MIN_COINS = 300;

export const RESOURCES: ResourceType[] = [
  'wood',
  'stone',
  'crystal',
  'energy',
  'gold',
  'berry',
  'ember',
];

export interface ResourceMeta {
  label: string;
  role: string;
  color: string;
  glow: string;
  bgTint: string;
  border: string;
  text: string;
}

export const RESOURCE_META: Record<ResourceType, ResourceMeta> = {
  wood: {
    label: 'Folha Mágica',
    role: 'Verde',
    color: '#22C55E',
    glow: 'rgba(34, 197, 94, 0.8)',
    bgTint: 'rgba(22, 163, 74, 0.22)',
    border: '#16A34A',
    text: '#86EFAC',
  },
  stone: {
    label: 'Cogumelo',
    role: 'Vermelho',
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.82)',
    bgTint: 'rgba(220, 38, 38, 0.22)',
    border: '#DC2626',
    text: '#FCA5A5',
  },
  crystal: {
    label: 'Cristal',
    role: 'Turquesa',
    color: '#14B8A6',
    glow: 'rgba(45, 212, 191, 0.86)',
    bgTint: 'rgba(20, 184, 166, 0.22)',
    border: '#0D9488',
    text: '#5EEAD4',
  },
  energy: {
    label: 'Orvalho',
    role: 'Azul',
    color: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.84)',
    bgTint: 'rgba(37, 99, 235, 0.22)',
    border: '#2563EB',
    text: '#93C5FD',
  },
  gold: {
    label: 'Flor Dourada',
    role: 'Dourado',
    color: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.86)',
    bgTint: 'rgba(234, 179, 8, 0.22)',
    border: '#EAB308',
    text: '#FEF08A',
  },
  berry: {
    label: 'Amora Roxa',
    role: 'Roxo',
    color: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.86)',
    bgTint: 'rgba(147, 51, 234, 0.22)',
    border: '#9333EA',
    text: '#E9D5FF',
  },
  ember: {
    label: 'Chama Laranja',
    role: 'Laranja',
    color: '#F97316',
    glow: 'rgba(249, 115, 22, 0.88)',
    bgTint: 'rgba(234, 88, 12, 0.22)',
    border: '#EA580C',
    text: '#FDBA74',
  },
};

export const SPECIAL_META: Record<SpecialType, { label: string; shortLabel: string; color: string }> = {
  bomb: { label: 'Bomb', shortLabel: 'BOMB', color: '#FB7185' },
  rainbow: { label: 'Rainbow Gem', shortLabel: 'RAINBOW', color: '#FDE047' },
  magnet: { label: 'Magnet', shortLabel: 'MAGNET', color: '#F87171' },
};

export const COMBO_META: Record<SpecialComboType, { label: string; bonusCoins: number }> = {
  bomb_bomb: { label: 'MEGA BLAST', bonusCoins: 100 },
  bomb_rainbow: { label: 'PRISM BLAST', bonusCoins: 120 },
  magnet_rainbow: { label: 'PRISM PULL', bonusCoins: 140 },
  magnet_bomb: { label: 'GRAVITY BLAST', bonusCoins: 160 },
};

export const BASE_COIN_VALUE = 10;

export const MULTIPLIER_TIERS: Array<{ min: number; mult: number }> = [
  { min: 30, mult: 5 },
  { min: 20, mult: 4 },
  { min: 15, mult: 3 },
  { min: 10, mult: 2 },
  { min: 6, mult: 1.5 },
  { min: 0, mult: 1 },
];

export function getMultiplier(pieceCount: number): number {
  for (const tier of MULTIPLIER_TIERS) {
    if (pieceCount >= tier.min) return tier.mult;
  }
  return 1;
}

export function getNextMultiplierInfo(pieceCount: number): {
  nextMultiplier: number | null;
  nextThreshold: number | null;
} {
  const ascending = [
    { min: 6, mult: 1.5 },
    { min: 10, mult: 2 },
    { min: 15, mult: 3 },
    { min: 20, mult: 4 },
    { min: 30, mult: 5 },
  ];
  for (const tier of ascending) {
    if (pieceCount < tier.min) {
      return { nextMultiplier: tier.mult, nextThreshold: tier.min };
    }
  }
  return { nextMultiplier: null, nextThreshold: null };
}

export function getClusterSpecialReward(size: number): SpecialType | null {
  if (size >= 8) return 'magnet';
  if (size === 7) return 'rainbow';
  if (size === 6) return 'bomb';
  return null;
}

export function getClusterBonusCoins(size: number, resource?: ResourceType): number {
  let bonus = 0;
  if (size >= 9) bonus = (size - 8) * 25 + 40;
  else if (size === 8) bonus = 40;
  else if (size === 7) bonus = 30;
  else if (size === 6) bonus = 20;
  else if (size === 5) bonus = 20;
  else if (size === 4) bonus = 10;

  // Crystal reward personality: extra shimmer bonus on large crystal clusters (6+)
  if (resource === 'crystal' && size >= 6) {
    bonus += 30;
  }
  return bonus;
}

let tileIdCounter = 1;
export function nextTileId(prefix = 't'): string {
  tileIdCounter += 1;
  return `${prefix}-${tileIdCounter}-${Math.random().toString(36).slice(2, 6)}`;
}
