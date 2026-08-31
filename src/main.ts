import './styles.css';
import type { CardDefinition, CardKind } from './data/types';
import { BALANCE, enemyIntent } from './game/config';
import { type BattleState, createBattle, endTurn, nextBattle, playCard } from './game/battle';

const app = document.querySelector<HTMLDivElement>('#app')!;
let state = createBattle();

const kindLabel: Record<CardKind, string> = { attack: 'ATTACK', skill: 'SKILL', guard: 'GUARD' };

const escapeMap: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};
/** Escape user/content-facing text before it lands in an innerHTML template. */
const esc = (value: string): string => value.replace(/[&<>"']/g, (ch) => escapeMap[ch]!);

const hpPercent = (current: number, max: number): string =>
  `${Math.round((current / max) * 100)}%`;

const energyDots = (energy: number): string =>
  Array.from(
    { length: BALANCE.maxEnergy },
    (_, i) => `<i${i < energy ? '' : ' class="empty"'}>✦</i>`,
  ).join('');

const cardTemplate = (card: CardDefinition, index: number, energy: number): string => {
  const affordable = card.cost <= energy;
  return `
  <button class="card rarity-${card.rarity} kind-${card.kind}${affordable ? '' : ' disabled'}" data-index="${index}"${affordable ? '' : ' aria-disabled="true"'} aria-label="${esc(card.name)} 사용">
    <span class="card-glow" style="--primary:${card.art.primary};--secondary:${card.art.secondary}"></span>
    <span class="card-top"><b>${kindLabel[card.kind]}</b><b class="cost">${card.cost}</b></span>
    <span class="card-art" style="--primary:${card.art.primary};--secondary:${card.art.secondary}"><i>${card.art.icon}</i><em></em></span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-desc">${esc(card.description)}</span>
    <span class="card-flavor">“${esc(card.flavor)}”</span>
    <span class="card-power">${card.kind === 'guard' ? '🛡' : '✦'} ${card.power}</span>
  </button>`;
};

/** Label + resulting state for the primary button in the hand zone. */
function turnAction(): { label: string; run: () => BattleState } {
  if (!state.finished) return { label: '턴 종료', run: () => endTurn(state) };
  if (state.finished === 'victory') {
    const advanced = nextBattle(state);
    if (advanced) return { label: '다음 전투', run: () => advanced };
    return { label: '처음부터', run: () => createBattle() };
  }
  return { label: '새 게임', run: () => createBattle() };
}

function render(): void {
  const { player, enemy } = state;
  const finished = Boolean(state.finished);
  const action = turnAction();

  app.innerHTML = `
    <main class="game-shell" data-stage="${state.battleId}">
      <div class="stars stars-a"></div><div class="stars stars-b"></div><div class="moon"></div>
      <header class="topbar"><a class="brand" href="#"><span>✦</span> STARLY DUEL</a><nav><button class="nav-active">전투</button><button>컬렉션</button><button>덱</button><button>상점</button></nav><div class="currency">✦ <b>1,240</b> <span>◆</span> 85</div></header>
      <section class="battle-stage">
        <div class="enemy-area fighter">
          <div class="speech">"${esc(enemy.taunt ?? '')}"</div>
          <div class="portrait enemy-portrait" style="--pp:${enemy.portrait.primary};--ps:${enemy.portrait.secondary}"><div class="hair"></div><div class="face"><i>◕</i><i>◕</i><b>⌣</b></div><div class="orb">${enemy.portrait.icon}</div></div>
          <div class="fighter-info enemy-info"><div><strong>${esc(enemy.name)}</strong><small>${esc(enemy.title)}</small></div><div class="hp"><span style="width:${hpPercent(state.enemyHp, enemy.maxHp)}"></span><b>${state.enemyHp} / ${enemy.maxHp}</b></div></div>
          <div class="intent"><span>☾</span><b>${enemyIntent(state.turn, enemy.attack)}</b><small>다음 공격</small></div>
        </div>
        <div class="versus">VS</div>
        <div class="player-area fighter">
          <div class="portrait player-portrait" style="--pp:${player.portrait.primary};--ps:${player.portrait.secondary}"><div class="hair"></div><div class="face"><i>•</i><i>•</i><b>⌣</b></div><div class="ribbon">${player.portrait.icon}</div></div>
          <div class="fighter-info player-info"><div><strong>${esc(player.name)}</strong><small>${esc(player.title)}</small></div><div class="hp player-hp"><span style="width:${hpPercent(state.playerHp, player.maxHp)}"></span><b>${state.playerHp} / ${player.maxHp}</b></div></div>
          <div class="shield ${state.shield ? 'visible' : ''}">🛡 ${state.shield}</div>
        </div>
        <div class="turn-panel"><span>TURN</span><b>${String(state.turn).padStart(2, '0')}</b><div class="energy">${energyDots(state.energy)}</div><small>에너지 ${state.energy} / ${BALANCE.startingEnergy}</small></div>
      </section>
      <section class="hand-zone">
        <div class="deck-count">DECK <b>${state.drawPile.length}</b></div>
        <div class="message ${finished ? 'finished' : ''}">${esc(state.message)}</div>
        <div class="hand">${state.hand.map((card, i) => cardTemplate(card, i, state.energy)).join('')}</div>
        <button class="end-turn" id="end-turn">${action.label} <span>➜</span></button>
        <div class="discard-count">DISCARD <b>${state.discardPile.length}</b></div>
      </section>
      <aside class="mission"><span>✦</span><div><small>${esc(state.chapter)}</small><b>${esc(state.title)}</b></div><em>보상 ${esc(state.reward)}</em></aside>
    </main>`;

  for (const button of app.querySelectorAll<HTMLButtonElement>('.card')) {
    button.addEventListener('click', () => {
      state = playCard(state, Number(button.dataset.index));
      render();
    });
  }
  app.querySelector<HTMLButtonElement>('#end-turn')!.addEventListener('click', () => {
    state = action.run();
    render();
  });
}

render();
