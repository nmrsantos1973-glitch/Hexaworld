import { detectClusters } from './clusters';
import {
  BOARD_COORDS,
  coordKey,
  getBoardCoordsForShape,
  getDetachedBoardKeys,
  HEX_DIRECTIONS,
} from './hexGrid';
import { rotateBySteps } from './rotation';
import { AxialCoord, HexBoardMap, ResourceType, RotationDirection, Tile } from './types';

export type TutorialMode = 'basic' | 'specials' | 'obstacles';

export type TutorialHudFocus = 'none' | 'moves_and_rotate' | 'collect' | 'objectives';

export type TutorialInteractionKind =
  | 'button'
  | 'tap_pivot'
  | 'rotate_cw'
  | 'collect'
  | 'finish';

export type TutorialBoardPresetId =
  | 'basic_phase1'
  | 'basic_phase2'
  | 'specials_bomb'
  | 'specials_rainbow'
  | 'specials_magnet'
  | 'specials_combo'
  | 'obstacles_ice'
  | 'obstacles_armor'
  | 'obstacles_detached'
  | 'obstacles_relic';

export type TutorialBoardGuideMode = 'none' | 'tap_pivot' | 'drag_ring' | 'spotlight_cluster';

export interface TutorialBoardGuide {
  mode: TutorialBoardGuideMode;
  pivotKey: string;
  /** Ring tile key where the animated drag arc starts */
  fromKey?: string;
  /** Ring tile key where the animated drag arc ends */
  toKey?: string;
  /** Extra cells to softly highlight alongside the pivot/ring */
  highlightKeys?: string[];
  direction?: RotationDirection;
  stepsRemaining?: number;
}

export interface TutorialStepDefinition {
  id: number;
  badge: string;
  title: string;
  body: string;
  /** Optional alternate text when player completed 1 of 2 steps on a multi-step rotation */
  partialBody?: string;
  mood: 'happy' | 'surprised' | 'celebrate';
  interaction: TutorialInteractionKind;
  hudFocus: TutorialHudFocus;
  ctaLabel?: string;
  dockPosition: 'top' | 'bottom';
  /** Target pivot key for tap_pivot / rotate_cw / spotlight steps */
  targetPivotKey?: string;
  /** Drag start key for rotate_cw */
  dragFromKey?: string;
  /** Optional drag start key after 1 partial CW step (for 2-step rotations) */
  partialDragFromKey?: string;
  /** Drag end key for rotate_cw */
  dragToKey?: string;
  /** Required CW steps for rotate_cw (default 1) */
  stepsNeeded?: number;
  /** Cells to spotlight/highlight during drag_ring or spotlight_cluster */
  highlightKeys?: string[];
  /** Optional highlight keys after 1 partial CW step */
  partialHighlightKeys?: string[];
  /** Board preset to load smoothly when clicking the CTA button to advance FROM this step */
  nextBoardPreset?: TutorialBoardPresetId;
}

export const TUTORIAL_FAIRY_NAME = 'Fada Melvina';
export const TUTORIAL_PIVOT_KEY = '0,0';

