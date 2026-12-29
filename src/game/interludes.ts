import { FAIRY_HOUSE_MENU_SRC } from '../components/FairyHouseBackdrop';
import {
  FAIRY_NAME,
  LUMINA_POSES,
  LUMINA_WORKSHOP_SCENES,
  STORY_CHAPTERS,
} from './story';

export type CameraMotion =
  | 'none'
  | 'zoom_in'
  | 'zoom_out'
  | 'pan_left'
  | 'pan_right'
  | 'pan_up'
  | 'pan_down'
  | 'ken_burns'
  | 'parallax_25d'
  | 'dolly_rotate'
  | 'orbit'
  | 'breathe'
  | 'shake';

export type CameraFocus = 'center' | 'top' | 'bottom' | 'left' | 'right';

export type CameraEasing = 'smooth' | 'ease_out' | 'ease_in' | 'linear';

export type SlideTransition =
  | 'fade'
  | 'slide_left'
  | 'zoom_fade'
  | 'blur_fade'
  | 'none';

export type TextAnimation = 'typewriter' | 'fade_up' | 'instant';

export type TextBoxLayout = 'below' | 'overlay';

export type TextBoxTheme = 'workshop' | 'parchment' | 'starlight' | 'forest';

export type SlideSoundCue =
  | 'none'
  | 'rainbow'
  | 'giggle'
  | 'bubble'
  | 'bonus'
  | 'victory';

export type EffectType =
  | 'snow'
  | 'petals'
  | 'sparkles'
  | 'sunbeams'
  | 'fireflies'
  | 'bubbles'
  | 'dust'
  | 'glow'
  | 'darken'
  | 'rain'
  | 'lightning';

export interface InterludeEffect {
  id: string;
  type: EffectType;
  /** 1 = slow, 2 = medium, 3 = fast */
  speed: number;
  /** 1 = subtle, 2 = balanced, 3 = rich */
  density: number;
  color: string;
  /** Seconds after slide starts when effect begins (default 0) */
  startSec?: number;
  /** Seconds after slide starts when effect ends (undefined = until slide ends) */
  endSec?: number;
  /** Soft fade-in duration in seconds (0 .. 3) */
  fadeInSec?: number;
  /** Soft fade-out duration in seconds (0 .. 3) */
  fadeOutSec?: number;
}

export type OverlayEntryAnim =
  | 'fade'
  | 'pop'
  | 'slide_up'
  | 'slide_left'
  | 'slide_right'
  | 'drop_in';

export type OverlayIdleAnim =
  | 'none'
  | 'float'
  | 'pulse'
  | 'sway'
  | 'slow_fall';

export interface InterludeOverlayLayer {
  id: string;
  label: string;
  imageSrc: string;
  /** Percentage -30..130 */
  x: number;
  /** Percentage -30..130 */
  y: number;
  /** Percentage width 10..160 */
  widthPct: number;
  /** 2D rotation degrees -180..180 */
  rotation: number;
  /** Y-axis 3D perspective rotation degrees -70..70 */
  rotateY?: number;
  /** Mirror horizontally across the Y axis */
  flipX?: boolean;
  /** Flip vertically across the X axis */
  flipY?: boolean;
  /** Opacity 0.1..1 */
  opacity: number;
  entryAnim: OverlayEntryAnim;
  /** Delay before appearing (seconds) */
  entryDelaySec: number;
  /** Entry animation duration (seconds) */
  entryDurationSec: number;
  idleAnim: OverlayIdleAnim;
}

