import { packs } from '../data/cards';
import type { CardRarity } from '../data/types';
import {
  COST,
  DEFAULT_STATE,
  type PullKind,
  type PullResult,
  canAfford,
  packOwned,
  packSize,
  pityRemaining,
  pull,
} from '../game/gacha';
import { clearGacha } from '../game/storage';
import type { AppContext } from './context';
import { displayCard, esc, topbar, wireNav } from './shell';

/** Currently selected pack. Persists across view switches. */
let activePackId = Object.keys(packs)[0];

const prefersReducedMotion = (): boolean =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const RARITY_LABEL: Record<CardRarity, string> = {
  common: 'COMMON',
  rare: 'RARE',
  epic: 'EPIC',
  legendary: 'LEGENDARY',
};

/** Per-card dwell before revealing the next one; rarer cards linger. */
const DWELL: Record<CardRarity, number> = { common: 260, rare: 320, epic: 620, legendary: 1050 };

export function mountGacha(root: HTMLElement, ctx: AppContext): void {
  const { gacha } = ctx;
  if (!packs[activePackId]) activePackId = Object.keys(packs)[0];
  const pack = packs[activePackId];
  const owned = packOwned(gacha, activePackId);
  const toPity = pityRemaining(gacha, activePackId);

  const pullButton = (kind: PullKind, label: string): string => {
    const { currency, amount } = COST[kind];
    const symbol = currency === 'gem' ? '◆' : '✦';
    const ok = canAfford(gacha, kind);
    return `<button class="summon-btn" data-pull="${kind}"${ok ? '' : ' disabled'}>
      ${label}<span>${symbol} ${amount.toLocaleString('en-US')}</span>
    </button>`;
  };

  const packTabs =
    Object.keys(packs).length > 1
      ? `<div class="pack-tabs">${Object.values(packs)
          .map(
            (p) =>
              `<button data-pack="${p.id}"${
                p.id === activePackId ? ' class="active"' : ''
              }>${esc(p.name)}</button>`,
          )
          .join('')}</div>`
      : '';

  root.innerHTML = `
    <main class="gacha-shell">
      <div class="stars stars-a"></div><div class="stars stars-b"></div><div class="moon"></div>
      ${topbar('gacha', gacha.wallet)}
      <section class="summon-stage">
        ${packTabs}
        <div class="summon-orb" aria-hidden="true"><i>✦</i></div>
        <div class="summon-copy">
          <h1>${esc(pack.name)}</h1>
          <p>${esc(pack.blurb ?? '아직 만나지 못한 힘을 부릅니다.')}</p>
          <p class="pity">천장까지 <b>${toPity}</b>회 · 10연은 최소 <b>RARE</b> 확정</p>
        </div>
        <div class="summon-actions">
          ${pullButton('single', '1회 소환')}
          ${pullButton('ten', '10연 소환')}
        </div>
        <div class="summon-foot">
          <span class="dex">${esc(pack.name)} <b>${owned} / ${packSize(activePackId)}</b></span>
          <button class="link-btn" data-reset>기록 초기화</button>
        </div>
      </section>
    </main>`;

  wireNav(root, ctx.navigate);

  for (const tab of root.querySelectorAll<HTMLButtonElement>('[data-pack]')) {
    tab.addEventListener('click', () => {
      activePackId = tab.dataset.pack!;
      mountGacha(root, ctx);
    });
  }

  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-pull]')) {
    button.addEventListener('click', () => {
      const kind = button.dataset.pull as PullKind;
      if (!canAfford(gacha, kind)) return;
      const outcome = pull(gacha, activePackId, kind);
      openReveal(root, kind, outcome.results, () => {
        ctx.setGacha(outcome.state);
        mountGacha(root, ctx);
      });
    });
  }

  root.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', () => {
    if (!window.confirm('소환 기록과 도감을 초기화할까요?')) return;
    clearGacha();
    ctx.setGacha(structuredClone(DEFAULT_STATE));
    mountGacha(root, ctx);
  });
}

function pullCardMarkup(result: PullResult, index: number): string {
  const badge = result.isNew
    ? '<span class="pc-badge is-new">NEW</span>'
    : `<span class="pc-badge is-dup">+${result.shards} ✦</span>`;
  return `<div class="pull-card" data-i="${index}" data-rarity="${result.card.rarity}">
    <div class="pull-card-inner">
      <div class="pc-back"><span>✦</span></div>
      <div class="pc-front">
        <span class="pc-rarity">${RARITY_LABEL[result.card.rarity]}</span>
        ${displayCard(result.card)}
        ${badge}
      </div>
    </div>
  </div>`;
}

function openReveal(
  root: HTMLElement,
  kind: PullKind,
  results: PullResult[],
  commit: () => void,
): void {
  const reduced = prefersReducedMotion();
  const overlay = document.createElement('div');
  overlay.className = 'reveal';
  overlay.dataset.kind = kind;
  overlay.innerHTML = `
    <div class="reveal-flash" aria-hidden="true"></div>
    <div class="reveal-grid" data-count="${results.length}">
      ${results.map(pullCardMarkup).join('')}
    </div>
    <div class="reveal-foot">
      <button class="link-btn" data-skip>전체 공개</button>
      <button class="summon-btn" data-done hidden>확인</button>
    </div>`;
  root.appendChild(overlay);

  const cardEls = [...overlay.querySelectorAll<HTMLElement>('.pull-card')];
  const flash = overlay.querySelector<HTMLElement>('.reveal-flash')!;
  const skipBtn = overlay.querySelector<HTMLButtonElement>('[data-skip]')!;
  const doneBtn = overlay.querySelector<HTMLButtonElement>('[data-done]')!;
  let timer = 0;
  let finished = false;

  const fireFlash = (): void => {
    flash.classList.remove('fire');
    void flash.offsetWidth; // restart the animation
    flash.classList.add('fire');
  };

  const revealAt = (i: number): void => {
    const el = cardEls[i];
    if (!el || el.classList.contains('flipped')) return;
    el.classList.add('flipped');
    const rarity = results[i].card.rarity;
    if (!reduced && (rarity === 'epic' || rarity === 'legendary')) {
      el.classList.add('burst');
      if (rarity === 'legendary') fireFlash();
    }
  };

  const finish = (): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    cardEls.forEach((_, i) => revealAt(i));
    skipBtn.hidden = true;
    doneBtn.hidden = false;
    overlay.classList.add('done');
    doneBtn.focus();
  };

  const step = (i: number): void => {
    if (i >= results.length) {
      finish();
      return;
    }
    revealAt(i);
    const delay = reduced ? 0 : DWELL[results[i].card.rarity];
    timer = window.setTimeout(() => step(i + 1), delay);
  };

  skipBtn.addEventListener('click', finish);
  doneBtn.addEventListener('click', () => {
    overlay.remove();
    commit();
  });
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay && !finished) finish();
  });

  if (reduced) {
    finish();
  } else {
    timer = window.setTimeout(() => step(0), 260);
  }
}
