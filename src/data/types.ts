export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type CardKind = 'attack' | 'skill' | 'guard';
export type Element = 'starlight' | 'moon' | 'bloom' | 'shadow';

/** Result of a finished battle, or `null` while it is still in progress. */
export type Outcome = 'victory' | 'defeat' | null;

/**
 * How much damage an enemy deals when a turn ends. See `enemyIntent`:
 * `base + (turn % cycle) + ramp * (turn - 1)`, capped at `max`.
 */
export interface AttackPattern {
  base: number;
  cycle: number;
  /** Extra damage added for every turn elapsed. Defaults to 0. */
  ramp?: number;
  /** Optional hard cap on the per-turn damage. */
  max?: number;
}

export interface CardDefinition {
  id: string;
  name: string;
  kind: CardKind;
  rarity: CardRarity;
  element: Element;
  cost: number;
  /** Damage for attack/skill cards, or shield gained for guard cards. */
  power: number;
  description: string;
  flavor: string;
  art: CardArt;
  /** Extra cards drawn after this card resolves. */
  draw?: number;
  /** Energy gained after this card resolves (capped at BALANCE.maxEnergy). */
  gainEnergy?: number;
}

export interface CardArt {
  primary: string;
  secondary: string;
  icon: string;
  /**
   * Optional illustration path, relative to the app base URL
   * (e.g. `art/characters/luna.webp`). When absent, the primary/secondary
   * gradient + icon are used as the fallback art.
   */
  image?: string;
}

export interface CharacterDefinition {
  id: string;
  name: string;
  title: string;
  element: Element;
  maxHp: number;
  portrait: CardArt;
  /** Optional line shown in the enemy speech bubble. */
  taunt?: string;
  /** Enemy-only: attack pattern. Falls back to BALANCE.enemyAttack when absent. */
  attack?: AttackPattern;
  /** True for characters the player can field. */
  playable?: boolean;
  /** Playable-only: the character's signature card id. */
  signatureCardId?: string;
}

export interface DeckDefinition {
  id: string;
  characterId: string;
  name: string;
  cardIds: string[];
}

/** A summon pack: the pool of cards a single pull draws from. */
export interface PackDefinition {
  id: string;
  name: string;
  /** Card ids that make up this pack's pull pool. */
  cardIds: string[];
  /** One-line theme blurb shown on the summon screen. */
  blurb?: string;
}

export interface BattleDefinition {
  id: string;
  /** Small-caps label shown in the mission panel, e.g. "CHAPTER 02 · THORN HOLLOW". */
  chapter: string;
  /** Human-readable battle name shown under the chapter label. */
  title: string;
  enemy: CharacterDefinition;
  reward: string;
  background: string;
}
