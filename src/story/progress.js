import { FIGHTERS, FIGHTER_IDS, GUESTS } from '../config/fighters.js';
import { tidyParts } from '../build/builds.js';
import { recall, remember } from '../core/storage.js';

const KEY = 'rustfang.tickets.v1';
const secrets = ['iron-tithe', 'prismwrit'];
export const ordinary = FIGHTER_IDS.filter((id) => !FIGHTERS[id].secret);
const valid = (id, p) => ordinary.includes(id) || p.secrets.includes(id) || p.records[id]?.altOwned === true;
export const selection = (p) => FIGHTER_IDS.filter((id) => valid(id, p))
  .concat(GUESTS, p.storyCleared ? ['till'] : []);

export function eligible(id, profile) {
  if (profile.secrets.includes(id)) return true;
  const endings = ordinary.filter((name) => profile.records[name]?.ending).length;
  if (id === 'iron-tithe') return endings >= 1 && profile.wonAt.length >= 3;
  return id === 'prismwrit' && profile.secrets.includes('iron-tithe') && endings >= 2;
}

export const habits = (source) => Object.fromEntries(['car', 'robot', 'shots', 'swings'].map((key) =>
  [key, Number.isFinite(source?.[key]) ? Math.max(0, source[key]) : 0]));

const keyOf = (run) => run.boss ? 'side-' + run.boss : run.id;

// Every fighter's main journey and the two side encounters have independent checkpoints.
export function tickets(profile) {
  const raw = recall(KEY);
  const runs = {};
  for (const [key, run] of Object.entries(raw ?? {})) {
    if (!run || !valid(run.id, profile) || keyOf(run) !== key) continue;
    if (run.boss && (!secrets.includes(run.boss) || !eligible(run.boss, profile) || run.id === run.boss)) continue;
    if (!Number.isInteger(run.match) || run.match < 0 || run.match > 5) continue;
    if (!Number.isInteger(run.phase) || run.phase < 0 || run.phase > (run.boss ? 2 : 3)) continue;
    runs[key] = { id: run.id, match: run.boss ? 5 : run.match,
      boss: run.boss || '', phase: run.phase, parts: tidyParts(run.parts),
      memory: habits(run.memory), attempts: run.attempts >>> 0 };
  }
  return {
    runs,
    store(run) {
      runs[keyOf(run)] = run;
      remember(KEY, runs);
    },
    clear(run) {
      delete runs[keyOf(run)];
      remember(KEY, runs);
    },
  };
}

export function itinerary(id) {
  const index = FIGHTER_IDS.indexOf(id);
  const pool = ordinary.filter((n) => n !== id);
  return [1, 5, 9, 14, 18].map((offset) => pool[(index + offset) % pool.length]);
}
