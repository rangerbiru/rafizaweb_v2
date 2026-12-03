/**
 * Paket harga: tab Paket Umum / Toko Online / Sekolah/Pesantren / Travel Umroh & Haji (ARIA Tabs).
 * Progressive enhancement: tanpa JS semua panel terbaca berurutan. Panah, Home, End.
 * Di /harga/ (data-phash) tab menulis hash (#toko, #sekolah, #umroh) dan blok `data-ptab-only` mengikuti tab.
 */
import { track } from './analytics';

const rtl = () => document.documentElement.dir === 'rtl';

/** Navigasi panah/Home/End untuk deretan kontrol; mengembalikan indeks tujuan atau -1. */
function nextIndex(e: KeyboardEvent, i: number, last: number): number {
  if (e.key === (rtl() ? 'ArrowLeft' : 'ArrowRight')) return i === last ? 0 : i + 1;
  if (e.key === (rtl() ? 'ArrowRight' : 'ArrowLeft')) return i === 0 ? last : i - 1;
  if (e.key === 'Home') return 0;
  if (e.key === 'End') return last;
  return -1;
}

const root = document.querySelector<HTMLElement>('[data-ptabs]');
if (root) {
  const syncHash = root.hasAttribute('data-phash');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"][data-ptab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-ptab-panel]')];
  const only = [...document.querySelectorAll<HTMLElement>('[data-ptab-only]')];

  function select(key: string, focus = false, push = true) {
    const tab = tabs.find((t) => t.dataset.ptab === key);
    if (!tab) return;
    for (const t of tabs) {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    }
    for (const p of panels) {
      p.hidden = p.dataset.ptabPanel !== key;
      if (!p.hidden && push) {
        p.classList.remove('rz-enter');
        void p.offsetWidth;
        p.classList.add('rz-enter');
        p.addEventListener('animationend', () => p.classList.remove('rz-enter'), { once: true });
      }
    }
    for (const o of only) o.hidden = o.dataset.ptabOnly !== key;
    if (focus) tab.focus();
    if (push) {
      if (syncHash) history.replaceState(null, '', key === 'umum' ? location.pathname : `#${key}`);
      track('select_pricing_tab', { tab: key });
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.ptab!));
    tab.addEventListener('keydown', (e) => {
      const n = nextIndex(e, i, tabs.length - 1);
      if (n < 0) return;
      e.preventDefault();
      select(tabs[n]!.dataset.ptab!, true);
    });
  });

  if (syncHash) {
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (h === 'perbandingan') select('umum', false, false);
      else if (tabs.some((t) => t.dataset.ptab === h)) select(h, false, false);
    };
    addEventListener('hashchange', fromHash);
    fromHash();
  }
}
