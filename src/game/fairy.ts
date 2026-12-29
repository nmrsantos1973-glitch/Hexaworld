import { StoryChapterId } from './types';

export type FairyMood =
  | 'idle'
  | 'happy'
  | 'surprised'
  | 'worried'
  | 'frustrated'
  | 'celebrate'
  | 'oops';

export interface PotionRecipe {
  level: number;
  name: string;
  effect: string;
  regionId: StoryChapterId;
  bottleColor: string;
  glowColor: string;
  orderText: string;
  successQuip: string;
  failQuip: string;
}

export const POTION_RECIPES: readonly PotionRecipe[] = [
  {
    level: 1,
    name: 'Elixir de Musgo Alegre',
    effect: 'Faz os cogumelos cantarolar de manhã',
    regionId: 'forest',
    bottleColor: '#4ADE80',
    glowColor: 'rgba(74, 222, 128, 0.5)',
    orderText: 'Preciso de madeira fresca e pedras redondinhas para o meu primeiro tónico!',
    successQuip: 'Conseguimos! Cheira a pinheiro acabado de regar... e a bolo de mel!',
    failQuip: 'Ups! Pus demasiado musgo e o caldeirão deu um espirro verde!',
  },
  {
    level: 2,
    name: 'Chá de Pólen Dourado',
    effect: 'Mantém as asas de fada bem brilhantes',
    regionId: 'forest',
    bottleColor: '#FACC15',
    glowColor: 'rgba(250, 204, 21, 0.5)',
    orderText: 'Um tabuleiro em losango cheio de madeira e pedra para o chá das 5!',
    successQuip: 'Delicioso! As minhas asas até brilham sem carregar no botão!',
    failQuip: 'Ops, troquei o pólen por açúcar em pó e agora está tudo colado!',
  },
  {
    level: 3,
    name: 'Sopa de Gelo Crocrante',
    effect: 'Acalma soluços de esquilos trapalhões',
    regionId: 'forest',
    bottleColor: '#7DD3FC',
    glowColor: 'rgba(125, 211, 252, 0.5)',
    orderText: 'Roda os cubinhos de gelo junto a um grupo quente para os libertar!',
    successQuip: 'Que fresca! Só que agora os meus óculos estão embaciados!',
    failQuip: 'Ai, congelei a colher de pau lá dentro outra vez!',
  },
  {
    level: 4,
    name: 'Poção da Primeira Aurora',
    effect: 'Ilumina as noites geladas da aldeia',
    regionId: 'sanctuary',
    bottleColor: '#34D399',
    glowColor: 'rgba(52, 211, 153, 0.5)',
    orderText: 'Guia a Relíquia Solar até ao Santuário verde — promete que não escorregas!',
    successQuip: 'Viva! A aldeia do gelo acabou de acender mil lanternas mágicas!',
    failQuip: 'A Relíquia rolou para trás... juro que foi o vento!',
  },
  {
    level: 5,
    name: 'Brilho de Gruta Lunar',
    effect: 'Faz qualquer pedra contar piadas secas',
    regionId: 'crystal',
    bottleColor: '#E879F9',
    glowColor: 'rgba(232, 121, 249, 0.5)',
    orderText: 'Preciso de cristais reluzentes para acender a biblioteca subterrânea!',
    successQuip: 'Uau! Que brilho fantástico — até vejo as páginas ao contrário!',
    failQuip: 'Deixei cair o frasco e agora há um eco roxo a rir de mim!',
  },
  {
    level: 6,
    name: 'Tónico Quebra-Silêncio',
    effect: 'Desbloqueia feitiços presos em Casas Nulas',
    regionId: 'crystal',
    bottleColor: '#A78BFA',
    glowColor: 'rgba(167, 139, 250, 0.5)',
    orderText: 'As Casas Nulas calam as peças — roda-as para fora do círculo violeta!',
    successQuip: 'Silêncio quebrado! A chaleira voltou a assobiar a nossa melodia!',
    failQuip: 'Shhh... sem querer silenciei o meu próprio despertador!',
  },
  {
    level: 7,
    name: 'Orvalho dos Dois Santuários',
    effect: 'Mantém o lago congelado em paz',
    regionId: 'sanctuary',
    bottleColor: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.5)',
    orderText: 'Duas Relíquias ao mesmo tempo! Respira fundo e confia nos anéis!',
    successQuip: 'Duas de uma vez! Mereces um medalhão de estrela brilhante!',
    failQuip: 'Quase lá! Um boneco de neve desviou o caminho!',
  },
  {
    level: 8,
    name: 'Centelha de Brasa Viva',
    effect: 'Aquece as patas do dragão bebé',
    regionId: 'foundry',
    bottleColor: '#FB923C',
    glowColor: 'rgba(251, 146, 60, 0.5)',
    orderText: 'Neste anel oco, cada rotação carrega as bobinas de energia!',
    successQuip: 'Pipi-pop! O dragãozinho acabou de soltar uma bolinha de confete!',
    failQuip: 'Chamuscámos a ponta do chapéu... mas ficou com estilo!',
  },
  {
    level: 9,
    name: 'Chuva de Prisma Ardente',
    effect: 'Transforma fumo preto em arco-íris',
    regionId: 'foundry',
    bottleColor: '#F43F5E',
    glowColor: 'rgba(244, 63, 94, 0.5)',
    orderText: 'Junta a Bomba e o Prisma na ponte da ampulheta para uma festa mágica!',
    successQuip: 'KABOOM colorido! A cozinha nunca cheirou tão bem!',
    failQuip: 'Oops... fiz fumo cor-de-rosa que cheira a batata-frita!',
  },
  {
    level: 10,
    name: 'Perfume de Ouro Celeste',
    effect: 'Atrai moedas e estrelas cadentes',
    regionId: 'citadel',
    bottleColor: '#FDE047',
    glowColor: 'rgba(253, 224, 71, 0.5)',
    orderText: 'Encomenda dupla: ouro das nuvens e duas Relíquias em viagem!',
    successQuip: 'Extraordinário! A bolsa mágica até tilinta com ritmo!',
    failQuip: 'Uma nuvem fofa roubou uma Relíquia para dormir a sesta!',
  },
  {
    level: 11,
    name: 'Bálsamo da Cidadela Alta',
    effect: 'Amolece pedras reforçadas e birras',
    regionId: 'citadel',
    bottleColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    orderText: 'Usa grupos grandes e especiais para partir as pedras reforçadas!',
    successQuip: 'Que receita impecável! Vou até assinar com letra bonita!',
    failQuip: 'A colher dobrou toda... acho que era pedra mesmo reforçada!',
  },
  {
    level: 12,
    name: 'Poção Magnética de Dragão',
    effect: 'Puxa meias perdidas e cristais raros',
    regionId: 'foundry',
    bottleColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
    orderText: 'O Íman e a Bomba estão à espera neste anel vulcânico!',
    successQuip: 'Funcionou tão bem que até encontrei os meus óculos suplentes!',
    failQuip: 'O íman agarrou o caldeirão inteiro... que confusão!',
  },
  {
    level: 13,
    name: 'Néctar da Nuvem Serena',
    effect: 'Deixa as almofadas mais fofas do reino',
    regionId: 'citadel',
    bottleColor: '#67E8F9',
    glowColor: 'rgba(103, 232, 249, 0.5)',
    orderText: 'Descongela o pátio nas nuvens e escolta as duas Relíquias!',
    successQuip: 'Ai que sono bom! Até os pássaros de luz bateram palmas!',
    failQuip: 'Pisei uma nuvem molhada e escorreguei até ao menu!',
  },
  {
    level: 14,
    name: 'Soro de Tempestade Doce',
    effect: 'Dá duas voltas sem ficar tonto',
    regionId: 'foundry',
    bottleColor: '#22D3EE',
    glowColor: 'rgba(34, 211, 238, 0.5)',
    orderText: 'Equilibra energia, ouro e Relíquias no desfiladeiro de fogo!',
    successQuip: 'Espetacular! Os trovões soaram como sininhos de festa!',
    failQuip: 'Tanta eletricidade que o meu cabelo ficou ainda mais encaracolado!',
  },
  {
    level: 15,
    name: 'A Milésima Poção Real',
    effect: 'Celebra a amizade de todo o reino encantado!',
    regionId: 'sanctuary',
    bottleColor: '#FDE047',
    glowColor: 'rgba(253, 224, 71, 0.65)',
    orderText: 'Três Relíquias para a grande receita final! Tu consegues, ajudante!',
    successQuip: 'A MILÉSIMA POÇÃO ESTÁ PRONTA! Todo o mundo encantado está a festejar contigo!',
    failQuip: 'Tão perto do recorde! Respira fundo — o caldeirão perdoa!',
  },
  {
    level: 16,
    name: 'Elixir da Borda de Lava',
    effect: 'Mantém o chá quentinho durante uma semana inteira',
    regionId: 'volcano',
    bottleColor: '#F97316',
    glowColor: 'rgba(249, 115, 22, 0.6)',
    orderText: 'Nível Difícil! Parte as armaduras no anel do vulcão e recolhe chamas, cristais e amoras!',
    successQuip: 'Incrível! Até as salamandras bateram palmas com as caudas acesas!',
    failQuip: 'Ai! A lava cozinhou as amoras depressa demais — tenta outra vez!',
  },
  {
    level: 17,
    name: 'Soro da Ponte de Obsidiana',
    effect: 'Dá botas à prova de faíscas mágicas',
    regionId: 'volcano',
    bottleColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.6)',
    orderText: 'Nível Difícil! Leva duas Fadas pela ponte estreita e junta 1550 moedas no caminho!',
    successQuip: 'Que travessia épica! Nem uma única faísca no meu chapéu!',
    failQuip: 'O calor bloqueou a ponte... faz grupos maiores para render mais moedas!',
  },
  {
    level: 18,
    name: 'Poção das Mil Brasas',
    effect: 'Desperta o fogo arco-íris das fadas antigas',
    regionId: 'volcano',
    bottleColor: '#DC2626',
    glowColor: 'rgba(220, 38, 38, 0.65)',
    orderText: 'MUITO DIFÍCIL! Todos os 7 elementos, gelo, armaduras, Casas Nulas e duas Fadas!',
    successQuip: 'És oficialmente um MESTRE da Alquimia! Que combinação brilhante!',
    failQuip: 'BUM! O caldeirão virou um mini-vulcão de confete — não desistas!',
  },
  {
    level: 19,
    name: 'Coração de Fénix Suprema',
    effect: 'A poção mais poderosa de todo o universo encantado!',
    regionId: 'volcano',
    bottleColor: '#FACC15',
    glowColor: 'rgba(249, 115, 22, 0.75)',
    orderText: 'DESAFIO SUPREMO! 3 Fadas, 7 elementos e 2200 moedas no núcleo do Vulcão!',
    successQuip: 'LENDA ABSOLUTA!! Dominaste o Coração do Vulcão — o reino curva-se perante ti!',
    failQuip: 'Este é o desafio máximo do Vulcão! Usa combos de Prisma e Bomba para triunfar!',
  },
];