export const BASIC_TUTORIAL_STEPS: readonly TutorialStepDefinition[] = [
  {
    id: 0,
    badge: 'Boas-vindas',
    title: 'Olá! Sou a Fada Melvina!',
    body: 'Vou guiar-te passo a passo neste tabuleiro mágico! Para preparar poções, vamos rodar anéis de 6 peças para juntar ingredientes iguais.',
    mood: 'happy',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Começar!',
    dockPosition: 'bottom',
  },
  {
    id: 1,
    badge: 'Onde clicar',
    title: 'Escolhe um pivô vizinho da Fada',
    body: 'A Fada está na casa a brilhar. Clica no hexágono central, vizinho dela: esse será o pivô, e as 6 peças à volta ficam prontas para rodar — com a Fada no anel!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 2,
    badge: 'Como rodar · Custo',
    title: 'Roda 1 passo = 1 jogada',
    body: 'Arrasta a folha verde a brilhar para a direita à volta do pivô (ou carrega em CW em baixo). A Fada gira com o anel! Cada passo gasta 1 jogada — repara no número no centro e nas Jogadas em cima!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 1,
    highlightKeys: ['1,-1', '2,0', '3,0', '2,1'],
  },
  {
    id: 3,
    badge: 'Como recolher',
    title: 'Recolher é grátis (0 jogadas!)',
    body: 'Boa! A Fada viajou com o anel até às 4 folhas verdes iguais — repara no contorno dourado! Carrega agora no botão RECOLHER em baixo. Recolher nunca gasta jogadas!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['1,0', '2,0', '3,0', '2,1'],
  },
  {
    id: 4,
    badge: 'Porque recolher',
    title: 'Enche a receita e multiplica moedas',
    body: 'Ao recolher, enches os objetivos da poção em baixo e ganhas moedas! Dica: recolher mais peças de uma vez aumenta o multiplicador (até ×5) e cria peças especiais!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'objectives',
    ctaLabel: 'Testar grupo de 6!',
    dockPosition: 'top',
    nextBoardPreset: 'basic_phase2',
  },
  {
    id: 5,
    badge: 'Super grupo',
    title: 'Vamos juntar 6 cogumelos!',
    body: 'Preparei um novo quadro para testares um grupo grande! Primeiro, seleciona outra vez o pivô central a brilhar (vizinho da Fada) — selecionar o pivô é grátis.',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 6,
    badge: 'Vários passos · Máx. 6',
    title: 'Rodar 2 passos = 2 jogadas',
    body: 'Arrasta o anel 2 passos para a direita (ou carrega 2× em CW). Vais ver o número 2 no centro — cada passo custa 1 jogada (máximo 6, pois à 7.ª volta ao início)!',
    partialBody:
      'Muito bem! Já rodaste 1 passo (-1 jogada). Roda só mais 1 passo para a direita para juntar os 6 cogumelos vermelhos!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '0,-1',
    partialDragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 2,
    highlightKeys: ['-1,0', '0,-1', '2,-2', '2,0', '3,0', '2,1'],
    partialHighlightKeys: ['0,-1', '1,-1', '2,-2', '2,0', '3,0', '2,1'],
  },
  {
    id: 7,
    badge: 'Peças especiais',
    title: '6+ peças criam uma Bomba!',
    body: 'Espetacular! Um grupo de 6+ peças dá-te mais moedas E cria uma Bomba mágica no tabuleiro (7+ cria Prisma, 8+ cria Íman). Carrega em RECOLHER!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['2,-2', '1,-1', '1,0', '2,0', '3,0', '2,1'],
  },
  {
    id: 8,
    badge: 'Tutorial completo',
    title: 'Já dominas a magia!',
    body: 'Resumo da Fada Melvina: 1) escolhe um pivô vizinho da Fada (grátis — ela roda com o anel), 2) roda (1 jogada por passo), 3) junta 3+ peças junto à Fada (6+ para especiais) e 4) carrega em RECOLHER de graça! Agora termina esta poção à tua maneira!',
    mood: 'celebrate',
    interaction: 'finish',
    hudFocus: 'none',
    ctaLabel: 'Jogar Livremente!',
    dockPosition: 'bottom',
  },
] as const;

