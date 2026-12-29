import bgMenuKingdom from '../assets/images/bg_menu_kingdom_1798389880214.jpg';
import bgFlorestaSussurros from '../assets/images/region_floresta_sussurros_1798394324111.jpg';
import bgGrutasCristais from '../assets/images/region_grutas_cristais_1798394324677.jpg';
import bgReinoGelo from '../assets/images/region_reino_gelo_1798394325162.jpg';
import bgMontanhasFogo from '../assets/images/region_montanhas_fogo_1798394325144.jpg';
import bgIlhasFlutuantes from '../assets/images/region_ilhas_flutuantes_1798394325395.jpg';
import menuFlorestaSussurros from '../assets/images/menu_floresta_sussurros_1798395859879.jpg';
import menuGrutasCristais from '../assets/images/menu_grutas_cristais_1798395858956.jpg';
import menuReinoGelo from '../assets/images/menu_reino_gelo_1798395861195.jpg';
import menuMontanhasFogo from '../assets/images/menu_montanhas_fogo_1798395862126.jpg';
import menuIlhasFlutuantes from '../assets/images/menu_ilhas_flutuantes_1798395862720.jpg';
import bgVulcaoMagma from '../assets/images/region_vulcao_magma_1798399002869.jpg';
import menuVulcaoMagma from '../assets/images/menu_vulcao_magma_1798399005159.jpg';
import { StoryChapterId } from './types';

export const GAME_TITLE = 'HexaMatch';
export const GAME_SUBTITLE = 'A Fada das Mil Poções';
export const FAIRY_NAME = 'Fada Lumina';
export const MENU_BACKDROP_SRC = bgMenuKingdom;

export const LUMINA_POSES = {
  happy: '/assets/aistudio/unnamed_e666ddda.png',
  clumsy: '/assets/aistudio/Sem_objetos_e1e99718_a681e20f.png',
  sad: '/assets/aistudio/Triste_outra_postura_1904af07_af50cb87.png',
  crying: '/assets/aistudio/Chorar__muda_postura_6c63475c_6dcda8f2.png',
} as const;

export const LUMINA_WORKSHOP_SCENES = {
  window: '/assets/aistudio/Facing_the_round_window_f6983c4f_e8c233d2.jpg',
  messy: '/assets/aistudio/Retira_fairy_Alguma_bagun_u00e7a_fae80e4f_2b9f8864.jpg',
  wide: '/assets/aistudio/Outro__ngulo_6c061363_ba36f975.jpg',
} as const;

export const FAIRY_PORTRAIT_SRC = LUMINA_POSES.happy;

export type RegionAtmosphereKind = 'fireflies' | 'crystals' | 'snow' | 'embers' | 'stars';

export interface StoryChapter {
  id: StoryChapterId;
  chapterNumber: number;
  title: string;
  subtitle: string;
  essences: string;
  creatures: string;
  introLine: string;
  atmosphere: RegionAtmosphereKind;
  /** Gameplay backdrop tailored for crisp board contrast. */
  bgImage: string;
  /** Dedicated scenic title-screen illustration distinct from the gameplay backdrop. */
  menuBgImage: string;
  accentColor: string;
  fallbackGradient: string;
  rimTop: string;
  rimBottom: string;
  rimStroke: string;
  scrimTop: string;
  scrimCenter: string;
  scrimBottom: string;
}

/**
 * Modular Region Theme Registry for "HexaMatch: A Fada das Mil Poções".
 * Internal StoryChapterId keys remain compatible with all saved levels and custom JSONs.
 */
