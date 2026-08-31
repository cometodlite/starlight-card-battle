import { describe, expect, it } from 'vitest';
import {
  COST,
  DEFAULT_STATE,
  PACK_SIZE,
  PITY_LIMIT,
  type GachaState,
  canAfford,
  ownedCount,
  pull,
} from './gacha';

const richState = (): GachaState => ({
  wallet: { gem: 99999, shard: 99999 },
  owned: {},
  pity: 0,
});

/** RNG that replays a fixed sequence (then repeats it). */
const seq = (values: number[]): (() => number) => {
  let i = 0;
  return () => values[i++ % values.length];
};

const RANK = { common: 0, rare: 1, epic: 2, legendary: 3 } as const;

describe('pull — cost & shape', () => {
  it('deducts the single-pull cost and returns one card', () => {
    const start = richState();
    const { state, results } = pull(start, 'single', () => 0);
    expect(results).toHaveLength(1);
    expect(state.wallet.gem).toBe(start.wallet.gem - COST.single.amount);
    expect(state.wallet).not.toBe(start.wallet); // input untouched
    expect(start.wallet.gem).toBe(99999);
  });

  it('deducts the ten-pull cost and returns ten cards', () => {
    const start = richState();
    const { state, results } = pull(start, 'ten', () => 0);
    expect(results).toHaveLength(PACK_SIZE);
    // ten-pull costs shards; duplicate cards in the pack refund some back
    const refunded = results.reduce((sum, r) => sum + r.shards, 0);
    expect(state.wallet.shard).toBe(start.wallet.shard - COST.ten.amount + refunded);
  });
});

describe('pull — rarity rules', () => {
  it('guarantees at least RARE on the last card of a ten-pull', () => {
    const { results } = pull(richState(), 'ten', () => 0); // rng 0 => always common
    expect(results.slice(0, 9).every((r) => r.card.rarity === 'common')).toBe(true);
    expect(RANK[results[9].card.rarity]).toBeGreaterThanOrEqual(RANK.rare);
  });

  it('does not upgrade the last card when the pack already has RARE+', () => {
    // card 0 rolls epic (0.92), every later roll is common (0)
    const rng = seq([0.92, 0, ...Array<number>(20).fill(0)]);
    const { results } = pull(richState(), 'ten', rng);
    expect(results[0].card.rarity).toBe('epic');
    expect(results[9].card.rarity).toBe('common');
  });

  it('forces a legendary once the pity limit is reached, then resets pity', () => {
    let state = richState();
    const rng = () => 0; // never rolls legendary on its own
    for (let i = 0; i < PITY_LIMIT - 1; i += 1) {
      state = pull(state, 'single', rng).state;
    }
    expect(state.pity).toBe(PITY_LIMIT - 1);
    const { state: after, results } = pull(state, 'single', rng);
    expect(results[0].card.rarity).toBe('legendary');
    expect(after.pity).toBe(0);
  });
});

describe('pull — collection & duplicates', () => {
  it('marks the first copy new with no shard refund', () => {
    const { state, results } = pull(richState(), 'single', () => 0);
    expect(results[0].isNew).toBe(true);
    expect(results[0].shards).toBe(0);
    expect(ownedCount(state)).toBe(1);
    expect(state.owned[results[0].card.id]).toBe(1);
  });

  it('refunds shards for a duplicate and banks them in the wallet', () => {
    const first = pull(richState(), 'single', () => 0);
    const second = pull(first.state, 'single', () => 0); // same card again
    expect(second.results[0].isNew).toBe(false);
    expect(second.results[0].shards).toBeGreaterThan(0);
    // a single pull costs gems, so shards only move by the refund
    expect(second.state.wallet.gem).toBe(first.state.wallet.gem - COST.single.amount);
    expect(second.state.wallet.shard).toBe(first.state.wallet.shard + second.results[0].shards);
    expect(second.state.owned[second.results[0].card.id]).toBe(2);
  });
});

describe('pull — determinism', () => {
  it('produces identical results for an identical RNG sequence', () => {
    const values = [0.1, 0.4, 0.95, 0.02, 0.7, 0.99, 0.3, 0.55, 0.88, 0.01, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
    const a = pull(richState(), 'ten', seq(values));
    const b = pull(richState(), 'ten', seq(values));
    expect(a.results.map((r) => r.card.id)).toEqual(b.results.map((r) => r.card.id));
  });
});

describe('helpers', () => {
  it('canAfford reflects the wallet', () => {
    expect(canAfford(DEFAULT_STATE, 'single')).toBe(true);
    const broke: GachaState = { ...DEFAULT_STATE, wallet: { gem: 0, shard: 0 } };
    expect(canAfford(broke, 'single')).toBe(false);
    expect(canAfford(broke, 'ten')).toBe(false);
  });
});