export interface InterludeSlide {
  id: string;
  imageSrc: string;
  imageFit: 'cover' | 'contain';
  /** Scene image horizontal offset in % (-100 .. 100, default 0) */
  imagePosX?: number;
  /** Scene image vertical offset in % (-100 .. 100, default 0) */
  imagePosY?: number;
  /** Scene image scale multiplier (0.5 .. 2.5, default 1) */
  imageScale?: number;
  cameraMotion: CameraMotion;
  /** 1 = subtle, 2 = medium, 3 = dramatic */
  cameraIntensity?: 1 | 2 | 3;
  /** Anchor focal point preset for zoom & camera movements */
  cameraFocus?: CameraFocus;
  /** Precise horizontal focal point 0..100% */
  cameraFocusX?: number;
  /** Precise vertical focal point 0..100% */
  cameraFocusY?: number;
  /** Starting zoom factor (1.0 .. 2.0) */
  cameraZoomStart?: number;
  /** Maximum zoom factor the camera can reach (1.05 .. 2.5) */
  cameraZoomMax?: number;
  /** Travel distance percentage for pan/parallax/ken burns (1 .. 22) */
  cameraPanPct?: number;
  /** Camera speed multiplier (0.4 .. 2.5) */
  cameraSpeed?: number;
  /** Delay before camera starts moving (0 .. 4 seconds) */
  cameraDelaySec?: number;
  /** Easing curve for camera acceleration/deceleration */
  cameraEasing?: CameraEasing;
  /** When true, camera glides back and forth continuously */
  cameraLoop?: boolean;
  transition: SlideTransition;
  /** Duration in seconds (used for auto-advance & timeline progress) */
  durationSec: number;
  speaker: string;
  text: string;
  textAnimation: TextAnimation;
  soundCue: SlideSoundCue;
  effects: InterludeEffect[];
  overlays: InterludeOverlayLayer[];
}

export interface InterludeProject {
  id: string;
  title: string;
  updatedAt: number;
  textBoxLayout: TextBoxLayout;
  textBoxTheme: TextBoxTheme;
  autoAdvance: boolean;
  showProgressBar: boolean;
  slides: InterludeSlide[];
}

export interface GalleryAsset {
  id: string;
  label: string;
  category: 'scene' | 'character';
  src: string;
}

export const INTERLUDE_GALLERY: GalleryAsset[] = [
  {
    id: 'house_window',
    label: 'Casa da Fada (Janela)',
    category: 'scene',
    src: FAIRY_HOUSE_MENU_SRC,
  },
  {
    id: 'workshop_clean',
    label: 'Oficina da Lumina',
    category: 'scene',
    src: '/assets/aistudio/Recreate_image_without_desk_81c7c43a__1__00a28b80.jpg',
  },
  {
    id: 'workshop_messy',
    label: 'Oficina Bagunçada',
    category: 'scene',
    src: LUMINA_WORKSHOP_SCENES.messy,
  },
  {
    id: 'workshop_wide',
    label: 'Oficina (Ângulo Amplo)',
    category: 'scene',
    src: LUMINA_WORKSHOP_SCENES.wide,
  },
  {
    id: 'region_forest',
    label: 'Floresta dos Sussurros',
    category: 'scene',
    src: STORY_CHAPTERS.forest.menuBgImage,
  },
  {
    id: 'region_crystal',
    label: 'Grutas dos Cristais',
    category: 'scene',
    src: STORY_CHAPTERS.crystal.menuBgImage,
  },
  {
    id: 'region_ice',
    label: 'Reino do Gelo',
    category: 'scene',
    src: STORY_CHAPTERS.sanctuary.menuBgImage,
  },
  {
    id: 'region_fire',
    label: 'Montanhas do Fogo',
    category: 'scene',
    src: STORY_CHAPTERS.foundry.menuBgImage,
  },
  {
    id: 'region_sky',
    label: 'Ilhas Flutuantes',
    category: 'scene',
    src: STORY_CHAPTERS.citadel.menuBgImage,
  },
  {
    id: 'region_volcano',
    label: 'Vulcão de Magma',
    category: 'scene',
    src: STORY_CHAPTERS.volcano.menuBgImage,
  },
  {
    id: 'lumina_happy',
    label: 'Lumina Alegre',
    category: 'character',
    src: LUMINA_POSES.happy,
  },
  {
    id: 'lumina_clumsy',
    label: 'Lumina Atrapalhada',
    category: 'character',
    src: LUMINA_POSES.clumsy,
  },
  {
    id: 'lumina_sad',
    label: 'Lumina Triste',
    category: 'character',
    src: LUMINA_POSES.sad,
  },
  {
    id: 'lumina_crying',
    label: 'Lumina a Chorar',
    category: 'character',
    src: LUMINA_POSES.crying,
  },
  {
    id: 'lumina_wave_desk',
    label: 'Lumina a Acenar (Secretária)',
    category: 'character',
    src: '/assets/aistudio/Recreate_image_with_desk_0b339144_53aa2c5d.png',
  },
  {
    id: 'lumina_lean_desk',
    label: 'Lumina Apoiada (Secretária)',
    category: 'character',
    src: '/assets/aistudio/Remover_fundo_fada_secretaria_098f0a46_9443141b.png',
  },
  {
    id: 'lumina_gesture_desk',
    label: 'Lumina a Explicar (Secretária)',
    category: 'character',
    src: '/assets/aistudio/Person_talking_with_open_mouth_b846a010_4f056bda.png',
  },
];