export const TUTORIAL_RECIPE: PotionRecipe = {
  level: 0,
  name: 'Elixir de Aprendiz',
  effect: 'A primeira poção preparada na Casa da Fada Lumina',
  regionId: 'forest',
  bottleColor: '#D946EF',
  glowColor: 'rgba(217, 70, 239, 0.55)',
  orderText:
    'Bem-vindo à minha casa! Roda um anel de 6 peças para juntar 4+ essências iguais e carrega em Recolher!',
  successQuip:
    'Brilhante! Já sabes jogar — agora vamos explorar a Floresta dos Sussurros no Nível 1!',
  failQuip: 'Sem problema! Na minha casa podemos treinar quantas vezes quiseres!',
};

export const SPECIALS_TUTORIAL_RECIPE: PotionRecipe = {
  level: -1,
  name: 'Elixir das Peças Especiais',
  effect: 'Domina Bomba (6+), Prisma (7+), Íman (8+) e Super Combos com a Fada Melvina',
  regionId: 'crystal',
  bottleColor: '#06B6D4',
  glowColor: 'rgba(6, 182, 212, 0.58)',
  orderText:
    'Na Oficina das Especiais, aprende a detonar Bombas, usar Prismas curinga, disparar Ímanes e unir 2 especiais num Combo!',
  successQuip:
    'Espetacular! Já és um verdadeiro mestre das Peças Especiais e dos Super Combos!',
  failQuip: 'Sem problema! Na Oficina das Especiais podes treinar quantas vezes quiseres!',
};

