import { getRecipeForLevel } from './fairy';
import {
  CameraMotion,
  EffectType,
  InterludeEffect,
  makeId,
} from './interludes';
import { getLevelDefinition, LEVELS } from './levels';
import { FAIRY_NAME, getStoryChapter, LUMINA_POSES } from './story';
import { LevelDefinition } from './types';

export type LevelPanelKind = 'entry' | 'victory' | 'defeat';

export type PanelEnterAnim =
  | 'pop_spring'
  | 'slide_up'
  | 'drop_bounce'
  | 'zoom_fade'
  | 'flip_y'
  | 'fade';

export type PanelHeroIdleAnim = 'none' | 'float' | 'bounce' | 'pulse' | 'sway';

export type PanelTheme = 'workshop' | 'royal' | 'starlight' | 'forest' | 'crimson';

export type PanelLayoutMode = 'card' | 'fullscreen';

export type PanelSoundCue =
  | 'none'
  | 'victory'
  | 'giggle'
  | 'rainbow'
  | 'bonus'
  | 'bubble';

export interface CustomRewardBadge {
  id: string;
  label: string;
  value: string;
  color: string;
}

export interface LevelPanelConfig {
  id: string;
  /** 'default' applies to all levels without a specific override, or '0', '1'..'19', or customId */
  levelKey: string;
  kind: LevelPanelKind;
  enabled: boolean;
  layout: PanelLayoutMode;
  theme: PanelTheme;
  enterAnim: PanelEnterAnim;
  bgCamera: CameraMotion;
  soundCue: PanelSoundCue;

  /** Copy */
  badgeText: string;
  title: string;
  subtitle: string;
  message: string;
  primaryButtonLabel: string;

  /** Visuals */
  bgImageSrc: string;
  bgOpacity: number;
  heroImageSrc: string;
  heroWidthPct: number;
  heroX: number;
  heroY: number;
  heroFlipX: boolean;
  heroIdleAnim: PanelHeroIdleAnim;

  /** Atmospheric & celebration particles */
  effects: InterludeEffect[];

  /** Earned values & stats toggles */
  animateCounters: boolean;
  showStars: boolean;
  showCoins: boolean;
  showMoves: boolean;
  showObjectives: boolean;
  showWallet: boolean;
  showBestScore: boolean;
  /** Extra bonus coins shown on entry/result (and granted on victory!) */
  bonusCoins: number;
  /** Extra custom reward rows/chips (e.g., "+150 XP", "+1 Poção", etc.) */
  customRewards: CustomRewardBadge[];

  updatedAt: number;
}

/** Map keyed by `${levelKey}:${kind}` */
export type LevelPanelsStore = Record<string, LevelPanelConfig>;

export const PANEL_ENTER_ANIM_OPTIONS: Array<{
  value: PanelEnterAnim;
  label: string;
  description: string;
}> = [
  { value: 'pop_spring', label: 'Surgir Elástico', description: 'Salto suave com energia mágica' },
  { value: 'slide_up', label: 'Subir de Baixo', description: 'Desliza de baixo para o centro' },
  { value: 'drop_bounce', label: 'Cair de Cima', description: 'Cai do topo com ressalto leve' },
  { value: 'zoom_fade', label: 'Zoom Suave', description: 'Aproxima com fade cinematográfico' },
  { value: 'flip_y', label: 'Virar Eixo Y (3D)', description: 'Roda em perspetiva 3D ao abrir' },
  { value: 'fade', label: 'Fade Simples', description: 'Aparece suavemente sem deslocar' },
];

export const PANEL_THEME_OPTIONS: Array<{
  value: PanelTheme;
  label: string;
  swatch: string;
}> = [
  { value: 'workshop', label: 'Oficina Mágica', swatch: '#2E1E4A' },
  { value: 'royal', label: 'Dourado Real', swatch: '#4B3314' },
  { value: 'starlight', label: 'Noite Estrelada', swatch: '#13243F' },
  { value: 'forest', label: 'Floresta', swatch: '#14382A' },
  { value: 'crimson', label: 'Fogo & Vulcão', swatch: '#471822' },
];

