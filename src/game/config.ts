/** Central tuning knobs for the battle prototype. */
export const BALANCE = {
  /** Energy refilled at the start of every turn. */
  startingEnergy: 3,
  /** Hard cap on energy (some cards push above the starting value). */
  maxEnergy: 4,
  /** Cards drawn into an empty hand at the start of every turn. */
  handSize: 5,
  /** Enemy attack damage = base + (turn % cycle). */
  enemyAttack: { base: 7, cycle: 3 },
} as const;

/** Damage the enemy will deal when the given turn ends. */
export const enemyIntent = (turn: number): number =>
  BALANCE.enemyAttack.base + (turn % BALANCE.enemyAttack.cycle);
