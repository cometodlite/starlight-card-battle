import type { CardDefinition } from '../data/types';
import type { GachaState } from '../game/gacha';

export type View = 'battle' | 'gacha';
type Tab = View | 'collection' | 'deck';

const escapeMap: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};
/** Escape content-facing text before it lands in an innerHTML template. */
export const esc = (value: string): string => value.replace(/[&<>"']/g, (ch) => escapeMap[ch]!);

const groupDigits = (n: number): string => n.toLocaleString('en-US');

/** Shared top bar. `data-nav` buttons are wired by `wireNav`. */
export function topbar(active: View, wallet: GachaState['wallet']): string {
  const tab = (id: Tab, label: string): string => {
    const disabled = id === 'collection' || id === 'deck';
    return `<button data-nav="${id}"${id === active ? ' class="nav-active"' : ''}${
      disabled ? ' disabled' : ''
    }>${label}</button>`;
  };
  return `<header class="topbar">
    <a class="brand" data-nav="battle" href="#"><span>✦</span> STARLY DUEL</a>
    <nav>${tab('battle', '전투')}${tab('collection', '컬렉션')}${tab('deck', '덱')}${tab('gacha', '소환')}</nav>
    <div class="currency">✦ <b>${groupDigits(wallet.shard)}</b> <span>◆</span> ${groupDigits(wallet.gem)}</div>
  </header>`;
}

/** Attach navigation handlers to every `[data-nav="battle|gacha"]` inside `root`. */
export function wireNav(root: ParentNode, navigate: (view: View) => void): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-nav]')) {
    const target = el.dataset.nav;
    if (target !== 'battle' && target !== 'gacha') continue;
    el.addEventListener('click', (event) => {
      event.preventDefault();
      navigate(target);
    });
  }
}

/** Non-interactive card face, reused by gacha results and the collection. */
export function displayCard(card: CardDefinition, attrs = ''): string {
  const vars = `--primary:${card.art.primary};--secondary:${card.art.secondary}`;
  return `<div class="card rarity-${card.rarity} kind-${card.kind}"${attrs}>
    <span class="card-glow" style="${vars}"></span>
    <span class="card-top"><b>${card.kind.toUpperCase()}</b><b class="cost">${card.cost}</b></span>
    <span class="card-art" style="${vars}"><i>${card.art.icon}</i><em></em></span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-desc">${esc(card.description)}</span>
    <span class="card-flavor">“${esc(card.flavor)}”</span>
    <span class="card-power">${card.kind === 'guard' ? '🛡' : '✦'} ${card.power}</span>
  </div>`;
}
