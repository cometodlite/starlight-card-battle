export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type CardKind = 'attack' | 'skill' | 'guard';
export type Element = 'starlight' | 'moon' | 'bloom' | 'shadow';

/** Result of a finished battle, or `null` while it is still in progress. */
export type Outcome = 'victory' | 'defeat' | null;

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
}

export interface DeckDefinition {
  id: string;
  characterId: string;
  name: string;
  cardIds: string[];
}

export interface BattleDefinition {
  id: string;
  enemy: CharacterDefinition;
  reward: string;
  background: string;
}
