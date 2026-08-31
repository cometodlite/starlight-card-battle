import { DEFAULT_STATE, type GachaState } from './gacha';

const KEY = 'starry-duel:gacha:v1';

/** Load the persisted gacha state, falling back to a fresh copy of the defaults. */
export function loadGacha(): GachaState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw) as Partial<GachaState>;
    // `pity` was a single number before packs; drop that old shape.
    const pity =
      parsed.pity && typeof parsed.pity === 'object' ? parsed.pity : {};
    return {
      wallet: { ...DEFAULT_STATE.wallet, ...parsed.wallet },
      owned: parsed.owned ?? {},
      pity,
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

/** Persist the gacha state; silently no-ops if storage is unavailable. */
export function saveGacha(state: GachaState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage disabled / full — keep running from memory */
  }
}

/** Wipe the saved gacha state (used by the reset control). */
export function clearGacha(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
