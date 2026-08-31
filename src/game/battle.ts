import { cards, characters, firstBattle, starterDeck } from '../data/cards';
import type {
  BattleDefinition,
  CardDefinition,
  CharacterDefinition,
  DeckDefinition,
  Outcome,
} from '../data/types';
import { BALANCE, enemyIntent } from './config';

export interface BattleState {
  player: CharacterDefinition;
  enemy: CharacterDefinition;
  reward: string;
  playerHp: number;
  enemyHp: number;
  energy: number;
  shield: number;
  turn: number;
  hand: CardDefinition[];
  drawPile: CardDefinition[];
  discardPile: CardDefinition[];
  message: string;
  finished: Outcome;
}

/** Fisher–Yates shuffle; returns a new array and leaves the input untouched. */
const shuffle = <T>(list: readonly T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Move up to `amount` cards into the hand, reshuffling the discard pile when the draw pile runs dry. */
const draw = (state: BattleState, amount: number): void => {
  for (let i = 0; i < amount; i += 1) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) return;
      state.drawPile = shuffle(state.discardPile);
      state.discardPile = [];
    }
    const card = state.drawPile.pop();
    if (card) state.hand.push(card);
  }
};

export function createBattle(
  deck: DeckDefinition = starterDeck,
  battle: BattleDefinition = firstBattle,
): BattleState {
  const player = characters[deck.characterId];
  if (!player) throw new Error(`Unknown character: ${deck.characterId}`);

  const state: BattleState = {
    player,
    enemy: battle.enemy,
    reward: battle.reward,
    playerHp: player.maxHp,
    enemyHp: battle.enemy.maxHp,
    energy: BALANCE.startingEnergy,
    shield: 0,
    turn: 1,
    hand: [],
    drawPile: shuffle(deck.cardIds.map((id) => cards[id])),
    discardPile: [],
    message: `${player.name}의 별빛이 전장을 비춥니다!`,
    finished: null,
  };
  draw(state, BALANCE.handSize);
  return state;
}

export function playCard(state: BattleState, cardIndex: number): BattleState {
  const next = structuredClone(state);
  const card = next.hand[cardIndex];
  if (!card || next.finished) return next;
  if (card.cost > next.energy) {
    next.message = '에너지가 조금 부족해요!';
    return next;
  }

  next.energy -= card.cost;
  next.hand.splice(cardIndex, 1);
  next.discardPile.push(card);

  if (card.kind === 'guard') {
    next.shield += card.power;
    next.message = `${card.name}! 방어도 ${card.power} 획득`;
  } else {
    next.enemyHp = Math.max(0, next.enemyHp - card.power);
    next.message = `${card.name}! ${next.enemy.name}에게 ${card.power} 피해`;
  }

  if (card.draw) draw(next, card.draw);
  if (card.gainEnergy) {
    next.energy = Math.min(BALANCE.maxEnergy, next.energy + card.gainEnergy);
  }

  if (next.enemyHp === 0) {
    next.finished = 'victory';
    next.message = `✨ 승리! ${next.enemy.name}의 악몽이 별빛 속에서 사라졌어요.`;
  }
  return next;
}

export function endTurn(state: BattleState): BattleState {
  if (state.finished) return state;
  const next = structuredClone(state);

  const attack = enemyIntent(next.turn);
  const absorbed = Math.min(next.shield, attack);
  const damage = attack - absorbed;

  next.playerHp = Math.max(0, next.playerHp - damage);
  next.shield = 0;
  next.turn += 1;
  next.energy = BALANCE.startingEnergy;
  next.discardPile.push(...next.hand.splice(0));
  draw(next, BALANCE.handSize);

  next.message = absorbed
    ? `${next.enemy.name}의 달그림자를 방어했어요! (${absorbed} 흡수)`
    : `${next.enemy.name}의 달그림자! ${damage} 피해를 받았어요.`;

  if (next.playerHp === 0) {
    next.finished = 'defeat';
    next.message = '별빛이 잠시 흐려졌어요… 다시 한 번 도전해 볼까요?';
  }
  return next;
}
