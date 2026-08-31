import { cards } from '../data/cards';
import type { CardDefinition, CardRarity } from '../data/types';

export type PullKind = 'single' | 'ten';
export type Currency = 'gem' | 'shard';

export interface PullResult {
  card: CardDefinition;
  /** First copy the player has ever owned. */
  isNew: boolean;
  /** Shards refunded for a duplicate (0 when `isNew`). */
  shards: number;
}

export interface GachaState {
  wallet: Record<Currency, number>;
  /** cardId -> copies owned. */
  owned: Record<string, number>;
  /** Pulls since the last legendary (drives the pity guarantee). */
  pity: number;
}

/** Drop rates by rarity. Keys are ordered most→least common for the roll. */
export const PULL_RATES: Record<CardRarity, number> = {
  common: 0.6,
  rare: 0.3,
  epic: 0.085,
  legendary: 0.015,
};

/** Shards refunded when a pulled card is a duplicate. */
export const SHARD_VALUE: Record<CardRarity, number> = {
  common: 5,
  rare: 20,
  epic: 60,
  legendary: 200,
};

export const PACK_SIZE = 10;
/** A legendary is guaranteed at least once every this many pulls. */
export const PITY_LIMIT = 60;
/** The final card of a ten-pull is at least this rarity. */
export const TEN_PULL_FLOOR: CardRarity = 'rare';

export const COST: Record<PullKind, { currency: Currency; amount: number }> = {
  single: { currency: 'gem', amount: 5 },
  ten: { currency: 'shard', amount: 900 },
};

export const DEFAULT_STATE: GachaState = {
  wallet: { gem: 40, shard: 2000 },
  owned: {},
  pity: 0,
};

const RARITY_RANK: Record<CardRarity, number> = { common: 0, rare: 1, epic: 2, legendary: 3 };

/** Every card of a given rarity (falls back to commons if a tier is somehow empty). */
export const cardsOfRarity = (rarity: CardRarity): CardDefinition[] => {
  const pool = Object.values(cards).filter((card) => card.rarity === rarity);
  return pool.length ? pool : Object.values(cards).filter((card) => card.rarity === 'common');
};

/** Total number of distinct cards in the pool. */
export const POOL_SIZE = Object.keys(cards).length;

const rollRarity = (rng: () => number): CardRarity => {
  let roll = rng();
  for (const [rarity, chance] of Object.entries(PULL_RATES) as [CardRarity, number][]) {
    if (roll < chance) return rarity;
    roll -= chance;
  }
  return 'common';
};

const pick = <T>(list: T[], rng: () => number): T => list[Math.floor(rng() * list.length)];

export const pullCount = (kind: PullKind): number => (kind === 'single' ? 1 : PACK_SIZE);

export const canAfford = (state: GachaState, kind: PullKind): boolean => {
  const { currency, amount } = COST[kind];
  return state.wallet[currency] >= amount;
};

export const ownedCount = (state: GachaState): number => Object.keys(state.owned).length;

/**
 * Resolve one pull (single or ten). Deducts the cost, rolls each card applying
 * the pity guarantee and the ten-pull rarity floor, banks duplicate shards, and
 * returns a fresh state plus the ordered results. Pass a seeded `rng` for tests.
 */
export function pull(
  state: GachaState,
  kind: PullKind,
  rng: () => number = Math.random,
): { state: GachaState; results: PullResult[] } {
  const next = structuredClone(state);
  const { currency, amount } = COST[kind];
  next.wallet[currency] -= amount;

  const count = pullCount(kind);
  const results: PullResult[] = [];

  for (let i = 0; i < count; i += 1) {
    next.pity += 1;
    let rarity = rollRarity(rng);

    if (next.pity >= PITY_LIMIT) rarity = 'legendary';

    const isLastOfPack = kind === 'ten' && i === count - 1;
    const packHasFloor = results.some(
      (r) => RARITY_RANK[r.card.rarity] >= RARITY_RANK[TEN_PULL_FLOOR],
    );
    if (isLastOfPack && !packHasFloor && RARITY_RANK[rarity] < RARITY_RANK[TEN_PULL_FLOOR]) {
      rarity = TEN_PULL_FLOOR;
    }

    if (rarity === 'legendary') next.pity = 0;

    const card = pick(cardsOfRarity(rarity), rng);
    const had = next.owned[card.id] ?? 0;
    const isNew = had === 0;
    next.owned[card.id] = had + 1;

    const shards = isNew ? 0 : SHARD_VALUE[card.rarity];
    if (shards) next.wallet.shard += shards;

    results.push({ card, isNew, shards });
  }

  return { state: next, results };
}
