import { describe, expect, it, vi } from 'vitest';
import { campaign, characters } from '../data/cards';
import type { BattleDefinition, DeckDefinition } from '../data/types';
import { createBattle, endTurn, nextBattle, playCard, stageIndex } from './battle';
import { BALANCE, enemyIntent } from './config';

/** A deck of eight identical cards, so the opening hand is fully deterministic. */
const deckOf = (cardId: string): DeckDefinition => ({
  id: 'test-deck',
  characterId: 'luna',
  name: 'Test Deck',
  cardIds: Array<string>(8).fill(cardId),
});

const weakEnemy: BattleDefinition = {
  id: 'test-battle',
  chapter: 'TEST',
  title: 'Test Battle',
  background: 'test',
  reward: 'none',
  enemy: { ...characters.yuri, maxHp: 10 },
};

describe('enemyIntent', () => {
  it('is base + (turn % cycle) for the default pattern', () => {
    const { base, cycle } = BALANCE.enemyAttack;
    expect(enemyIntent(1)).toBe(base + 1);
    expect(enemyIntent(cycle)).toBe(base);
    expect(enemyIntent(cycle * 2)).toBe(base);
  });

  it('adds ramp per elapsed turn and honours the cap', () => {
    const pattern = { base: 5, cycle: 2, ramp: 3, max: 12 };
    expect(enemyIntent(1, pattern)).toBe(5 + (1 % 2) + 0); // 6
    expect(enemyIntent(2, pattern)).toBe(5 + (2 % 2) + 3); // 8
    expect(enemyIntent(10, pattern)).toBe(12); // capped
  });
});

describe('createBattle', () => {
  it('deals an opening hand and keeps the rest in the draw pile', () => {
    const state = createBattle(deckOf('comet'));
    expect(state.hand).toHaveLength(BALANCE.handSize);
    expect(state.drawPile).toHaveLength(8 - BALANCE.handSize);
    expect(state.discardPile).toHaveLength(0);
  });

  it('initializes resources', () => {
    const state = createBattle(deckOf('comet'));
    expect(state.turn).toBe(1);
    expect(state.energy).toBe(BALANCE.startingEnergy);
    expect(state.shield).toBe(0);
    expect(state.finished).toBeNull();
    expect(state.playerHp).toBe(state.player.maxHp);
    expect(state.enemyHp).toBe(state.enemy.maxHp);
  });

  it('throws on an unknown character', () => {
    expect(() => createBattle({ ...deckOf('comet'), characterId: 'nobody' })).toThrow();
  });

  it('copies stage metadata from the battle definition', () => {
    const state = createBattle(deckOf('comet'), campaign[1]);
    expect(state.battleId).toBe(campaign[1].id);
    expect(state.chapter).toBe(campaign[1].chapter);
    expect(state.title).toBe(campaign[1].title);
    expect(state.enemy).toBe(campaign[1].enemy);
  });

  it('clamps a carried-over HP value into [1, maxHp]', () => {
    const max = characters.luna.maxHp;
    expect(createBattle(deckOf('comet'), campaign[0], 5).playerHp).toBe(5);
    expect(createBattle(deckOf('comet'), campaign[0], 0).playerHp).toBe(1);
    expect(createBattle(deckOf('comet'), campaign[0], max + 99).playerHp).toBe(max);
  });

  it('shuffles without losing or duplicating cards', () => {
    const cardIds = ['comet', 'ribbon', 'barrier', 'meteor', 'pulse', 'wish', 'comet', 'barrier'];
    const state = createBattle({ id: 'd', characterId: 'luna', name: 'd', cardIds });
    const dealt = [...state.hand, ...state.drawPile].map((card) => card.id).sort();
    expect(dealt).toEqual([...cardIds].sort());
  });
});

describe('playCard', () => {
  it('deals damage and spends energy for an attack', () => {
    const state = createBattle(deckOf('comet')); // comet: cost 1, power 7
    const next = playCard(state, 0);
    expect(next.enemyHp).toBe(state.enemyHp - 7);
    expect(next.energy).toBe(state.energy - 1);
    expect(next.hand).toHaveLength(BALANCE.handSize - 1);
    expect(next.discardPile).toHaveLength(1);
  });

  it('does not mutate the input state', () => {
    const state = createBattle(deckOf('comet'));
    const enemyHp = state.enemyHp;
    playCard(state, 0);
    expect(state.enemyHp).toBe(enemyHp);
    expect(state.hand).toHaveLength(BALANCE.handSize);
  });

  it('rejects a card the player cannot afford', () => {
    const state = createBattle(deckOf('meteor')); // meteor: cost 2
    const afterOne = playCard(state, 0); // energy 3 -> 1
    const afterTwo = playCard(afterOne, 0); // cost 2 > energy 1
    expect(afterTwo.energy).toBe(afterOne.energy);
    expect(afterTwo.hand).toHaveLength(afterOne.hand.length);
    expect(afterTwo.message).toMatch(/부족/);
  });

  it('grants shield instead of damage for a guard card', () => {
    const state = createBattle(deckOf('barrier')); // barrier: guard, power 8
    const next = playCard(state, 0);
    expect(next.shield).toBe(8);
    expect(next.enemyHp).toBe(state.enemyHp);
  });

  it('applies the data-driven draw effect', () => {
    const state = createBattle(deckOf('wish')); // wish: draw 1
    const next = playCard(state, 0);
    expect(next.hand).toHaveLength(state.hand.length); // -1 played, +1 drawn
    expect(next.drawPile).toHaveLength(state.drawPile.length - 1);
  });

  it('applies the data-driven energy gain, capped at maxEnergy', () => {
    const state = createBattle(deckOf('wish')); // wish: cost 0, gainEnergy 1
    const next = playCard(state, 0);
    expect(next.energy).toBe(BALANCE.maxEnergy);
    const again = playCard(next, 0);
    expect(again.energy).toBe(BALANCE.maxEnergy);
  });

  it('ends in victory when the enemy is reduced to 0', () => {
    const state = createBattle(deckOf('meteor'), weakEnemy); // 15 dmg vs 10 hp
    const next = playCard(state, 0);
    expect(next.enemyHp).toBe(0);
    expect(next.finished).toBe('victory');
  });

  it('is a no-op once the battle is finished', () => {
    const won = playCard(createBattle(deckOf('meteor'), weakEnemy), 0);
    const after = playCard(won, 0);
    expect(after.finished).toBe('victory');
    expect(after.enemyHp).toBe(0);
    expect(after.hand).toHaveLength(won.hand.length);
  });
});