export const ISLANDS_CHALLENGE_RECIPE: PotionRecipe = {
  level: -2,
  name: 'Elixir das Ilhas Flutuantes',
  effect: 'Recolhe peças desacopladas no céu usando apenas Peças Especiais',
  regionId: 'citadel',
  bottleColor: '#38BDF8',
  glowColor: 'rgba(56, 189, 248, 0.62)',
  orderText:
    'As ilhas flutuantes estão separadas do tabuleiro! Usa Ímanes, Bombas na borda ou Super Combos para as recolher!',
  successQuip:
    'Incrível! Alcançaste todas as ilhas flutuantes com mestria nas Peças Especiais!',
  failQuip: 'Quase lá! Cria Bombas na borda ou Ímanes para puxar peças das ilhas isoladas!',
};

export const OBSTACLES_TUTORIAL_RECIPE: PotionRecipe = {
  level: -3,
  name: 'Elixir dos Obstáculos',
  effect: 'Domina Gelo, Armadura, Peças Desacopladas, Casa Nula e Peça da Fada',
  regionId: 'sanctuary',
  bottleColor: '#34D399',
  glowColor: 'rgba(52, 211, 153, 0.58)',
  orderText:
    'Aprende com a Fada Melvina a partir Gelo, rachar Armaduras, alcançar Ilhas Desacopladas e guiar a Fada ao Santuário!',
  successQuip:
    'Brilhante! Já dominas todos os obstáculos e peças especiais do reino encantado!',
  failQuip: 'Sem problema! Na Academia dos Obstáculos podes treinar quantas vezes quiseres!',
};

