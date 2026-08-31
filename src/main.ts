import './styles.css';
import { loadGacha, saveGacha } from './game/storage';
import { mountBattle } from './ui/battle-view';
import type { AppContext } from './ui/context';
import { mountGacha } from './ui/gacha-view';
import type { View } from './ui/shell';

const app = document.querySelector<HTMLDivElement>('#app')!;

let gachaState = loadGacha();

const ctx: AppContext = {
  get gacha() {
    return gachaState;
  },
  setGacha(next) {
    gachaState = next;
    saveGacha(next);
  },
  navigate: show,
};

function show(view: View): void {
  if (view === 'gacha') mountGacha(app, ctx);
  else mountBattle(app, ctx);
}

show('battle');
