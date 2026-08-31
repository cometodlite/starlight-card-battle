import type {
  BattleDefinition,
  CardDefinition,
  CharacterDefinition,
  DeckDefinition,
  PackDefinition,
} from './types';

export const characters: Record<string, CharacterDefinition> = {
  luna: {
    id: 'luna', name: '루나', title: '별빛 마도소녀', element: 'starlight', maxHp: 36,
    portrait: { primary: '#ef9bc7', secondary: '#927ee8', icon: '✦', image: 'art/characters/luna.webp' },
    playable: true, signatureCardId: 'supernova',
  },
  mio: {
    id: 'mio', name: '미오', title: '조각달의 마도소녀', element: 'moon', maxHp: 38,
    portrait: { primary: '#b8d0f5', secondary: '#7b6fd0', icon: '☾' },
    playable: true, signatureCardId: 'moonwaltz',
  },
  rin: {
    id: 'rin', name: '린', title: '개화의 마도소녀', element: 'bloom', maxHp: 34,
    portrait: { primary: '#ffc6d4', secondary: '#e58bb0', icon: '✿' },
    playable: true, signatureCardId: 'fullbloom',
  },
  yuri: {
    id: 'yuri', name: '유리', title: '꿈결의 악몽', element: 'shadow', maxHp: 42,
    portrait: { primary: '#46326f', secondary: '#dd6fbb', icon: '☾', image: 'art/characters/yuri.webp' },
    taunt: '후후, 꿈의 끝을 보여줄게…',
    attack: { base: 7, cycle: 3 },
  },
  nox: {
    id: 'nox', name: '녹스', title: '별을 쫓는 그림자', element: 'shadow', maxHp: 46,
    portrait: { primary: '#3a2a5c', secondary: '#7d5bd0', icon: '✵', image: 'art/characters/nox.webp' },
    taunt: '네 별빛… 내가 전부 삼켜줄게.',
    attack: { base: 8, cycle: 2, ramp: 1, max: 16 },
  },
  selene: {
    id: 'selene', name: '셀레네', title: '잠든 달의 여신', element: 'moon', maxHp: 64,
    portrait: { primary: '#8ab6ff', secondary: '#c9a3ff', icon: '◐', image: 'art/characters/selene.webp' },
    taunt: '꿈에서 깨어나면… 아무것도 남지 않아.',
    attack: { base: 9, cycle: 3, ramp: 2, max: 22 },
  },
};

