import type { AttackPattern } from '../data/types';

/** Central tuning knobs for the battle prototype. */
export const BALANCE = {
  /** Energy refilled at the start of every turn. */
  startingEnergy: 3,
  /** Hard cap on energy (some cards push above the starting value). */
  maxEnergy: 4,
  /** Cards drawn into an empty hand at the start of every turn. */
  handSize: 5,
  /** Fraction of max HP the player recovers between campaign battles. */
  betweenBattleHeal: 0.3,
  /** Attack pattern used when an enemy does not define its own. */
  enemyAttack: { base: 7, cycle: 3 } satisfies AttackPattern,
} as const;

/**
 * Damage the enemy will deal when the given (1-based) turn ends:
 * `base + (turn % cycle) + ramp * (turn - 1)`, optionally capped at `max`.
 */
export const enemyIntent = (
  turn: number,
  pattern: AttackPattern = BALANCE.enemyAttack,
): number => {
  const { base, cycle, ramp = 0, max } = pattern;
  const raw = base + (turn % cycle) + ramp * (turn - 1);
  return max === undefined ? raw : Math.min(raw, max);
};