export const EFFECT_CATALOG: Array<{
  type: EffectType;
  label: string;
  description: string;
  defaultColor: string;
}> = [
  {
    type: 'snow',
    label: 'Neve a cair',
    description: 'Flocos suaves a descer lentamente',
    defaultColor: '#F0F9FF',
  },
  {
    type: 'petals',
    label: 'Pétalas / Folhas',
    description: 'Pétalas a planar e rodar devagar',
    defaultColor: '#F9A8D4',
  },
  {
    type: 'sparkles',
    label: 'Brilhos Mágicos',
    description: 'Estrelas e cintilações pela cena',
    defaultColor: '#FDE047',
  },
  {
    type: 'sunbeams',
    label: 'Raios de Luz',
    description: 'Feixes diagonais suaves vindos de cima',
    defaultColor: '#FEF08A',
  },
  {
    type: 'fireflies',
    label: 'Pirilampos / Brasas',
    description: 'Pontos luminosos a subir lentamente',
    defaultColor: '#6EE7B7',
  },
  {
    type: 'bubbles',
    label: 'Bolhas Encantadas',
    description: 'Bolhas translúcidas de poção a flutuar',
    defaultColor: '#E879F9',
  },
  {
    type: 'dust',
    label: 'Poeiras ao Sol',
    description: 'Partículas douradas em suspensão',
    defaultColor: '#FEF9C3',
  },
  {
    type: 'glow',
    label: 'Aura Luminosa',
    description: 'Pulso de luz mágica no centro da imagem',
    defaultColor: '#C084FC',
  },
  {
    type: 'darken',
    label: 'Escurecer Imagem',
    description: 'Escurecimento dramático e vinheta sobre a cena',
    defaultColor: '#070914',
  },
  {
    type: 'rain',
    label: 'Chuva',
    description: 'Gotas de chuva inclinadas a cair pela cena',
    defaultColor: '#BAE6FD',
  },
  {
    type: 'lightning',
    label: 'Relâmpagos',
    description: 'Raios e clarões súbitos de trovoada no céu',
    defaultColor: '#E0F2FE',
  },
];

export const CAMERA_CATALOG: Array<{
  motion: CameraMotion;
  label: string;
  description: string;
}> = [
  {
    motion: 'none',
    label: 'Estático',
    description: 'Imagem parada sem movimento de câmara',
  },
  {
    motion: 'zoom_in',
    label: 'Aproximar (Zoom In)',
    description: 'Aproxima suavemente para o ponto de foco',
  },
  {
    motion: 'zoom_out',
    label: 'Afastar (Zoom Out)',
    description: 'Começa perto e abre o plano devagar',
  },
  {
    motion: 'parallax_25d',
    label: 'Parallax 2.5D',
    description: 'Fundo, efeitos e camadas movem-se com profundidade',
  },
  {
    motion: 'ken_burns',
    label: 'Ken Burns (Diagonal)',
    description: 'Zoom cinematográfico combinado com deslize',
  },
  {
    motion: 'pan_left',
    label: 'Pan Esquerda',
    description: 'Câmara desliza suavemente para a esquerda',
  },
  {
    motion: 'pan_right',
    label: 'Pan Direita',
    description: 'Câmara desliza suavemente para a direita',
  },
  {
    motion: 'pan_up',
    label: 'Subir (Tilt Cima)',
    description: 'Revelação vertical de baixo para cima',
  },
  {
    motion: 'pan_down',
    label: 'Descer (Tilt Baixo)',
    description: 'Revelação vertical de cima para baixo',
  },
  {
    motion: 'dolly_rotate',
    label: 'Zoom + Rodar',
    description: 'Aproxima com ligeira rotação cinematográfica',
  },
  {
    motion: 'orbit',
    label: 'Flutuar Circular',
    description: 'Câmara percorre um arco suave em torno da cena',
  },
  {
    motion: 'breathe',
    label: 'Respiração Suave',
    description: 'Flutuação orgânica contínua da câmara',
  },
  {
    motion: 'shake',
    label: 'Tremor Dramático',
    description: 'Vibração de impacto (ideal para explosões)',
  },
];