export const cards: Record<string, CardDefinition> = {
  // — starlight —
  glimmer: { id: 'glimmer', name: '반짝임', kind: 'attack', rarity: 'common', element: 'starlight', cost: 0, power: 3, description: '적에게 3 피해를 줍니다.', flavor: '작은 빛도 어둠 속에선 눈부시다.', art: { primary: '#ffe6a0', secondary: '#c98fd8', icon: '✧' } },
  comet: { id: 'comet', name: '코멧 스파크', kind: 'attack', rarity: 'rare', element: 'starlight', cost: 1, power: 7, description: '적에게 7 피해를 줍니다.', flavor: '반짝, 하고 밤하늘이 갈라졌다!', art: { primary: '#ffb6dc', secondary: '#7854ca', icon: '✦' } },
  wish: { id: 'wish', name: '별의 소원', kind: 'skill', rarity: 'rare', element: 'starlight', cost: 0, power: 3, draw: 1, gainEnergy: 1, description: '3 피해를 주고 에너지 1과 카드 1장을 얻습니다.', flavor: '소원은 작게 속삭일수록 잘 들린대.', art: { primary: '#f8e780', secondary: '#e698d1', icon: '✧' } },
  meteor: { id: 'meteor', name: '메테오 피날레', kind: 'attack', rarity: 'legendary', element: 'starlight', cost: 2, power: 15, description: '적에게 15 피해를 줍니다.', flavor: '소원을 빌기엔 너무 가까운 별똥별.', art: { primary: '#f6b45c', secondary: '#d04c85', icon: '☄' } },
  supernova: { id: 'supernova', name: '초신성', kind: 'attack', rarity: 'legendary', element: 'starlight', cost: 3, power: 22, description: '적에게 22 피해를 줍니다.', flavor: '별의 마지막은 가장 밝게 타오른다.', art: { primary: '#ffd27a', secondary: '#e0568f', icon: '✺' } },

  // — moon —
  pulse: { id: 'pulse', name: '문라이트 펄스', kind: 'attack', rarity: 'common', element: 'moon', cost: 1, power: 6, description: '적에게 6 피해를 줍니다.', flavor: '달빛이 심장 박동처럼 번진다.', art: { primary: '#cdbaff', secondary: '#7760c7', icon: '☾' } },
  crescent: { id: 'crescent', name: '초승달 베기', kind: 'attack', rarity: 'rare', element: 'moon', cost: 1, power: 8, description: '적에게 8 피해를 줍니다.', flavor: '가느다란 달이 밤을 가른다.', art: { primary: '#bfe0ff', secondary: '#6a7ce0', icon: '☾' } },
  barrier: { id: 'barrier', name: '스텔라 배리어', kind: 'guard', rarity: 'common', element: 'moon', cost: 1, power: 8, description: '이번 턴 방어도를 8 얻습니다.', flavor: '별의 조각들이 우산처럼 내려앉는다.', art: { primary: '#b1d9ff', secondary: '#5e71d8', icon: '☂' } },
  lullaby: { id: 'lullaby', name: '별의 자장가', kind: 'guard', rarity: 'rare', element: 'moon', cost: 1, power: 12, description: '이번 턴 방어도를 12 얻습니다.', flavor: '잠든 사이엔 아무도 다치지 않아.', art: { primary: '#a9c9ff', secondary: '#5566c9', icon: '☾' } },
  nebula: { id: 'nebula', name: '성운의 숨결', kind: 'skill', rarity: 'epic', element: 'moon', cost: 1, power: 5, gainEnergy: 1, description: '5 피해를 주고 에너지 1을 얻습니다.', flavor: '먼 별들이 뒤척이며 숨을 내쉰다.', art: { primary: '#c7c0ff', secondary: '#6f66c9', icon: '✵' } },
  moonwaltz: { id: 'moonwaltz', name: '월광 왈츠', kind: 'attack', rarity: 'legendary', element: 'moon', cost: 3, power: 20, description: '적에게 20 피해를 줍니다.', flavor: '달빛을 밟으며 세 걸음, 그리고 마지막 회전.', art: { primary: '#a9c6ff', secondary: '#6f5fc9', icon: '☾' } },

  // — bloom —
  bramble: { id: 'bramble', name: '가시 덩굴', kind: 'skill', rarity: 'common', element: 'bloom', cost: 1, power: 5, draw: 1, description: '5 피해를 주고 카드 1장을 뽑습니다.', flavor: '뻗어나간 덩굴 끝마다 작은 꽃이 핀다.', art: { primary: '#ffcbd6', secondary: '#e07396', icon: '❁' } },
  ribbon: { id: 'ribbon', name: '루나 리본', kind: 'skill', rarity: 'epic', element: 'bloom', cost: 1, power: 4, draw: 1, description: '4 피해를 주고 카드 1장을 뽑습니다.', flavor: '마음을 묶는 마법의 리본.', art: { primary: '#ffc3c9', secondary: '#ec668a', icon: '🎀' } },
  thornguard: { id: 'thornguard', name: '가시 정원', kind: 'guard', rarity: 'rare', element: 'bloom', cost: 1, power: 9, description: '이번 턴 방어도를 9 얻습니다.', flavor: '함부로 다가오면 찔릴 거야.', art: { primary: '#ffb9c6', secondary: '#d95f7f', icon: '✿' } },
  petalstorm: { id: 'petalstorm', name: '꽃잎 폭풍', kind: 'attack', rarity: 'epic', element: 'bloom', cost: 2, power: 12, description: '적에게 12 피해를 줍니다.', flavor: '흩날리는 꽃잎 하나하나가 칼날.', art: { primary: '#ffc0cf', secondary: '#e75f92', icon: '❀' } },
  fullbloom: { id: 'fullbloom', name: '만개, 봄의 진혼곡', kind: 'skill', rarity: 'legendary', element: 'bloom', cost: 2, power: 8, draw: 3, description: '8 피해를 주고 카드 3장을 뽑습니다.', flavor: '한 번의 만개를 위해 사계절을 견뎠어.', art: { primary: '#ffc0d8', secondary: '#df6fa0', icon: '❀' } },

  // — shadow —
  voidcall: { id: 'voidcall', name: '공허의 부름', kind: 'skill', rarity: 'rare', element: 'shadow', cost: 0, power: 2, draw: 1, description: '2 피해를 주고 카드 1장을 뽑습니다.', flavor: '어둠은 언제나 한 발짝 뒤에서 대답한다.', art: { primary: '#4a326d', secondary: '#b268bb', icon: '✶' } },
  nightveil: { id: 'nightveil', name: '밤의 장막', kind: 'guard', rarity: 'common', element: 'shadow', cost: 1, power: 7, description: '이번 턴 방어도를 7 얻습니다.', flavor: '밤을 끌어당겨 몸을 감싼다.', art: { primary: '#4b3a72', secondary: '#9a6fc9', icon: '☾' } },
  eclipse: { id: 'eclipse', name: '월식', kind: 'attack', rarity: 'epic', element: 'shadow', cost: 2, power: 13, description: '적에게 13 피해를 줍니다.', flavor: '빛을 삼킨 자리엔 무엇이 남을까.', art: { primary: '#5a3f86', secondary: '#c96fc0', icon: '◑' } },
};

export const packs: Record<string, PackDefinition> = {
  luna: {
    id: 'luna',
    name: '루나 팩',
    blurb: '별빛 마도소녀가 처음 손에 쥔 별자리. 네 기운의 16장.',
    cardIds: [
      'glimmer', 'comet', 'wish', 'meteor', 'supernova',
      'pulse', 'crescent', 'barrier', 'lullaby',
      'bramble', 'ribbon', 'thornguard', 'petalstorm',
      'voidcall', 'nightveil', 'eclipse',
    ],
  },
};

export const starterDeck: DeckDefinition = {
  id: 'luna-starter', characterId: 'luna', name: '루나의 첫 별자리',
  cardIds: [
    'comet', 'comet', 'pulse', 'pulse', 'crescent',
    'glimmer', 'glimmer', 'barrier', 'barrier', 'lullaby',
    'wish', 'ribbon', 'meteor',
  ],
};

export const campaign: BattleDefinition[] = [
  {
    id: 'midnight-garden', chapter: 'CHAPTER 01 · MIDNIGHT GARDEN', title: '꿈결의 정원에서',
    enemy: characters.yuri, reward: '별의 파편 × 50', background: 'midnight-garden',
  },
  {
    id: 'thorn-hollow', chapter: 'CHAPTER 02 · THORN HOLLOW', title: '가시덩굴 골짜기',
    enemy: characters.nox, reward: '별의 파편 × 90', background: 'thorn-hollow',
  },
  {
    id: 'lunar-throne', chapter: 'CHAPTER 03 · LUNAR THRONE', title: '잠든 달의 옥좌',
    enemy: characters.selene, reward: '달의 눈물 × 1', background: 'lunar-throne',
  },
];

/** First battle of the campaign; kept as a named export for convenience. */
export const firstBattle: BattleDefinition = campaign[0];