export const SPECIALS_TUTORIAL_STEPS: readonly TutorialStepDefinition[] = [
  {
    id: 0,
    badge: 'Peças Especiais',
    title: 'Oficina das Peças Especiais!',
    body: 'Olá! Sou a Fada Melvina! Hoje vais dominar as 3 peças especiais — Bomba (6+), Prisma (7+) e Íman (8+) — e ainda o segredo dos Combos explosivos!',
    mood: 'happy',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Começar treino!',
    dockPosition: 'bottom',
  },
  {
    id: 1,
    badge: '1 · Bomba (6+)',
    title: 'Seleciona a Bomba no centro',
    body: 'Quando recolhes 6+ peças iguais nasce uma Bomba! Para a disparar, clica diretamente nela (repara no Muro de pedra e no Gelo ao lado dela).',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 2,
    badge: '1 · Bomba (6+)',
    title: 'Explode 6 peças + obstáculos!',
    body: 'A Bomba explode todas as 6 peças à sua volta, parte Muros e degela Gelo — sem gastar jogadas! Carrega agora no botão em baixo para a detonar!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['0,0', '1,0', '0,1', '-1,1', '-1,0', '0,-1', '1,-1'],
  },
  {
    id: 3,
    badge: '2 · Prisma (7+)',
    title: 'O Prisma Arco-Íris é curinga!',
    body: 'Que explosão! A segunda peça especial nasce ao recolher 7+ peças: o Prisma Arco-Íris junta-se a QUALQUER cor para completar grupos de 4+ (e até une várias cores ao mesmo tempo!).',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Testar o Prisma!',
    dockPosition: 'top',
    nextBoardPreset: 'specials_rainbow',
  },
  {
    id: 4,
    badge: '2 · Prisma (7+)',
    title: 'Move o Prisma até às folhas',
    body: 'Repara no Prisma brilhante lá em cima e nas 3 folhas verdes à direita. Clica primeiro no hexágono central para rodar o anel!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 5,
    badge: '2 · Prisma (7+)',
    title: 'Encosta o Prisma às 3 folhas',
    body: 'Roda 1 passo para a direita (arrasta o Prisma ou carrega em CW). O Prisma vai transformar as 3 folhas num grupo mágico de 4!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 1,
    highlightKeys: ['1,-1', '2,0', '3,0', '2,1'],
  },
  {
    id: 6,
    badge: '2 · Prisma (7+)',
    title: 'Recolhe o grupo com Prisma!',
    body: 'Viste? O Prisma substituiu a 4.ª folha verde e ainda limpa obstáculos ao seu lado! Carrega em RECOLHER em baixo!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['1,0', '2,0', '3,0', '2,1'],
  },
  {
    id: 7,
    badge: '3 · Íman (8+)',
    title: 'O Íman puxa uma cor inteira!',
    body: 'Brilhante! Ao juntar 8+ peças nasce o Íman Mágico. Quando o ativas, ele atrai e recolhe TODAS as peças da sua cor espalhadas pelo tabuleiro inteiro!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Testar o Íman!',
    dockPosition: 'top',
    nextBoardPreset: 'specials_magnet',
  },
  {
    id: 8,
    badge: '3 · Íman (8+)',
    title: 'Seleciona o Íman no centro',
    body: 'Este Íman está sintonizado para Cristais turquesa! Clica diretamente no Íman no centro para ver todos os cristais ligados a ele.',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 9,
    badge: '3 · Íman (8+)',
    title: 'Recolhe todos os cristais!',
    body: 'Olha quantos cristais estão marcados pelo tabuleiro inteiro! Carrega no botão em baixo para os puxar todos de uma vez com um multiplicador gigante!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 10,
    badge: '4 · Super Combos',
    title: 'Junta 2 especiais lado a lado!',
    body: 'Agora o segredo dos mestres: se encostares DUAS peças especiais (Bomba+Bomba, Bomba+Prisma ou Íman+Bomba) e ativares uma delas, fundem-se num SUPER COMBO!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Testar Combo Duplo!',
    dockPosition: 'top',
    nextBoardPreset: 'specials_combo',
  },
  {
    id: 11,
    badge: '4 · Super Combos',
    title: 'Aproxima as duas Bombas',
    body: 'Temos uma Bomba no anel e outra logo à direita! Clica no hexágono central para podermos rodar e encostá-las.',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 12,
    badge: '4 · Super Combos',
    title: 'Roda 1 passo para unir as Bombas',
    body: 'Arrasta a Bomba 1 passo para a direita (ou carrega em CW) para ficar encostada à segunda Bomba!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 1,
    highlightKeys: ['1,-1', '2,0'],
  },
  {
    id: 13,
    badge: '4 · Super Combos',
    title: 'Seleciona uma das Bombas!',
    body: 'As duas Bombas estão lado a lado! Toca na Bomba a brilhar para armar a MEGA EXPLOSÃO de raio 2!',
    mood: 'surprised',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '1,0',
  },
  {
    id: 14,
    badge: '4 · Super Combos',
    title: 'Dispara a Mega Explosão!',
    body: 'COMBO PRONTO! Carrega em baixo para disparar as duas Bombas juntas e limpar uma área gigante de 2 anéis inteiros + bónus de moedas!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '1,0',
  },
  {
    id: 15,
    badge: 'Mestre Especial',
    title: 'Dominas as Peças Especiais!',
    body: 'Resumo da Fada Melvina: Bomba (6+ · explode 6 à volta), Prisma (7+ · curinga universal), Íman (8+ · puxa a cor toda) e Combos (encosta 2 especiais e ativa!). Termina a poção livremente!',
    mood: 'celebrate',
    interaction: 'finish',
    hudFocus: 'none',
    ctaLabel: 'Jogar Livremente!',
    dockPosition: 'bottom',
  },
] as const;

