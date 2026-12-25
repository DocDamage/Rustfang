// The practice panel: live inputs, the running combo and its damage.
import { COMBAT } from '../config/combat.js';
import { classSetter, fill, make, textSetter } from './dom.js';
import { createInputView } from './input-view.js';

const WORDS = { a: 'AIR', w: 'WALL', C: 'HOLD', F: 'FLIP', D: 'DASH', K: 'KICK' };

/** Spells out a combo string: "aLLH" becomes "AIR L L H". */
const spell = (log) => log.split(' ').map((part) => (
  part === 'RAM' || part === 'DRIFT' ? part : [...part].map((c) => WORDS[c] ?? c).join(' '))).join(' ');

function stat(label) {
  const value = make('b', '', '0');
  return { root: fill(make('div', 'stat'), make('span', '', label), value), set: textSetter(value) };
}

export function createPracticePanel(input) {
  const inputs = createInputView(input);
  const string = make('p', 'combo-string');
  const hits = stat('Hits');
  const damage = stat('Damage');
  const best = stat('Best');
  const bar = make('i');
  const root = fill(make('aside', 'panel practice'),
    make('h2', '', 'PRACTICE'), inputs.canvas, string,
    fill(make('div', 'stats'), hits.root, damage.root, best.root), fill(make('div', 'cap'), bar));
  const setString = textSetter(string);
  const setFull = classSetter(root, 'capped');
  let skip = false;
  let shown = -1;

  return {
    root,
    update(f) {
      skip = !skip;
      if (skip) return;
      inputs.draw();
      const { combo } = f;
      setString(combo.log ? spell(combo.log) : 'No combo yet');
      hits.set(String(combo.hits));
      damage.set(combo.damage.toFixed(0));
      best.set(combo.best.toFixed(0));
      const share = Math.min(1, combo.damage / COMBAT.comboCap);
      if (share !== shown) bar.style.transform = `scaleX(${share})`;
      shown = share;
      setFull(share >= 1);
    },
  };
}