export function getRecipeForLevel(levelNumber: number): PotionRecipe {
  if (levelNumber === 0) return TUTORIAL_RECIPE;
  if (levelNumber === -1) return SPECIALS_TUTORIAL_RECIPE;
  if (levelNumber === -2) return ISLANDS_CHALLENGE_RECIPE;
  if (levelNumber === -3) return OBSTACLES_TUTORIAL_RECIPE;
  return POTION_RECIPES.find((r) => r.level === levelNumber) ?? POTION_RECIPES[0];
}

export function getBrewedRecipeCount(bestCoins: Record<number, number>): number {
  return POTION_RECIPES.filter((r) => (bestCoins[r.level] ?? 0) > 0).length;
}

const FAIRY_QUIPS: Record<FairyMood, readonly string[]> = {
  idle: [
    'Pronto para mais uma encomenda mágica?',
    'Onde pus eu o meu livro de receitas?!',
    'Cada essência conta para a próxima poção!',
  ],
  happy: [
    'Maravilha! Vai mesmo para o caldeirão!',
    'Que cheirinho bom a magia fresca!',
    'Ótimo trabalho, meu ajudante!',
  ],
  surprised: [
    'OH! Que quantidade gigante de essências!!',
    'Uau! Quase deixei cair a varinha!',
    'Isto vai encher três caldeirões de uma vez!',
  ],
  worried: [
    'Ui ui... já restam pouquinhas jogadas!',
    'Rápido, o caldeirão está quase a apitar!',
    'Respira fundo! Uma boa rotação resolve!',
  ],
  frustrated: [
    'Ehehe... prometo que aquele fumo era de propósito!',
    'Quem trocou as etiquetas dos frascos?!',
    'Não se passa nada... é apenas espuma roxa!',
  ],
  celebrate: [
    'Tcharam! Mais uma poção concluída!',
    'Dança da vitória com asas e tudo!',
    'O reino encantado agradece a encomenda!',
  ],
  oops: [
    'PUM! Correu só um bocadinho ao lado...',
    'Acho que meti uma semente de rir a mais!',
    'Ups! Vou limpar o fumo colorido já já!',
  ],
};

export function pickFairyQuip(mood: FairyMood, seed = 0): string {
  const list = FAIRY_QUIPS[mood];
  const idx = Math.abs(seed) % list.length;
  return list[idx];
}