const STORAGE_PROJECTS_KEY = 'hexamatch_custom_interludes_v1';
const STORAGE_ACTIVE_ID_KEY = 'hexamatch_active_intro_id_v1';

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createStarterInterlude(): InterludeProject {
  return {
    id: 'starter-lumina-intro',
    title: 'Introdução: Oficina da Lumina',
    updatedAt: Date.now(),
    textBoxLayout: 'below',
    textBoxTheme: 'workshop',
    autoAdvance: true,
    showProgressBar: true,
    slides: [
      {
        id: 'slide-1',
        imageSrc: FAIRY_HOUSE_MENU_SRC,
        imageFit: 'cover',
        cameraMotion: 'pan_right',
        transition: 'fade',
        durationSec: 5.5,
        speaker: 'Narrador',
        text: 'No alto da árvore encantada, a oficina da Fada Lumina acorda coberta de luz e poções a borbulhar.',
        textAnimation: 'typewriter',
        soundCue: 'rainbow',
        effects: [
          { id: 'fx-s1-1', type: 'sunbeams', speed: 1, density: 2, color: '#FEF08A' },
          { id: 'fx-s1-2', type: 'snow', speed: 1, density: 2, color: '#F0F9FF' },
          { id: 'fx-s1-3', type: 'sparkles', speed: 1, density: 2, color: '#FDE047' },
        ],
        overlays: [],
      },
      {
        id: 'slide-2',
        imageSrc: '/assets/aistudio/Recreate_image_without_desk_81c7c43a__1__00a28b80.jpg',
        imageFit: 'cover',
        cameraMotion: 'parallax_25d',
        cameraIntensity: 2,
        cameraFocus: 'center',
        cameraLoop: true,
        transition: 'zoom_fade',
        durationSec: 6.0,
        speaker: FAIRY_NAME,
        text: 'Olá! Ainda bem que chegaste! Aceitei encomendas de poções de todo o reino e preciso da tua ajuda!',
        textAnimation: 'typewriter',
        soundCue: 'giggle',
        effects: [
          { id: 'fx-s2-1', type: 'dust', speed: 1, density: 2, color: '#FEF9C3' },
          { id: 'fx-s2-2', type: 'sparkles', speed: 2, density: 2, color: '#FDE047' },
        ],
        overlays: [
          {
            id: 'ov-s2-1',
            label: 'Fada Lumina',
            imageSrc: LUMINA_POSES.happy,
            x: 52,
            y: 56,
            widthPct: 76,
            rotation: 0,
            opacity: 1,
            entryAnim: 'pop',
            entryDelaySec: 0.45,
            entryDurationSec: 0.75,
            idleAnim: 'float',
          },
        ],
      },
      {
        id: 'slide-3',
        imageSrc: STORY_CHAPTERS.forest.menuBgImage,
        imageFit: 'cover',
        cameraMotion: 'zoom_in',
        transition: 'blur_fade',
        durationSec: 6.0,
        speaker: FAIRY_NAME,
        text: 'Vamos explorar a Floresta dos Sussurros e recolher todas as essências mágicas juntos!',
        textAnimation: 'typewriter',
        soundCue: 'bonus',
        effects: [
          { id: 'fx-s3-1', type: 'petals', speed: 1, density: 2, color: '#86EFAC' },
          { id: 'fx-s3-2', type: 'fireflies', speed: 1, density: 2, color: '#FDE047' },
        ],
        overlays: [
          {
            id: 'ov-s3-1',
            label: 'Lumina Pronta',
            imageSrc: LUMINA_POSES.clumsy,
            x: 50,
            y: 60,
            widthPct: 68,
            rotation: 0,
            opacity: 1,
            entryAnim: 'slide_up',
            entryDelaySec: 0.5,
            entryDurationSec: 0.7,
            idleAnim: 'float',
          },
        ],
      },
    ],
  };
}

export function createBlankSlide(index: number): InterludeSlide {
  return {
    id: makeId('slide'),
    imageSrc: FAIRY_HOUSE_MENU_SRC,
    imageFit: 'cover',
    imagePosX: 0,
    imagePosY: 0,
    imageScale: 1,
    cameraMotion: 'zoom_in',
    cameraIntensity: 2,
    cameraFocus: 'center',
    cameraLoop: false,
    transition: 'fade',
    durationSec: 5.0,
    speaker: FAIRY_NAME,
    text: `Cena ${index + 1} — escreve aqui o texto desta parte da introdução.`,
    textAnimation: 'typewriter',
    soundCue: 'none',
    effects: [{ id: makeId('fx'), type: 'sparkles', speed: 1, density: 2, color: '#FDE047' }],
    overlays: [],
  };
}

