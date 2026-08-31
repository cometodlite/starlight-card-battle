import type { GachaState } from '../game/gacha';
import type { View } from './shell';

/** Shared services handed to every screen. */
export interface AppContext {
  /** Current persisted gacha/collection state. */
  readonly gacha: GachaState;
  /** Replace the gacha state and persist it. */
  setGacha(state: GachaState): void;
  /** Switch the active screen. */
  navigate(view: View): void;
}
