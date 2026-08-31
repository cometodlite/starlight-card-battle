import './styles.css';
import { cards, characters, firstBattle, starterDeck } from './data/cards';
import type { CardDefinition, CardKind } from './data/types';
import { createBattle, endTurn, playCard, type BattleState } from './game/battle';

let state = createBattle();
const app = document.querySelector<HTMLDivElement>('#app')!;

const kindLabel: Record<CardKind, string> = { attack: 'ATTACK', skill: 'SKILL', guard: 'GUARD' };
const cardTemplate = (card: CardDefinition, index: number) => `
  <button class="card rarity-${card.rarity} kind-${card.kind}" data-index="${index}" aria-label="${card.name} 사용">
    <span class="card-glow" style="--primary:${card.art.primary};--secondary:${card.art.secondary}"></span>
    <span class="card-top"><b>${kindLabel[card.kind]}</b><b class="cost">${card.cost}</b></span>
    <span class="card-art" style="--primary:${card.art.primary};--secondary:${card.art.secondary}"><i>${card.art.icon}</i><em></em></span>
    <span class="card-name">${card.name}</span>
    <span class="card-desc">${card.description}</span>
    <span class="card-flavor">“${card.flavor}”</span>
    <span class="card-power">${card.kind === 'guard' ? '🛡' : '✦'} ${card.power}</span>
  </button>`;

function hp(current: number, max: number) { return `${Math.round((current / max) * 100)}%`; }
function render() {
  const player = characters.luna;
  const enemy = firstBattle.enemy;
  const isFinished = Boolean(state.finished);
  app.innerHTML = `
    <main class="game-shell">
      <div class="stars stars-a"></div><div class="stars stars-b"></div><div class="moon"></div>
      <header class="topbar"><a class="brand" href="#"><span>✦</span> STARLY DUEL</a><nav><button class="nav-active">전투</button><button>컬렉션</button><button>덱</button><button>상점</button></nav><div class="currency">✦ <b>1,240</b> <span>◆</span> 85</div></header>
      <section class="battle-stage">
        <div class="enemy-area fighter">
          <div class="speech">"후후, 꿈의 끝을 보여줄게…"</div>
          <div class="portrait enemy-portrait"><div class="hair"></div><div class="face"><i>◕</i><i>◕</i><b>⌣</b></div><div class="orb">☾</div></div>
          <div class="fighter-info enemy-info"><div><strong>${enemy.name}</strong><small>${enemy.title}</small></div><div class="hp"><span style="width:${hp(state.enemyHp, enemy.maxHp)}"></span><b>${state.enemyHp} / ${enemy.maxHp}</b></div></div>
          <div class="intent"><span>☾</span><b>${7 + (state.turn % 3)}</b><small>다음 공격</small></div>
        </div>
        <div class="versus">VS</div>
        <div class="player-area fighter">
          <div class="portrait player-portrait"><div class="hair"></div><div class="face"><i>•</i><i>•</i><b>⌣</b></div><div class="ribbon">✦</div></div>
          <div class="fighter-info player-info"><div><strong>${player.name}</strong><small>${player.title}</small></div><div class="hp player-hp"><span style="width:${hp(state.playerHp, player.maxHp)}"></span><b>${state.playerHp} / ${player.maxHp}</b></div></div>
          <div class="shield ${state.shield ? 'visible' : ''}">🛡 ${state.shield}</div>
        </div>
        <div class="turn-panel"><span>TURN</span><b>${String(state.turn).padStart(2, '0')}</b><div class="energy"><i>✦</i><i>✦</i><i>✦</i><i class="${state.energy === 4 ? '' : 'empty'}">✦</i></div><small>에너지 ${state.energy} / 3</small></div>
      </section>
      <section class="hand-zone">
        <div class="deck-count">DECK <b>${state.drawPile.length}</b></div>
        <div class="message ${isFinished ? 'finished' : ''}">${state.message}</div>
        <div class="hand">${state.hand.map(cardTemplate).join('')}</div>
        <button class="end-turn" id="end-turn">${isFinished ? '새 게임' : '턴 종료'} <span>➜</span></button>
        <div class="discard-count">DISCARD <b>${state.discardPile.length}</b></div>
      </section>
      <aside class="mission"><span>✦</span><div><small>CHAPTER 01 · MIDNIGHT GARDEN</small><b>꿈결의 정원에서</b></div><em>보상 ${firstBattle.reward}</em></aside>
    </main>`;
  document.querySelectorAll<HTMLButtonElement>('.card').forEach((button) => button.addEventListener('click', () => { state = playCard(state, Number(button.dataset.index)); render(); }));
  document.querySelector<HTMLButtonElement>('#end-turn')!.addEventListener('click', () => { state = state.finished ? createBattle() : endTurn(state); render(); });
}

render();

// Data modules are deliberately separate from the renderer so future character, deck and battle content can be added without changing UI logic.
void cards; void starterDeck;
