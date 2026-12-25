// Keeps score of how good a fighter looks: the meter, its rank, and the chain of moves behind it.
import { STUNT } from '../config/arena.js';
import { PRAISE, RANKS, STYLE } from '../config/style.js';
import { TRAVERSAL } from '../config/traversal.js';

const TRICKS = { cartwheel: 'Cartwheel', handspring: 'Handspring', roll: 'Dodge roll', sideflip: 'Side flip',
  frontflip: 'Front flip', backflip: 'Back flip', corkscrew: 'Corkscrew', barrel: 'Barrel roll',
  carflip: 'Hood flip', carback: 'Trunk flip' };

export const createStyleState = () => ({
  value: 0, rank: 0, quiet: 0, recent: [], chain: 0, best: 0, label: '', turn: 0, sinceLink: 9,
});

function rankFor(value) {
  let rank = 0;
  while (rank + 1 < RANKS.length && value >= RANKS[rank + 1].at) rank += 1;
  return rank;
}

export function praise(f, points, label, world) {
  const s = f.style;
  const seen = s.recent.reduce((n, name) => n + (name === label ? 1 : 0), 0);
  s.recent.push(label);
  if (s.recent.length > STYLE.memory) s.recent.shift();
  s.value = Math.min(STYLE.most, s.value + points / (1 + seen * 1.4));
  s.quiet = 0;
  s.chain = s.sinceLink < STYLE.chainGap ? s.chain + 1 : 1;
  s.best = Math.max(s.best, s.chain);
  s.sinceLink = 0;
  s.label = label;
  s.turn += 1;
  const rank = rankFor(s.value);
  if (rank > s.rank) world.events.emit('rankUp', { by: f, rank });
  s.rank = rank;
}

/** Listens for everything worth praising. Events carry the fighter, or { by }. */
export function watchStyle(world) {
  for (const [name, [points, fixed]] of Object.entries(PRAISE)) {
    world.events.on(name, (data) => {
      const f = data.by ?? data;
      if (!f.style) return;
      const label = fixed || (name === 'gear' ? TRAVERSAL[f.def.id].label : TRICKS[f.trick.name] ?? 'Dodge');
      praise(f, points, label, world);
    });
  }
  world.events.on('hit', (h) => {
    if (h.attacker.style) praise(h.attacker, h.heavy ? 5 : 2.5, h.attacker.combo.name || 'Hit', world);
  });
  world.events.on('stunt', (s) => praise(s.by, Math.min(STUNT.most, s.score / STUNT.praise), s.name, world));
  world.events.on('hurt', (f) => {
    f.style.value = Math.max(0, f.style.value - STYLE.hurt);
    f.style.rank = rankFor(f.style.value);
    f.style.sinceLink = 9;
  });
}

export function tickStyle(f, dt) {
  const s = f.style;
  s.quiet += dt;
  s.sinceLink += dt;
  if (s.quiet < STYLE.hold || s.value <= 0) return;
  s.value = Math.max(0, s.value - STYLE.fall * dt);
  s.rank = rankFor(s.value);
}

export const isBlazing = (f) => f.style.rank >= STYLE.blaze;
