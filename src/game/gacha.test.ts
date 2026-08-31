import { describe, expect, it } from 'vitest';
import { packs } from '../data/cards';
import {
  COST,
  DEFAULT_STATE,
  PITY_LIMIT,
  TEN_PULL_COUNT,
  type GachaState,
  canAfford,
  ownedCount,
  packOwned,
  packPool,
  packSize,
  pull,
} from './gacha';

const PACK = 'luna';

const richState = (): GachaState => ({
  wallet: { gem: 99999, shard: 99999 },
  owned: {},
  pity: {},
});

/** RNG that replays a fixed sequence (then repeats it). */
const seq = (values: number[]): (() => number) => {
  let i = 0;
  return () => values[i++ % values.length];
};

const RANK = { common: 0, rare: 1, epic: 2, legendary: 3 } as const;

describe('packs', () => {
  it('packPool resolves the luna pack to 16 real cards', () => {
    const pool = packPool(PACK);
    expect(pool).toHaveLength(16);
    expect(pool.every((card) => card && typeof card.id === 'string')).toBe(true);
    expect(packSize(PACK)).toBe(16);
  });

  it("a pull only ever returns cards from the pack's pool", () => {
    const allowed = new Set(packs[PACK].cardIds);
    for (let i = 0; i < 40; i += 1) {
      const { results } = pull(richState(), PACK, 'ten', Math.random);
      expect(results.every((r) => allowed.has(r.card.id))).toBe(true);
    }
    // cards held back for other packs never show up
    for (const held of ['moonwaltz', 'fullbloom', 'nebula']) {
      expect(allowed.has(held)).toBe(false);
    }
  });

  it('packOwned counts distinct pack cards the player has', () => {
    let state = richState();
    state = pull(state, PACK, 'ten').state;
    const distinct = Object.keys(state.owned).filter((id) => packs[PACK].cardIds.includes(id));
    expect(packOwned(state, PACK)).toBe(distinct.length);
  });

  it('throws on an unknown pack', () => {
    expect(() => pull(richState(), 'nope', 'single')).toThrow();
  });
});

describe('pull — cost & shape', () => {
  it('deducts the single-pull cost and returns one card', () => {
    const start = richState();
    const { state, results } = pull(start, PACK, 'single', () => 0);
    expect(results).toHaveLength(1);
    expect(state.wallet.gem).toBe(start.wallet.gem - COST.single.amount);
    expect(state.wallet).not.toBe(start.wallet); // input untouched
    expect(start.wallet.gem).toBe(99999);
  });

  it('deducts the ten-pull cost and returns ten cards', () => {
    const start = richState();
    const { state, results } = pull(start, PACK, 'ten', () => 0);
    expect(results).toHaveLength(TEN_PULL_COUNT);
    // ten-pull costs shards; duplicate cards in the pull refund some back
    const refunded = results.reduce((sum, r) => sum + r.shards, 0);
    expect(state.wallet.shard).toBe(start.wallet.shard - COST.ten.amount + refunded);
  });
});

describe('pull — rarity rules', () => {
  it('guarantees at least RARE on the last card of a ten-pull', () => {
    const { results } = pull(richState(), PACK, 'ten', () => 0); // rng 0 => always common
    expect(results.slice(0, 9).every((r) => r.card.rarity === 'common')).toBe(true);
    expect(RANK[results[9].card.rarity]).toBeGreaterThanOrEqual(RANK.rare);
  });

  it('does not upgrade the last card when the pull already has RARE+', () => {
    // card 0 rolls epic (0.92), every later roll is common (0)
    const rng = seq([0.92, 0, ...Array<number>(20).fill(0)]);
    const { results } = pull(richState(), PACK, 'ten', rng);
    expect(results[0].card.rarity).toBe('epic');
    expect(results[9].card.rarity).toBe('common');
  });

  it("forces a legendary once the pack's pity limit is reached, then resets it", () => {
    let state = richState();
    const rng = () => 0; // never rolls legendary on its own
    for (let i = 0; i < PITY_LIMIT - 1; i += 1) {
      state = pull(state, PACK, 'single', rng).state;
    }
    expect(state.pity[PACK]).toBe(PITY_LIMIT - 1);
    const { state: after, results } = pull(state, PACK, 'single', rng);
    expect(results[0].card.rarity).toBe('legendary');
    expect(after.pity[PACK]).toBe(0);
  });
});

describe('pull — collection & duplicates', () => {
  it('marks the first copy new with no shard refund', () => {
    const { state, results } = pull(richState(), PACK, 'single', () => 0);
    expect(results[0].isNew).toBe(true);
    expect(results[0].shards).toBe(0);
    expect(ownedCount(state)).toBe(1);
    expect(state.owned[results[0].card.id]).toBe(1);
  });

  it('refunds shards for a duplicate and banks them in the wallet', () => {
    const first = pull(richState(), PACK, 'single', () => 0);
    const second = pull(first.state, PACK, 'single', () => 0); // same card again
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
    const a = pull(richState(), PACK, 'ten', seq(values));
    const b = pull(richState(), PACK, 'ten', seq(values));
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
