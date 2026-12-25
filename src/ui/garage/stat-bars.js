// What a build adds up to: every number, with what it gained in green and what it paid in red.
import { STAT_NAMES } from '../../build/stats.js';
import { classSetter, fill, make, textSetter } from '../dom.js';

const MOST = 0.5; // the change that fills a bar

export function createStatBars() {
  const rows = STAT_NAMES.map((name) => {
    const bar = make('i');
    const value = make('b');
    const node = fill(make('li'), make('span', '', name), fill(make('div', 'stat-bar'), bar), value);
    const [setUp, setDown, setText] = [classSetter(node, 'up'), classSetter(node, 'down'), textSetter(value)];
    return { node, set({ change, text }) {
      const share = Math.max(-1, Math.min(1, change / MOST));
      bar.style.transform = `scaleX(${share.toFixed(3)})`;
      setUp(change > 0.004);
      setDown(change < -0.004);
      setText(text);
    } };
  });
  // Where there is no room for all of them, only the changed ones show, with armor and top speed.
  const root = fill(make('div', 'garage-stats'), make('h3', '', 'AGAINST FACTORY'),
    fill(make('ul'), ...rows.map(({ node }) => node)));
  return { root, show: (stats) => stats.forEach((stat, i) => rows[i].set(stat)) };
}
