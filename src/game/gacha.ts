import { cards, packs } from '../data/cards';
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
  /** cardId -> copies owned (shared across every pack). */
  owned: Record<string, number>;
  /** packId -> pulls since that pack's last legendary (drives the pity guarantee). */
  pity: Record<string, number>;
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

/** Cards revealed in a ten-pull. */
export const TEN_PULL_COUNT = 10;
/** A legendary is guaranteed at least once every this many pulls from a pack. */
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
  pity: {},
};

const RARITY_RANK: Record<CardRarity, number> = { common: 0, rare: 1, epic: 2, legendary: 3 };

/** The card pool a pack draws from, in its authored order. */
export function packPool(packId: string): CardDefinition[] {
  const pack = packs[packId];
  if (!pack) throw new Error(`Unknown pack: ${packId}`);
  return pack.cardIds.map((id) => cards[id]);
}

/** Number of distinct cards a pack contains. */
export const packSize = (packId: string): number => packPool(packId).length;

/** How many of a pack's cards the player owns at least one copy of. */
export const packOwned = (state: GachaState, packId: string): number =>
  packs[packId].cardIds.filter((id) => (state.owned[id] ?? 0) > 0).length;

/** Pulls remaining until this pack's guaranteed legendary. */
export const pityRemaining = (state: GachaState, packId: string): number =>
  Math.max(0, PITY_LIMIT - (state.pity[packId] ?? 0));

/** Cards of a rarity within a pool (falls back to the whole pool if the tier is empty). */
const ofRarity = (pool: CardDefinition[], rarity: CardRarity): CardDefinition[] => {
  const hit = pool.filter((card) => card.rarity === rarity);
  return hit.length ? hit : pool;
};

const rollRarity = (rng: () => number): CardRarity => {
  let roll = rng();
  for (const [rarity, chance] of Object.entries(PULL_RATES) as [CardRarity, number][]) {
    if (roll < chance) return rarity;
    roll -= chance;
  }
  return 'common';
};

const pick = <T>(list: T[], rng: () => number): T => list[Math.floor(rng() * list.length)];

export const pullCount = (kind: PullKind): number => (kind === 'single' ? 1 : TEN_PULL_COUNT);

export const canAfford = (state: GachaState, kind: PullKind): boolean => {
  const { currency, amount } = COST[kind];
  return state.wallet[currency] >= amount;
};

/** Total distinct cards owned across all packs. */
export const ownedCount = (state: GachaState): number => Object.keys(state.owned).length;

/**
 * Resolve one pull (single or ten) from `packId`. Deducts the cost, rolls each
 * card applying the pack's pity guarantee and the ten-pull rarity floor, banks
 * duplicate shards, and returns a fresh state plus the ordered results. Pass a
 * seeded `rng` for tests.
 */
export function pull(
  state: GachaState,
  packId: string,
  kind: PullKind,
  rng: () => number = Math.random,
): { state: GachaState; results: PullResult[] } {
  const pool = packPool(packId);
  const next = structuredClone(state);
  const { currency, amount } = COST[kind];
  next.wallet[currency] -= amount;

  const count = pullCount(kind);
  const results: PullResult[] = [];
  let pity = next.pity[packId] ?? 0;

  for (let i = 0; i < count; i += 1) {
    pity += 1;
    let rarity = rollRarity(rng);

    if (pity >= PITY_LIMIT) rarity = 'legendary';

    const isLastOfTen = kind === 'ten' && i === count - 1;
    const alreadyHasFloor = results.some(
      (r) => RARITY_RANK[r.card.rarity] >= RARITY_RANK[TEN_PULL_FLOOR],
    );
    if (isLastOfTen && !alreadyHasFloor && RARITY_RANK[rarity] < RARITY_RANK[TEN_PULL_FLOOR]) {
      rarity = TEN_PULL_FLOOR;
    }

    if (rarity === 'legendary') pity = 0;

    const card = pick(ofRarity(pool, rarity), rng);
    const had = next.owned[card.id] ?? 0;
    const isNew = had === 0;
    next.owned[card.id] = had + 1;

    const shards = isNew ? 0 : SHARD_VALUE[card.rarity];
    if (shards) next.wallet.shard += shards;

    results.push({ card, isNew, shards });
  }

  next.pity[packId] = pity;
  return { state: next, results };
}
