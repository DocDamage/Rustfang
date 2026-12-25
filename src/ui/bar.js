// A slanted bar with a label. It only touches the page when the picture changes.
import { classSetter, fill, make } from './dom.js';

/** `trail` adds a second, slower bar behind it that shows what was just lost. */
export function createBar(name, label, { trail = false } = {}) {
  const inner = make('i');
  const behind = trail ? [make('u')] : [];
  const track = fill(make('div', `bar-track ${name}`), ...behind, inner);
  const root = fill(make('div', 'bar-row'), make('span', '', label), track);
  let shown = -1;
  return {
    root, track,
    set(share) {
      const next = Math.round(Math.max(0, Math.min(1, share)) * 200) / 200;
      if (next === shown) return;
      shown = next;
      inner.style.transform = `scaleX(${next})`;
      if (trail) behind[0].style.transform = `scaleX(${next})`;
    },
    flag: (flag) => classSetter(track, flag),
  };
}