export const OBSTACLES_TUTORIAL_STEPS: readonly TutorialStepDefinition[] = [
  {
    id: 0,
    badge: 'Gelo · Armadura · Peças',
    title: 'Academia dos Obstáculos!',
    body: 'Olá! Sou a Fada Melvina! Hoje vais dominar o Gelo, a Armadura, as Peças Desacopladas nas ilhas flutuantes, a Casa Nula e a Peça da Fada (Relíquia)!',
    mood: 'happy',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Começar treino!',
    dockPosition: 'bottom',
  },
  {
    id: 1,
    badge: '1 · Gelo',
    title: 'O Gelo roda, mas precisa de degelar',
    body: 'Repara nas peças com Gelo azul! O Gelo PODE rodar dentro de um anel, mas não entra em grupos até ser partido. Clica no hexágono central a brilhar!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 2,
    badge: '1 · Gelo',
    title: 'Junta 4 folhas ao lado do Gelo',
    body: 'Roda 1 passo para a direita (arrasta a folha ou carrega em CW). Vê como o gelo à esquerda roda contigo enquanto formas um grupo encostado ao gelo em baixo!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 1,
    highlightKeys: ['1,-1', '2,0', '3,0', '2,1', '1,1'],
  },
  {
    id: 3,
    badge: '1 · Gelo',
    title: 'Degela e ganha +15 moedas!',
    body: 'Recolher um grupo encostado ao Gelo quebra o gelo (+15 moedas) e liberta a peça para jogar! Carrega em RECOLHER em baixo!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['1,0', '2,0', '3,0', '2,1', '1,1'],
  },
  {
    id: 4,
    badge: '2 · Armadura',
    title: 'Armadura: 2 golpes (ou 1 Especial!)',
    body: 'Gelo partido! Agora a Armadura: peças blindadas precisam de 2 golpes de grupos normais (o 1.º racha a armadura +15 moedas e o 2.º recolhe) — ou apenas 1 golpe de Peça Especial!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Testar a Armadura!',
    dockPosition: 'top',
    nextBoardPreset: 'obstacles_armor',
  },
  {
    id: 5,
    badge: '2 · Armadura',
    title: 'Seleciona o centro do anel',
    body: 'Olha para a peça com Armadura metálica ali em baixo à direita — ela não forma grupos enquanto estiver protegida. Clica no centro para rodar!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 6,
    badge: '2 · Armadura',
    title: 'Encosta 4 folhas à Armadura',
    body: 'Roda 1 passo para a direita (arrasta a folha verde ou carrega em CW) para formar um grupo mesmo ao lado da peça com Armadura!',
    mood: 'happy',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,-1',
    dragToKey: '1,0',
    stepsNeeded: 1,
    highlightKeys: ['1,-1', '2,0', '3,0', '2,1', '1,1'],
  },
  {
    id: 7,
    badge: '2 · Armadura',
    title: 'Racha a Armadura (+15 moedas)!',
    body: 'Carrega em RECOLHER! O 1.º golpe racha a armadura e transforma-a numa peça normal (dica: uma Bomba ou Íman destrói armaduras logo num só golpe!).',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    highlightKeys: ['1,0', '2,0', '3,0', '2,1', '1,1'],
  },
  {
    id: 8,
    badge: '3 · Peças Desacopladas',
    title: 'Ilhas Flutuantes: Só Especiais!',
    body: 'Excelente! Agora olha para as peças isoladas nas ilhas azuis no topo e em baixo: estão desacopladas do tabuleiro e NUNCA saem em grupos normais — SÓ com Peças Especiais!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Testar Ilha Flutuante!',
    dockPosition: 'top',
    nextBoardPreset: 'obstacles_detached',
  },
  {
    id: 9,
    badge: '3 · Peças Desacopladas',
    title: 'Seleciona a Bomba na borda',
    body: 'Uma Bomba na borda salta o espaço vazio até à ilha flutuante (e um Íman puxa qualquer cor das ilhas!). Clica diretamente na Bomba a brilhar lá em cima!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'bottom',
    targetPivotKey: '0,-2',
  },
  {
    id: 10,
    badge: '3 · Peças Desacopladas',
    title: 'Recolhe através do espaço vazio!',
    body: 'Vês os raios a alcançar os 2 cristais isolados na ilha flutuante? Carrega em DETONAR BOMBA em baixo para os recolher através do vazio!',
    mood: 'surprised',
    interaction: 'collect',
    hudFocus: 'collect',
    dockPosition: 'bottom',
    targetPivotKey: '0,-2',
    highlightKeys: ['0,-2', '0,-4', '1,-4'],
  },
  {
    id: 11,
    badge: '4 · Peça da Fada & Casa Nula',
    title: 'Guia a Fada ao Santuário!',
    body: 'Fantástico! Por fim: a Casa Nula roxa à esquerda silencia a peça em cima dela (roda-a para fora), e a Peça da Fada é indestrutível — deves levá-la até ao Santuário verde!',
    mood: 'celebrate',
    interaction: 'button',
    hudFocus: 'none',
    ctaLabel: 'Guiar a Fada!',
    dockPosition: 'top',
    nextBoardPreset: 'obstacles_relic',
  },
  {
    id: 12,
    badge: '4 · Peça da Fada',
    title: 'Seleciona o pivô para rodar com a Fada',
    body: 'A Fada está em cima e a Peça da Fada está à direita, com o Santuário verde logo abaixo. Clica no hexágono central (vizinho da Fada) para preparar a rotação!',
    mood: 'happy',
    interaction: 'tap_pivot',
    hudFocus: 'none',
    dockPosition: 'top',
    targetPivotKey: '0,0',
  },
  {
    id: 13,
    badge: '4 · Peça da Fada',
    title: 'Leva a Fada ao Santuário (+250)!',
    body: 'Roda 1 passo para a direita (arrasta o anel ou carrega em CW): a Peça da Fada chega ao Santuário verde e ganhas +250 moedas!',
    mood: 'surprised',
    interaction: 'rotate_cw',
    hudFocus: 'moves_and_rotate',
    dockPosition: 'top',
    targetPivotKey: '0,0',
    dragFromKey: '1,0',
    dragToKey: '0,1',
    stepsNeeded: 1,
    highlightKeys: ['1,0', '0,1'],
  },
  {
    id: 14,
    badge: 'Mestre dos Obstáculos',
    title: 'Dominas Gelo, Armadura e Peças!',
    body: 'Resumo da Fada Melvina: Gelo (roda e degela com grupo ao lado), Armadura (2 golpes normais ou 1 Especial), Ilhas Desacopladas (só Especiais!), Casa Nula (roda para fora) e Fada (leva ao Santuário). Termina a poção livremente!',
    mood: 'celebrate',
    interaction: 'finish',
    hudFocus: 'none',
    ctaLabel: 'Jogar Livremente!',
    dockPosition: 'bottom',
  },
] as const;