export const PANEL_CAMERA_OPTIONS: Array<{ value: CameraMotion; label: string }> = [
  { value: 'none', label: 'Estático' },
  { value: 'zoom_in', label: 'Aproximar (Zoom In)' },
  { value: 'zoom_out', label: 'Afastar (Zoom Out)' },
  { value: 'pan_right', label: 'Pan Suave' },
  { value: 'breathe', label: 'Respiração Suave' },
  { value: 'parallax_25d', label: 'Parallax 2.5D' },
];

export const PANEL_HERO_IDLE_OPTIONS: Array<{ value: PanelHeroIdleAnim; label: string }> = [
  { value: 'none', label: 'Parado' },
  { value: 'float', label: 'Flutuar' },
  { value: 'bounce', label: 'Saltitar' },
  { value: 'pulse', label: 'Pulsar' },
  { value: 'sway', label: 'Embalar' },
];

export const PANEL_SOUND_OPTIONS: Array<{ value: PanelSoundCue; label: string }> = [
  { value: 'none', label: 'Sem Som' },
  { value: 'rainbow', label: 'Brilho Mágico' },
  { value: 'giggle', label: 'Risada da Fada' },
  { value: 'bonus', label: 'Sino Cristalino' },
  { value: 'bubble', label: 'Bolhas de Poção' },
  { value: 'victory', label: 'Acorde de Vitória' },
];

export const PANEL_KIND_META: Record<
  LevelPanelKind,
  { label: string; shortLabel: string; description: string }
> = {
  entry: {
    label: 'Entrada do Nível',
    shortLabel: 'Entrada',
    description: 'Aparece antes do tabuleiro abrir, apresentando objetivos e prémios.',
  },
  victory: {
    label: 'Resultado: Vitória',
    shortLabel: 'Vitória',
    description: 'Aparece quando o jogador vence o nível com moedas, estrelas e bónus.',
  },
  defeat: {
    label: 'Resultado: Derrota',
    shortLabel: 'Derrota',
    description: 'Aparece quando acabam as jogadas, incentivando a tentar de novo.',
  },
};

const STORAGE_KEY = 'hexamatch_level_panels_v1';

export function getLevelKeyForDef(level: LevelDefinition): string {
  if (level.isCustom && level.customId) return level.customId;
  return String(level.level);
}

export function getPanelStoreKey(levelKey: string, kind: LevelPanelKind): string {
  return `${levelKey}:${kind}`;
}

