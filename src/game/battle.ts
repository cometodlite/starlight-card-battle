import { cards, characters, firstBattle, starterDeck } from '../data/cards';
import type { CardDefinition } from '../data/types';

export interface BattleState {
  playerHp: number;
  enemyHp: number;
  energy: number;
  shield: number;
  turn: number;
  hand: CardDefinition[];
  drawPile: CardDefinition[];
  discardPile: CardDefinition[];
  message: string;
  finished: 'victory' | 'defeat' | null;
}

const shuffle = <T>(list: T[]): T[] => [...list].sort(() => Math.random() - 0.5);
const draw = (state: BattleState, amount: number): void => {
  for (let i = 0; i < amount; i += 1) {
    if (state.drawPile.length === 0 && state.discardPile.length) state.drawPile = shuffle(state.discardPile.splice(0));
    const card = state.drawPile.pop();
    if (card) state.hand.push(card);
  }
};

export function createBattle(): BattleState {
  const deck = shuffle(starterDeck.cardIds.map((id) => cards[id]));
  const state: BattleState = {
    playerHp: characters.luna.maxHp, enemyHp: firstBattle.enemy.maxHp, energy: 3, shield: 0, turn: 1,
    hand: [], drawPile: deck, discardPile: [], message: '루나의 별빛이 전장을 비춥니다!', finished: null,
  };
  draw(state, 5);
  return state;
}

export function playCard(state: BattleState, cardIndex: number): BattleState {
  const next = structuredClone(state);
  const card = next.hand[cardIndex];
  if (!card || next.finished) return next;
  if (card.cost > next.energy) { next.message = '에너지가 조금 부족해요!'; return next; }
  next.energy -= card.cost;
  next.hand.splice(cardIndex, 1);
  next.discardPile.push(card);
  if (card.kind === 'guard') { next.shield += card.power; next.message = `${card.name}! 방어도 ${card.power} 획득`; }
  else {
    next.enemyHp = Math.max(0, next.enemyHp - card.power);
    next.message = `${card.name}! 유리에게 ${card.power} 피해`; 
    if (card.id === 'ribbon' || card.id === 'wish') draw(next, 1);
    if (card.id === 'wish') next.energy = Math.min(4, next.energy + 1);
  }
  if (next.enemyHp === 0) { next.finished = 'victory'; next.message = '✨ 승리! 유리의 악몽이 별빛 속에서 사라졌어요.'; }
  return next;
}

export function endTurn(state: BattleState): BattleState {
  if (state.finished) return state;
  const next = structuredClone(state);
  const attack = 7 + (next.turn % 3);
  const absorbed = Math.min(next.shield, attack);
  const damage = attack - absorbed;
  next.playerHp = Math.max(0, next.playerHp - damage);
  next.shield = 0;
  next.turn += 1;
  next.energy = 3;
  next.discardPile.push(...next.hand.splice(0));
  draw(next, 5);
  next.message = absorbed ? `유리의 달그림자를 방어했어요! (${absorbed} 흡수)` : `유리의 달그림자! ${damage} 피해를 받았어요.`;
  if (next.playerHp === 0) { next.finished = 'defeat'; next.message = '별빛이 잠시 흐려졌어요… 다시 한 번 도전해 볼까요?'; }
  return next;
}