export const TUTORIAL_SCRIPTS: Record<TutorialMode, readonly TutorialStepDefinition[]> = {
  basic: BASIC_TUTORIAL_STEPS,
  specials: SPECIALS_TUTORIAL_STEPS,
  obstacles: OBSTACLES_TUTORIAL_STEPS,
};

const BASE_PALETTE: readonly ResourceType[] = ['crystal', 'energy', 'stone', 'wood'];

let tutorialTileCounter = 1;

function makeResourceTile(
  resource: ResourceType,
  prefix: string,
  extra?: Partial<Tile>
): Tile {
  return {
    id: `${prefix}-${tutorialTileCounter++}`,
    kind: 'resource',
    resource,
    isNew: false,
    ...extra,
  };
}

function makeCustomTile(tile: Omit<Tile, 'id'>, prefix: string): Tile {
  return {
    id: `${prefix}-${tutorialTileCounter++}`,
    isNew: false,
    ...tile,
  };
}

/**
 * Builds a 100% deterministic hexagon board from a mathematically proper 4-coloring
 * `f(q, r) = (2*q + r) mod 4`, applies scripted resource or special/obstacle overrides,
 * and deterministically eliminates any accidental non-target clusters across scripted steps.
 */
function buildDeterministicBoard(
  prefix: string,
  resourceOverrides: Record<string, ResourceType>,
  tileOverrides: Record<string, Omit<Tile, 'id'>>,
  options: {
    isolatedResource?: ResourceType;
    verifySteps?: readonly number[];
    allowFinalResource?: ResourceType;
    coords?: readonly AxialCoord[];
  } = {}
): HexBoardMap {
  const {
    isolatedResource,
    verifySteps = [0],
    allowFinalResource,
    coords = BOARD_COORDS,
  } = options;
  const boardKeySet = new Set(coords.map((c) => coordKey(c.q, c.r)));
  const detachedKeySet = getDetachedBoardKeys(coords);
  const colorMap = new Map<string, ResourceType>();

  for (const coord of coords) {
    const key = coordKey(coord.q, coord.r);
    const idx = (((2 * coord.q + coord.r) % 4) + 4) % 4;
    colorMap.set(key, BASE_PALETTE[idx]);
  }

  const fixedKeys = new Set<string>([
    ...Object.keys(resourceOverrides),
    ...Object.keys(tileOverrides),
  ]);

  for (const [key, res] of Object.entries(resourceOverrides)) {
    if (boardKeySet.has(key)) {
      colorMap.set(key, res);
    }
  }

  const pickSafeFallback = (key: string, forbidden: ReadonlySet<ResourceType>): ResourceType => {
    const [qStr, rStr] = key.split(',');
    const q = Number(qStr);
    const r = Number(rStr);
    const neighborColors = new Set<ResourceType>();
    for (const d of HEX_DIRECTIONS) {
      const nk = coordKey(q + d.q, r + d.r);
      if (!boardKeySet.has(nk) || tileOverrides[nk]) continue;
      const nn = colorMap.get(nk);
      if (nn) neighborColors.add(nn);
    }
    const candidates = BASE_PALETTE.filter((c) => !forbidden.has(c));
    return candidates.find((cand) => !neighborColors.has(cand)) ?? candidates[0] ?? 'crystal';
  };

  // Isolate overridden target resource from accidentally touching base tiles of the same color
  if (isolatedResource) {
    const targetForbidden = new Set<ResourceType>([isolatedResource]);
    for (const [key, res] of Object.entries(resourceOverrides)) {
      if (res !== isolatedResource) continue;
      const [qStr, rStr] = key.split(',');
      const q = Number(qStr);
      const r = Number(rStr);
      for (const d of HEX_DIRECTIONS) {
        const nk = coordKey(q + d.q, r + d.r);
        if (!colorMap.has(nk) || fixedKeys.has(nk)) continue;
        if (colorMap.get(nk) === isolatedResource) {
          colorMap.set(nk, pickSafeFallback(nk, targetForbidden));
        }
      }
    }
  }

  const materialize = (): HexBoardMap => {
    const board: HexBoardMap = new Map();
    for (const coord of coords) {
      const key = coordKey(coord.q, coord.r);
      const custom = tileOverrides[key];
      if (custom) {
        board.set(key, makeCustomTile(custom, prefix));
      } else {
        board.set(key, makeResourceTile(colorMap.get(key)!, prefix));
      }
    }
    return board;
  };

  // Deterministic sanitizer: eliminate any accidental non-target clusters across scripted steps
  const finalStep = verifySteps[verifySteps.length - 1];
  for (let pass = 0; pass < 16; pass++) {
    let changed = false;
    const baseBoard = materialize();

    for (const step of verifySteps) {
      const checkBoard =
        step === 0
          ? baseBoard
          : (rotateBySteps(baseBoard, TUTORIAL_PIVOT_KEY, step, boardKeySet)?.board ?? baseBoard);
      const clusters = detectClusters(checkBoard, undefined, detachedKeySet);
      for (const cl of clusters) {
        const isIntendedFinalCluster =
          allowFinalResource !== undefined &&
          step === finalStep &&
          cl.resource === allowFinalResource;
        if (isIntendedFinalCluster) continue;

        const adjustableKey = cl.cellKeys.find((k) => !fixedKeys.has(k));
        if (adjustableKey) {
          const forbidden = new Set<ResourceType>([cl.resource]);
          if (isolatedResource) forbidden.add(isolatedResource);
          colorMap.set(adjustableKey, pickSafeFallback(adjustableKey, forbidden));
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
    if (!changed) break;
  }

  return materialize();
}

/** Basic Tutorial Phase 1: +1 CW on 0,0 -> exclusively 4-leaf wood cluster. */
export function createTutorialBoardPhase1(): HexBoardMap {
  return buildDeterministicBoard(
    'tut1',
    {
      '0,0': 'energy',
      '1,0': 'stone',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '-1,0': 'crystal',
      '0,-1': 'stone',
      '1,-1': 'wood',
      '2,0': 'wood',
      '3,0': 'wood',
      '2,1': 'wood',
    },
    {},
    {
      isolatedResource: 'wood',
      verifySteps: [0, 1],
      allowFinalResource: 'wood',
    }
  );
}

/** Basic Tutorial Phase 2: +2 CW on 0,0 -> exclusively 6-mushroom stone Bomb cluster. */
export function createTutorialBoardPhase2(): HexBoardMap {
  return buildDeterministicBoard(
    'tut2',
    {
      '0,0': 'crystal',
      '1,0': 'energy',
      '0,1': 'wood',
      '-1,1': 'energy',
      '-1,0': 'stone',
      '0,-1': 'stone',
      '1,-1': 'wood',
      '2,-1': 'crystal',
      '1,-2': 'crystal',
      '1,1': 'crystal',
      '2,-2': 'stone',
      '2,0': 'stone',
      '3,0': 'stone',
      '2,1': 'stone',
    },
    {},
    {
      isolatedResource: 'stone',
      verifySteps: [0, 1, 2],
      allowFinalResource: 'stone',
    }
  );
}

/** Specials Tutorial Phase A (Bomb): Bomb at 0,0 surrounded by a Wall, Frozen tile & 4 resources. */
export function createSpecialsBoardBomb(): HexBoardMap {
  return buildDeterministicBoard(
    'sp-bomb',
    {
      '-1,1': 'crystal',
      '-1,0': 'wood',
      '0,-1': 'energy',
      '1,-1': 'stone',
    },
    {
      '0,0': { kind: 'special', special: 'bomb', targetResource: 'stone' },
      '1,0': { kind: 'obstacle', obstacle: 'wall' },
      '0,1': { kind: 'resource', resource: 'wood', frozen: true },
    },
    { verifySteps: [0] }
  );
}

/** Specials Tutorial Phase B (Rainbow Gem): +1 CW on 0,0 slides Rainbow into 3 wood leaves -> 4-tile wildcard cluster! */
export function createSpecialsBoardRainbow(): HexBoardMap {
  return buildDeterministicBoard(
    'sp-rain',
    {
      '0,0': 'energy',
      '1,0': 'stone',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '-1,0': 'crystal',
      '0,-1': 'stone',
      '2,-1': 'crystal',
      '1,-2': 'wood',
      '2,-2': 'energy',
      '1,1': 'energy',
      '2,0': 'wood',
      '3,0': 'wood',
      '2,1': 'wood',
    },
    {
      '1,-1': { kind: 'special', special: 'rainbow' },
    },
    {
      isolatedResource: 'wood',
      verifySteps: [0, 1],
      allowFinalResource: 'wood',
    }
  );
}

/** Specials Tutorial Phase C (Magnet): Crystal Magnet at 0,0 pulls ~14 turquoise crystals across the board! */
export function createSpecialsBoardMagnet(): HexBoardMap {
  return buildDeterministicBoard(
    'sp-mag',
    {},
    {
      '0,0': { kind: 'special', special: 'magnet', targetResource: 'crystal' },
    },
    { verifySteps: [0] }
  );
}

/** Specials Tutorial Phase D (Bomb + Bomb Combo): +1 CW on 0,0 unites Bomb #1 (1,-1 -> 1,0) with Bomb #2 (2,0)! */
export function createSpecialsBoardCombo(): HexBoardMap {
  return buildDeterministicBoard(
    'sp-combo',
    {
      '0,0': 'energy',
      '1,0': 'stone',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '-1,0': 'crystal',
      '0,-1': 'stone',
    },
    {
      '1,-1': { kind: 'special', special: 'bomb', targetResource: 'wood' },
      '2,0': { kind: 'special', special: 'bomb', targetResource: 'stone' },
      '2,1': { kind: 'obstacle', obstacle: 'wall' },
      '1,1': { kind: 'resource', resource: 'wood', frozen: true },
    },
    { verifySteps: [0, 1] }
  );
}

const ISLANDS_TUTORIAL_COORDS = getBoardCoordsForShape('islands');

/** Obstacles Tutorial Phase 1 (Ice): +1 CW on 0,0 rotates a frozen crystal freely and forms 4 wood leaves next to frozen 1,1! */
export function createObstaclesBoardIce(): HexBoardMap {
  return buildDeterministicBoard(
    'obs-ice',
    {
      '0,0': 'energy',
      '1,0': 'stone',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '0,-1': 'stone',
      '1,-1': 'wood',
      '2,0': 'wood',
      '3,0': 'wood',
      '2,1': 'wood',
      '0,-4': 'crystal',
      '1,-4': 'crystal',
    },
    {
      '-1,0': { kind: 'resource', resource: 'crystal', frozen: true },
      '1,1': { kind: 'resource', resource: 'wood', frozen: true },
    },
    {
      isolatedResource: 'wood',
      verifySteps: [0, 1],
      allowFinalResource: 'wood',
      coords: ISLANDS_TUTORIAL_COORDS,
    }
  );
}

/** Obstacles Tutorial Phase 2 (Armor): +1 CW on 0,0 forms 4 wood leaves next to Armored Stone at 1,1 -> cracks armor (+15)! */
export function createObstaclesBoardArmor(): HexBoardMap {
  return buildDeterministicBoard(
    'obs-arm',
    {
      '0,0': 'energy',
      '1,0': 'stone',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '-1,0': 'crystal',
      '0,-1': 'stone',
      '1,-1': 'wood',
      '2,0': 'wood',
      '3,0': 'wood',
      '2,1': 'wood',
      '0,-4': 'crystal',
      '1,-4': 'crystal',
    },
    {
      '1,1': { kind: 'resource', resource: 'stone', reinforced: true },
    },
    {
      isolatedResource: 'wood',
      verifySteps: [0, 1],
      allowFinalResource: 'wood',
      coords: ISLANDS_TUTORIAL_COORDS,
    }
  );
}

/** Obstacles Tutorial Phase 3 (Detached Floating Islands): Rim Bomb at 0,-2 leaps across sky gap to collect 0,-4 & 1,-4! */
export function createObstaclesBoardDetached(): HexBoardMap {
  return buildDeterministicBoard(
    'obs-det',
    {
      '0,-4': 'crystal',
      '1,-4': 'crystal',
      '3,-4': 'wood',
      '4,-4': 'wood',
      '-4,4': 'crystal',
      '-3,4': 'crystal',
      '-1,4': 'wood',
      '0,4': 'wood',
    },
    {
      '0,-2': { kind: 'special', special: 'bomb', targetResource: 'crystal' },
      '0,0': { kind: 'special', special: 'magnet', targetResource: 'crystal' },
    },
    {
      verifySteps: [0],
      coords: ISLANDS_TUTORIAL_COORDS,
    }
  );
}

/** Obstacles Tutorial Phase 4 (Fairy Relic + Null Cell): +1 CW on 0,0 slides Fairy Relic from 1,0 into Sanctuary 0,1 (+250)! */
export function createObstaclesBoardRelic(): HexBoardMap {
  return buildDeterministicBoard(
    'obs-rel',
    {
      '0,0': 'energy',
      '0,1': 'crystal',
      '-1,1': 'stone',
      '-1,0': 'crystal',
      '0,-1': 'stone',
      '1,-1': 'wood',
      '-2,0': 'wood',
      '0,-4': 'crystal',
      '1,-4': 'crystal',
    },
    {
      '1,0': { kind: 'relic' },
    },
    {
      verifySteps: [0, 1],
      coords: ISLANDS_TUTORIAL_COORDS,
    }
  );
}

export function createTutorialBoardByPreset(preset: TutorialBoardPresetId): HexBoardMap {
  switch (preset) {
    case 'basic_phase1':
      return createTutorialBoardPhase1();
    case 'basic_phase2':
      return createTutorialBoardPhase2();
    case 'specials_bomb':
      return createSpecialsBoardBomb();
    case 'specials_rainbow':
      return createSpecialsBoardRainbow();
    case 'specials_magnet':
      return createSpecialsBoardMagnet();
    case 'specials_combo':
      return createSpecialsBoardCombo();
    case 'obstacles_ice':
      return createObstaclesBoardIce();
    case 'obstacles_armor':
      return createObstaclesBoardArmor();
    case 'obstacles_detached':
      return createObstaclesBoardDetached();
    case 'obstacles_relic':
      return createObstaclesBoardRelic();
  }
}

export function getTutorialBoardGuide(
  stepDef: TutorialStepDefinition | null,
  rotateProgress: number
): TutorialBoardGuide | null {
  if (!stepDef) return null;

  const pivotKey = stepDef.targetPivotKey ?? TUTORIAL_PIVOT_KEY;

  if (stepDef.interaction === 'tap_pivot') {
    return {
      mode: 'tap_pivot',
      pivotKey,
    };
  }

  if (stepDef.interaction === 'rotate_cw') {
    const totalNeeded = stepDef.stepsNeeded ?? 1;
    const remaining = Math.max(1, totalNeeded - rotateProgress);
    const isPartial = totalNeeded > 1 && rotateProgress > 0;
    return {
      mode: 'drag_ring',
      pivotKey,
      fromKey: isPartial && stepDef.partialDragFromKey ? stepDef.partialDragFromKey : stepDef.dragFromKey,
      toKey: stepDef.dragToKey,
      highlightKeys:
        isPartial && stepDef.partialHighlightKeys
          ? stepDef.partialHighlightKeys
          : stepDef.highlightKeys,
      direction: 'cw',
      stepsRemaining: remaining,
    };
  }

  if (stepDef.interaction === 'collect' && stepDef.highlightKeys?.length) {
    return {
      mode: 'spotlight_cluster',
      pivotKey,
      highlightKeys: stepDef.highlightKeys,
    };
  }

  return null;
}