export function createDefaultPanelConfig(
  levelKey: string,
  kind: LevelPanelKind,
  customLevels: LevelDefinition[] = []
): LevelPanelConfig {
  const isDefault = levelKey === 'default';
  const customMatch = customLevels.find((c) => c.customId === levelKey);
  const numericLevel = Number(levelKey);
  const lvlDef: LevelDefinition =
    customMatch ??
    (Number.isFinite(numericLevel) && !isDefault
      ? getLevelDefinition(numericLevel)
      : LEVELS[0]);

  const chapter = getStoryChapter(lvlDef.storyChapter);
  const recipe = getRecipeForLevel(lvlDef.level);

  const levelBadge = isDefault
    ? 'Todos os Níveis'
    : lvlDef.isCustom
      ? 'Nível Personalizado'
      : lvlDef.level === 0
        ? 'Tutorial · Casa da Fada'
        : `Nível ${lvlDef.level} · ${chapter.title}`;

  if (kind === 'entry') {
    return {
      id: makeId('lp'),
      levelKey,
      kind,
      enabled: false,
      layout: 'card',
      theme: 'workshop',
      enterAnim: 'pop_spring',
      bgCamera: 'zoom_in',
      soundCue: 'rainbow',
      badgeText: levelBadge,
      title: isDefault ? 'Prepara o Caldeirão!' : lvlDef.title,
      subtitle: isDefault ? 'Encomenda da Fada Lumina' : recipe.name,
      message: isDefault
        ? 'Junta 4 ou mais essências iguais para cumprir os objetivos antes de acabarem as jogadas!'
        : lvlDef.storyLine || recipe.orderText,
      primaryButtonLabel: 'Começar Nível',
      bgImageSrc: chapter.menuBgImage,
      bgOpacity: 0.45,
      heroImageSrc: LUMINA_POSES.happy,
      heroWidthPct: 48,
      heroX: 50,
      heroY: 50,
      heroFlipX: false,
      heroIdleAnim: 'float',
      effects: [
        { id: makeId('fx'), type: 'sparkles', speed: 1, density: 2, color: '#FDE047' },
      ],
      animateCounters: true,
      showStars: false,
      showCoins: Boolean(lvlDef.minCoins && lvlDef.minCoins > 0),
      showMoves: true,
      showObjectives: true,
      showWallet: false,
      showBestScore: true,
      bonusCoins: 0,
      customRewards: [],
      updatedAt: Date.now(),
    };
  }

  if (kind === 'victory') {
    return {
      id: makeId('lp'),
      levelKey,
      kind,
      enabled: false,
      layout: 'card',
      theme: 'royal',
      enterAnim: 'pop_spring',
      bgCamera: 'parallax_25d',
      soundCue: 'victory',
      badgeText: levelBadge,
      title: 'Poção Pronta!',
      subtitle: isDefault ? `Vitória com a ${FAIRY_NAME}` : recipe.name,
      message: isDefault
        ? 'Fantástico! Conseguiste todas as essências e a encomenda ficou brilhante!'
        : recipe.successQuip,
      primaryButtonLabel: 'Próximo Nível',
      bgImageSrc: chapter.menuBgImage,
      bgOpacity: 0.42,
      heroImageSrc: LUMINA_POSES.happy,
      heroWidthPct: 52,
      heroX: 50,
      heroY: 50,
      heroFlipX: false,
      heroIdleAnim: 'bounce',
      effects: [
        { id: makeId('fx'), type: 'sparkles', speed: 2, density: 3, color: '#FDE047' },
        { id: makeId('fx'), type: 'petals', speed: 1, density: 2, color: '#F9A8D4' },
      ],
      animateCounters: true,
      showStars: true,
      showCoins: true,
      showMoves: true,
      showObjectives: true,
      showWallet: true,
      showBestScore: true,
      bonusCoins: 50,
      customRewards: [
        { id: makeId('rew'), label: 'Bónus Fada', value: '+1 Poção', color: '#F59E0B' },
      ],
      updatedAt: Date.now(),
    };
  }

  // defeat
  return {
    id: makeId('lp'),
    levelKey,
    kind,
    enabled: false,
    layout: 'card',
    theme: 'crimson',
    enterAnim: 'drop_bounce',
    bgCamera: 'breathe',
    soundCue: 'bubble',
    badgeText: levelBadge,
    title: 'Ups! Fumo Colorido!',
    subtitle: isDefault ? 'Quase conseguiste!' : recipe.name,
    message: isDefault
      ? 'O caldeirão fez um estouro cor-de-rosa! Respira fundo e tenta outra vez!'
      : recipe.failQuip,
    primaryButtonLabel: 'Tentar de Novo',
    bgImageSrc: chapter.menuBgImage,
    bgOpacity: 0.36,
    heroImageSrc: LUMINA_POSES.clumsy,
    heroWidthPct: 50,
    heroX: 50,
    heroY: 50,
    heroFlipX: false,
    heroIdleAnim: 'sway',
    effects: [
      { id: makeId('fx'), type: 'bubbles', speed: 1, density: 2, color: '#E879F9' },
    ],
    animateCounters: true,
    showStars: false,
    showCoins: true,
    showMoves: false,
    showObjectives: true,
    showWallet: true,
    showBestScore: true,
    bonusCoins: 0,
    customRewards: [],
    updatedAt: Date.now(),
  };
}