describe('endTurn', () => {
  it('applies the enemy attack and advances the turn', () => {
    const state = createBattle(deckOf('comet'));
    const next = endTurn(state);
    expect(next.playerHp).toBe(state.playerHp - enemyIntent(1, state.enemy.attack));
    expect(next.turn).toBe(2);
  });

  it("uses the enemy's own attack pattern", () => {
    const state = createBattle(deckOf('barrier'), campaign[2]); // selene ramps
    const t1 = endTurn(state);
    const t2 = endTurn(t1);
    expect(state.playerHp - t1.playerHp).toBe(enemyIntent(1, state.enemy.attack));
    expect(t1.playerHp - t2.playerHp).toBe(enemyIntent(2, state.enemy.attack));
  });

  it('absorbs damage with shield', () => {
    const guarded = playCard(createBattle(deckOf('barrier')), 0); // shield 8 >= intent(1) 8
    const next = endTurn(guarded);
    expect(next.playerHp).toBe(guarded.playerHp);
    expect(next.shield).toBe(0);
  });

  it('refills energy and redraws a full hand', () => {
    const next = endTurn(playCard(createBattle(deckOf('comet')), 0));
    expect(next.energy).toBe(BALANCE.startingEnergy);
    expect(next.hand).toHaveLength(BALANCE.handSize);
  });

  it('ends in defeat when the player is reduced to 0', () => {
    let state = createBattle(deckOf('comet'));
    for (let i = 0; i < 20 && !state.finished; i += 1) state = endTurn(state);
    expect(state.finished).toBe('defeat');
    expect(state.playerHp).toBe(0);
  });

  it('returns the same state once finished', () => {
    let state = createBattle(deckOf('comet'));
    for (let i = 0; i < 20 && !state.finished; i += 1) state = endTurn(state);
    expect(endTurn(state)).toBe(state);
  });
});

describe('campaign progression', () => {
  const winStage = (index: number) => {
    let state = createBattle(deckOf('supernova'), campaign[index]); // supernova: 22 dmg
    for (let i = 0; i < 50 && !state.finished; i += 1) {
      const afterPlay = playCard(state, 0);
      state = afterPlay.hand.length < state.hand.length ? afterPlay : endTurn(state);
    }
    return state;
  };

  it('stageIndex locates a battle in the campaign', () => {
    expect(stageIndex(campaign[0].id)).toBe(0);
    expect(stageIndex(campaign[2].id)).toBe(2);
    expect(stageIndex('not-a-real-battle')).toBe(-1);
  });

  it('nextBattle advances to the following battle after a win', () => {
    const next = nextBattle(winStage(0));
    expect(next).not.toBeNull();
    expect(next?.battleId).toBe(campaign[1].id);
    expect(next?.turn).toBe(1);
    expect(next?.finished).toBeNull();
  });

  it('nextBattle carries HP forward plus a partial heal', () => {
    const won = winStage(0);
    const heal = Math.round(won.player.maxHp * BALANCE.betweenBattleHeal);
    const expected = Math.min(won.player.maxHp, won.playerHp + heal);
    expect(nextBattle(won)?.playerHp).toBe(expected);
  });

  it('nextBattle returns null after the final battle', () => {
    expect(nextBattle(winStage(campaign.length - 1))).toBeNull();
  });

  it('nextBattle returns null when the battle was not won', () => {
    expect(nextBattle(createBattle(deckOf('comet')))).toBeNull();
  });
});

describe('shuffle determinism', () => {
  it('produces a stable order for a fixed RNG', () => {
    const cardIds = ['comet', 'ribbon', 'barrier', 'meteor', 'pulse', 'wish', 'comet', 'barrier'];
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.42);
    const order = () =>
      createBattle({ id: 'd', characterId: 'luna', name: 'd', cardIds }).drawPile.map((c) => c.id);
    expect(order()).toEqual(order());
    spy.mockRestore();
  });
});
