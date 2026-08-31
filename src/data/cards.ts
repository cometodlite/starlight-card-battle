import type { BattleDefinition, CardDefinition, CharacterDefinition, DeckDefinition } from './types';

export const characters: Record<string, CharacterDefinition> = {
  luna: {
    id: 'luna', name: '루나', title: '별빛 마도소녀', element: 'starlight', maxHp: 36,
    portrait: { primary: '#ef9bc7', secondary: '#927ee8', icon: '✦' },
  },
  yuri: {
    id: 'yuri', name: '유리', title: '꿈결의 악몽', element: 'shadow', maxHp: 42,
    portrait: { primary: '#46326f', secondary: '#dd6fbb', icon: '☾' },
    taunt: '후후, 꿈의 끝을 보여줄게…',
  },
};

export const cards: Record<string, CardDefinition> = {
  comet: { id: 'comet', name: '코멧 스파크', kind: 'attack', rarity: 'rare', element: 'starlight', cost: 1, power: 7, description: '적에게 7 피해를 줍니다.', flavor: '반짝, 하고 밤하늘이 갈라졌다!', art: { primary: '#ffb6dc', secondary: '#7854ca', icon: '✦' } },
  ribbon: { id: 'ribbon', name: '루나 리본', kind: 'skill', rarity: 'epic', element: 'bloom', cost: 1, power: 4, draw: 1, description: '4 피해를 주고 카드 1장을 뽑습니다.', flavor: '마음을 묶는 마법의 리본.', art: { primary: '#ffc3c9', secondary: '#ec668a', icon: '🎀' } },
  barrier: { id: 'barrier', name: '스텔라 배리어', kind: 'guard', rarity: 'common', element: 'moon', cost: 1, power: 8, description: '이번 턴 방어도를 8 얻습니다.', flavor: '별의 조각들이 우산처럼 내려앉는다.', art: { primary: '#b1d9ff', secondary: '#5e71d8', icon: '☂' } },
  meteor: { id: 'meteor', name: '메테오 피날레', kind: 'attack', rarity: 'legendary', element: 'starlight', cost: 2, power: 15, description: '적에게 15 피해를 줍니다.', flavor: '소원을 빌기엔 너무 가까운 별똥별.', art: { primary: '#f6b45c', secondary: '#d04c85', icon: '☄' } },
  pulse: { id: 'pulse', name: '문라이트 펄스', kind: 'attack', rarity: 'common', element: 'moon', cost: 1, power: 6, description: '적에게 6 피해를 줍니다.', flavor: '달빛이 심장 박동처럼 번진다.', art: { primary: '#cdbaff', secondary: '#7760c7', icon: '☾' } },
  wish: { id: 'wish', name: '별의 소원', kind: 'skill', rarity: 'rare', element: 'starlight', cost: 0, power: 3, draw: 1, gainEnergy: 1, description: '3 피해를 주고 에너지 1과 카드 1장을 얻습니다.', flavor: '소원은 작게 속삭일수록 잘 들린대.', art: { primary: '#f8e780', secondary: '#e698d1', icon: '✧' } },
};

export const starterDeck: DeckDefinition = {
  id: 'luna-starter', characterId: 'luna', name: '루나의 첫 별자리',
  cardIds: ['comet', 'ribbon', 'barrier', 'meteor', 'pulse', 'wish', 'comet', 'barrier'],
};

export const firstBattle: BattleDefinition = {
  id: 'midnight-garden', enemy: characters.yuri, reward: '별의 파편 × 50', background: 'midnight-garden',
};