export function createBlankProject(title = 'Novo Interlúdio'): InterludeProject {
  return {
    id: makeId('interlude'),
    title,
    updatedAt: Date.now(),
    textBoxLayout: 'below',
    textBoxTheme: 'workshop',
    autoAdvance: true,
    showProgressBar: true,
    slides: [createBlankSlide(0)],
  };
}

export function loadInterludes(): InterludeProject[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (!raw) return [createStarterInterlude()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [createStarterInterlude()];
  } catch {
    return [createStarterInterlude()];
  }
}

export function saveInterludes(projects: InterludeProject[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveIntroId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function saveActiveIntroId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(STORAGE_ACTIVE_ID_KEY, id);
    } else {
      window.localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function validateImportedInterlude(raw: unknown): InterludeProject | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<InterludeProject>;
  if (!Array.isArray(obj.slides) || obj.slides.length === 0) return null;

  const slides: InterludeSlide[] = obj.slides.map((s, idx) => ({
    id: typeof s?.id === 'string' && s.id ? s.id : makeId(`slide-${idx}`),
    imageSrc: typeof s?.imageSrc === 'string' && s.imageSrc ? s.imageSrc : FAIRY_HOUSE_MENU_SRC,
    imageFit: s?.imageFit === 'contain' ? 'contain' : 'cover',
    imagePosX:
      typeof s?.imagePosX === 'number' && Number.isFinite(s.imagePosX)
        ? Math.max(-100, Math.min(100, s.imagePosX))
        : 0,
    imagePosY:
      typeof s?.imagePosY === 'number' && Number.isFinite(s.imagePosY)
        ? Math.max(-100, Math.min(100, s.imagePosY))
        : 0,
    imageScale:
      typeof s?.imageScale === 'number' && Number.isFinite(s.imageScale)
        ? Math.max(0.5, Math.min(2.5, s.imageScale))
        : 1,
    cameraMotion:
      s?.cameraMotion &&
      [
        'none',
        'zoom_in',
        'zoom_out',
        'pan_left',
        'pan_right',
        'pan_up',
        'pan_down',
        'ken_burns',
        'parallax_25d',
        'dolly_rotate',
        'orbit',
        'breathe',
        'shake',
      ].includes(s.cameraMotion)
        ? s.cameraMotion
        : 'none',
    cameraIntensity: s?.cameraIntensity === 1 || s?.cameraIntensity === 3 ? s.cameraIntensity : 2,
    cameraFocus:
      s?.cameraFocus && ['center', 'top', 'bottom', 'left', 'right'].includes(s.cameraFocus)
        ? s.cameraFocus
        : 'center',
    cameraFocusX:
      typeof s?.cameraFocusX === 'number' && Number.isFinite(s.cameraFocusX)
        ? Math.max(0, Math.min(100, s.cameraFocusX))
        : undefined,
    cameraFocusY:
      typeof s?.cameraFocusY === 'number' && Number.isFinite(s.cameraFocusY)
        ? Math.max(0, Math.min(100, s.cameraFocusY))
        : undefined,
    cameraZoomStart:
      typeof s?.cameraZoomStart === 'number' && Number.isFinite(s.cameraZoomStart)
        ? Math.max(1, Math.min(2, s.cameraZoomStart))
        : undefined,
    cameraZoomMax:
      typeof s?.cameraZoomMax === 'number' && Number.isFinite(s.cameraZoomMax)
        ? Math.max(1.05, Math.min(2.5, s.cameraZoomMax))
        : undefined,
    cameraPanPct:
      typeof s?.cameraPanPct === 'number' && Number.isFinite(s.cameraPanPct)
        ? Math.max(1, Math.min(22, s.cameraPanPct))
        : undefined,
    cameraSpeed:
      typeof s?.cameraSpeed === 'number' && Number.isFinite(s.cameraSpeed)
        ? Math.max(0.4, Math.min(2.5, s.cameraSpeed))
        : undefined,
    cameraDelaySec:
      typeof s?.cameraDelaySec === 'number' && Number.isFinite(s.cameraDelaySec)
        ? Math.max(0, Math.min(4, s.cameraDelaySec))
        : undefined,
    cameraEasing:
      s?.cameraEasing && ['smooth', 'ease_out', 'ease_in', 'linear'].includes(s.cameraEasing)
        ? s.cameraEasing
        : undefined,
    cameraLoop: Boolean(s?.cameraLoop),
    transition:
      s?.transition &&
      ['fade', 'slide_left', 'zoom_fade', 'blur_fade', 'none'].includes(s.transition)
        ? s.transition
        : 'fade',
    durationSec:
      typeof s?.durationSec === 'number' && Number.isFinite(s.durationSec)
        ? Math.max(1, Math.min(30, s.durationSec))
        : 5,
    speaker: typeof s?.speaker === 'string' ? s.speaker : '',
    text: typeof s?.text === 'string' ? s.text : '',
    textAnimation:
      s?.textAnimation && ['typewriter', 'fade_up', 'instant'].includes(s.textAnimation)
        ? s.textAnimation
        : 'typewriter',
    soundCue:
      s?.soundCue &&
      ['none', 'rainbow', 'giggle', 'bubble', 'bonus', 'victory'].includes(s.soundCue)
        ? s.soundCue
        : 'none',
    effects: Array.isArray(s?.effects)
      ? s.effects.map((fx, fxIdx) => {
          const startSec =
            typeof fx?.startSec === 'number' && Number.isFinite(fx.startSec)
              ? Math.max(0, Math.min(30, fx.startSec))
              : undefined;
          const endSec =
            typeof fx?.endSec === 'number' && Number.isFinite(fx.endSec)
              ? Math.max(startSec ?? 0, Math.min(30, fx.endSec))
              : undefined;
          const fadeInSec =
            typeof fx?.fadeInSec === 'number' && Number.isFinite(fx.fadeInSec)
              ? Math.max(0, Math.min(3, fx.fadeInSec))
              : undefined;
          const fadeOutSec =
            typeof fx?.fadeOutSec === 'number' && Number.isFinite(fx.fadeOutSec)
              ? Math.max(0, Math.min(3, fx.fadeOutSec))
              : undefined;
          return {
            id: typeof fx?.id === 'string' && fx.id ? fx.id : makeId(`fx-${fxIdx}`),
            type: fx?.type ?? 'sparkles',
            speed: typeof fx?.speed === 'number' ? Math.max(1, Math.min(3, fx.speed)) : 1,
            density: typeof fx?.density === 'number' ? Math.max(1, Math.min(3, fx.density)) : 2,
            color: typeof fx?.color === 'string' && fx.color ? fx.color : '#FDE047',
            ...(startSec !== undefined ? { startSec } : {}),
            ...(endSec !== undefined ? { endSec } : {}),
            ...(fadeInSec !== undefined ? { fadeInSec } : {}),
            ...(fadeOutSec !== undefined ? { fadeOutSec } : {}),
          };
        })
      : [],
    overlays: Array.isArray(s?.overlays) ? s.overlays : [],
  }));

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : makeId('interlude'),
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : 'Interlúdio Importado',
    updatedAt: Date.now(),
    textBoxLayout: obj.textBoxLayout === 'overlay' ? 'overlay' : 'below',
    textBoxTheme:
      obj.textBoxTheme && ['workshop', 'parchment', 'starlight', 'forest'].includes(obj.textBoxTheme)
        ? obj.textBoxTheme
        : 'workshop',
    autoAdvance: obj.autoAdvance !== false,
    showProgressBar: obj.showProgressBar !== false,
    slides,
  };
}

/**
 * Reads an uploaded image file and resizes it cleanly on an offscreen canvas
 * so it stays sharp on 9:16 displays while keeping localStorage light.
 * Preserves PNG transparency when preserveAlpha is true.
 */
export function readImageFileAsDataUrl(
  file: File,
  maxDimension = 960,
  preserveAlpha = false
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Ficheiro vazio.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const w = img.naturalWidth || 1;
        const h = img.naturalHeight || 1;
        const scale = Math.min(1, maxDimension / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const isPngOrWebp =
          preserveAlpha || file.type === 'image/png' || file.type === 'image/webp';
        try {
          if (isPngOrWebp) {
            resolve(canvas.toDataURL('image/png'));
          } else {
            resolve(canvas.toDataURL('image/jpeg', 0.84));
          }
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
