export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type CardKind = 'attack' | 'skill' | 'guard';
export type Element = 'starlight' | 'moon' | 'bloom' | 'shadow';

export interface CardDefinition {
  id: string;
  name: string;
  kind: CardKind;
  rarity: CardRarity;
  element: Element;
  cost: number;
  power: number;
  description: string;
  flavor: string;
  art: CardArt;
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