export function loadLevelPanels(): LevelPanelsStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as LevelPanelsStore;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveLevelPanels(store: LevelPanelsStore): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the active custom panel for a level & kind.
 * Checks level-specific config first; if not present or disabled, falls back to 'default'.
 */
export function resolveActiveLevelPanel(
  store: LevelPanelsStore,
  level: LevelDefinition,
  kind: LevelPanelKind
): LevelPanelConfig | null {
  const specificKey = getPanelStoreKey(getLevelKeyForDef(level), kind);
  const specific = store[specificKey];
  if (specific && specific.enabled) return specific;

  const fallbackKey = getPanelStoreKey('default', kind);
  const fallback = store[fallbackKey];
  if (fallback && fallback.enabled) return fallback;

  return null;
}

export function computeLevelStars(won: boolean, movesLeft: number, totalMoves: number): number {
  if (!won) return 0;
  const ratio = totalMoves > 0 ? movesLeft / totalMoves : 0;
  if (ratio >= 0.28 || movesLeft >= 6) return 3;
  if (ratio >= 0.12 || movesLeft >= 3) return 2;
  return 1;
}

export function validateImportedPanelConfig(
  raw: unknown,
  fallbackLevelKey: string,
  fallbackKind: LevelPanelKind
): LevelPanelConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<LevelPanelConfig>;
  if (typeof obj.title !== 'string') return null;

  const base = createDefaultPanelConfig(fallbackLevelKey, fallbackKind);
  const validEffects: InterludeEffect[] = Array.isArray(obj.effects)
    ? obj.effects.filter(
        (fx): fx is InterludeEffect =>
          Boolean(fx && typeof fx.id === 'string' && typeof fx.type === 'string')
      )
    : base.effects;

  const validRewards: CustomRewardBadge[] = Array.isArray(obj.customRewards)
    ? obj.customRewards
        .filter((r): r is CustomRewardBadge => Boolean(r && typeof r.label === 'string'))
        .map((r) => ({
          id: typeof r.id === 'string' && r.id ? r.id : makeId('rew'),
          label: r.label.slice(0, 28),
          value: typeof r.value === 'string' ? r.value.slice(0, 20) : '',
          color: typeof r.color === 'string' && r.color ? r.color : '#F59E0B',
        }))
    : base.customRewards;

  return {
    ...base,
    ...obj,
    id: typeof obj.id === 'string' && obj.id ? obj.id : base.id,
    levelKey: fallbackLevelKey,
    kind: fallbackKind,
    enabled: obj.enabled !== false,
    bgOpacity:
      typeof obj.bgOpacity === 'number' && Number.isFinite(obj.bgOpacity)
        ? Math.max(0.1, Math.min(1, obj.bgOpacity))
        : base.bgOpacity,
    heroWidthPct:
      typeof obj.heroWidthPct === 'number' && Number.isFinite(obj.heroWidthPct)
        ? Math.max(20, Math.min(130, obj.heroWidthPct))
        : base.heroWidthPct,
    heroX:
      typeof obj.heroX === 'number' && Number.isFinite(obj.heroX)
        ? Math.max(0, Math.min(100, obj.heroX))
        : base.heroX,
    heroY:
      typeof obj.heroY === 'number' && Number.isFinite(obj.heroY)
        ? Math.max(-20, Math.min(120, obj.heroY))
        : base.heroY,
    bonusCoins:
      typeof obj.bonusCoins === 'number' && Number.isFinite(obj.bonusCoins)
        ? Math.max(0, Math.min(5000, Math.round(obj.bonusCoins)))
        : base.bonusCoins,
    effects: validEffects.map((e) => ({
      ...e,
      type: e.type as EffectType,
    })),
    customRewards: validRewards,
    updatedAt: Date.now(),
  };
}
