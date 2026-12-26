// Remembers things between visits: in the browser's storage, or in the page's own address where that is refused.
import { createArchive } from './archive.js';

const MARK = '#keep=';
let archive;

export function drivers() {
  try { return archive ??= createArchive(localStorage); }
  catch { return null; }
}

function scoped(key) { return drivers()?.key(key) ?? key; }

/** Everything held in the address, for pages that are not allowed any storage. */
function readAddress() {
  try {
    const { hash } = globalThis.location;
    return hash.startsWith(MARK) ? JSON.parse(decodeURIComponent(hash.slice(MARK.length))) : {};
  } catch {
    return {};
  }
}

export function recall(key) {
  key = scoped(key);
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return readAddress()[key] ?? null;
  }
}

/**
 * Returns where it was kept: 'browser'; 'address', which lasts as long as the tab or a bookmark; or 'page' when the
 * game sits inside another page, whose address nobody sees.
 */
export function remember(key, value) {
  key = scoped(key);
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return 'browser';
  } catch {
    // Refused, as it is on pages that wall their games off.
  }
  try {
    const all = { ...readAddress(), [key]: value };
    globalThis.location.replace(MARK + encodeURIComponent(JSON.stringify(all)));
    return globalThis.self === globalThis.top ? 'address' : 'page';
  } catch {
    return 'page';
  }
}