export const STORY_CHAPTERS: Record<StoryChapterId, StoryChapter> = {
  forest: {
    id: 'forest',
    chapterNumber: 1,
    title: 'Floresta dos Sussurros',
    subtitle: 'Árvores gigantes, cogumelos luminosos e criaturas sonolentas.',
    essences: 'Madeira · Flores · Pólen · Cogumelos',
    creatures: 'Duendes de Musgo',
    introLine:
      'Ai, que trapalhada! Deixei cair o saco de pólen e os cogumelos fugiram entre as árvores. Ajuda-me a apanhar estas essências!',
    atmosphere: 'fireflies',
    bgImage: bgFlorestaSussurros,
    menuBgImage: menuFlorestaSussurros,
    accentColor: '#4ADE80',
    fallbackGradient: 'linear-gradient(180deg, #163C2F 0%, #0C231A 55%, #122E21 100%)',
    rimTop: '#8C5B32',
    rimBottom: '#422814',
    rimStroke: '#F2C166',
    scrimTop: 'rgba(8, 22, 16, 0.34)',
    scrimCenter: 'rgba(7, 20, 14, 0.56)',
    scrimBottom: 'rgba(8, 20, 15, 0.58)',
  },
  crystal: {
    id: 'crystal',
    chapterNumber: 2,
    title: 'Grutas dos Cristais',
    subtitle: 'Cavernas de ametista, rios luminosos e pedras lunares.',
    essences: 'Cristal · Minerais · Pedras Lunares',
    creatures: 'Pirilampos de Quartzo',
    introLine:
      'Cuidado com as Casas Nulas aqui em baixo! Um espirro meu silenciou metade dos frascos, mas os cristais ainda brilham!',
    atmosphere: 'crystals',
    bgImage: bgGrutasCristais,
    menuBgImage: menuGrutasCristais,
    accentColor: '#E879F9',
    fallbackGradient: 'linear-gradient(180deg, #2D1850 0%, #14112E 55%, #1D1840 100%)',
    rimTop: '#6B49A8',
    rimBottom: '#301E56',
    rimStroke: '#E879F9',
    scrimTop: 'rgba(14, 10, 32, 0.32)',
    scrimCenter: 'rgba(13, 11, 30, 0.52)',
    scrimBottom: 'rgba(12, 10, 28, 0.58)',
  },
  sanctuary: {
    id: 'sanctuary',
    chapterNumber: 3,
    title: 'Reino do Gelo',
    subtitle: 'Montanhas geladas, lagos congelados e aldeias sob a aurora.',
    essences: 'Gelo · Neve · Água Encantada',
    creatures: 'Espíritos da Aurora',
    introLine:
      'Brrr! Quis arrefecer uma sopa quente e congelei o lago todo! Descongela as peças a rodar e leva as Relíquias ao Santuário!',
    atmosphere: 'snow',
    bgImage: bgReinoGelo,
    menuBgImage: menuReinoGelo,
    accentColor: '#7DD3FC',
    fallbackGradient: 'linear-gradient(180deg, #17415C 0%, #0D2536 55%, #123348 100%)',
    rimTop: '#3C7DA3',
    rimBottom: '#1B4058',
    rimStroke: '#BAE6FD',
    scrimTop: 'rgba(10, 24, 38, 0.34)',
    scrimCenter: 'rgba(10, 26, 42, 0.64)',
    scrimBottom: 'rgba(9, 22, 36, 0.58)',
  },
  foundry: {
    id: 'foundry',
    chapterNumber: 4,
    title: 'Montanhas do Fogo',
    subtitle: 'Vulcões alegres, brasas douradas e dragões simpáticos.',
    essences: 'Fogo · Brasas · Pedra Vulcânica',
    creatures: 'Dragões Bebés',
    introLine:
      'Não te assustes com o dragãozinho — ele adora pipocas de brasa! Só preciso de energia e cristais antes que o caldeirão ferva demais!',
    atmosphere: 'embers',
    bgImage: bgMontanhasFogo,
    menuBgImage: menuMontanhasFogo,
    accentColor: '#FB923C',
    fallbackGradient: 'linear-gradient(180deg, #4B2214 0%, #26120B 55%, #3B1B0F 100%)',
    rimTop: '#A85A26',
    rimBottom: '#4E260D',
    rimStroke: '#FDBA74',
    scrimTop: 'rgba(26, 12, 8, 0.30)',
    scrimCenter: 'rgba(24, 12, 8, 0.52)',
    scrimBottom: 'rgba(24, 11, 7, 0.56)',
  },
  citadel: {
    id: 'citadel',
    chapterNumber: 5,
    title: 'Ilhas Flutuantes',
    subtitle: 'Ilhas suspensas, arco-íris e estrelas cadentes.',
    essences: 'Vento · Nuvens · Estrelas · Luz',
    creatures: 'Pássaros de Luz',
    introLine:
      'A minha oficina nas nuvens está quase pronta para o grande festival! Vamos misturar ouro, luz e poções lendárias!',
    atmosphere: 'stars',
    bgImage: bgIlhasFlutuantes,
    menuBgImage: menuIlhasFlutuantes,
    accentColor: '#FDE047',
    fallbackGradient: 'linear-gradient(180deg, #1E3A63 0%, #10203A 55%, #1A3054 100%)',
    rimTop: '#B5832E',
    rimBottom: '#5E3F12',
    rimStroke: '#FEF08A',
    scrimTop: 'rgba(12, 22, 42, 0.28)',
    scrimCenter: 'rgba(12, 22, 42, 0.52)',
    scrimBottom: 'rgba(12, 20, 38, 0.54)',
  },
  volcano: {
    id: 'volcano',
    chapterNumber: 6,
    title: 'Vulcão de Magma',
    subtitle: 'Cratera ardente, rios de lava e desafios extremos para mestres.',
    essences: 'Magma · Obsidiana · Chamas · Pó de Fénix',
    creatures: 'Salamandras de Fogo',
    introLine:
      'Uau, chegámos mesmo ao topo do Vulcão! Aqui o calor é a sério — só receitas difíceis e muito difíceis para verdadeiros mestres da alquimia!',
    atmosphere: 'embers',
    bgImage: bgVulcaoMagma,
    menuBgImage: menuVulcaoMagma,
    accentColor: '#F97316',
    fallbackGradient: 'linear-gradient(180deg, #3A0D12 0%, #1C080A 55%, #2D0E09 100%)',
    rimTop: '#B91C1C',
    rimBottom: '#450A0A',
    rimStroke: '#FB923C',
    scrimTop: 'rgba(20, 6, 8, 0.34)',
    scrimCenter: 'rgba(18, 6, 8, 0.52)',
    scrimBottom: 'rgba(18, 5, 6, 0.62)',
  },
};

export const STORY_CHAPTER_LIST: StoryChapter[] = [
  STORY_CHAPTERS.forest,
  STORY_CHAPTERS.crystal,
  STORY_CHAPTERS.sanctuary,
  STORY_CHAPTERS.foundry,
  STORY_CHAPTERS.citadel,
  STORY_CHAPTERS.volcano,
];

export function getStoryChapter(id?: StoryChapterId): StoryChapter {
  return (id && STORY_CHAPTERS[id]) || STORY_CHAPTERS.forest;
}
