// Championships keep independent records, and award actual garage parts.
import { PART_IDS } from '../config/parts.js';
import { recall, remember } from '../core/storage.js';
import { modeById } from './catalog.js';

const KEY = 'rustfang.championships.v1';
export const CHAMPIONSHIPS = [
  { id: 'motor', name: 'Motor Mayhem Championship',
    events: ['derby', 'death-race', 'drift', 'rally', 'motorball', 'stunts'] },
  { id: 'steel', name: 'Machine Warfare Championship', events: ['cage', 'rumble', 'horde', 'core', 'ring', 'titan'] },
  { id: 'rustfang', name: 'Rustfang Championship',
    events: ['roulette', 'king', 'attrition', 'juggernaut', 'boss-rush'] },
  { id: 'city', name: 'City Championship', events: ['patrol', 'conquest', 'salvage', 'city-championship'] },
];
const pointsFor = (place) => [0, 10, 6, 4, 3, 2, 1][place] ?? 0;
export function createCareer(locker, store = { recall, remember }) {
  const raw = store.recall(KEY) ?? {};
  const records = Object.fromEntries(CHAMPIONSHIPS.map(c => {
    const old = raw[c.id] ?? {};
    const results = Array.isArray(old.results) ? old.results.slice(0, c.events.length)
      .filter(n => Number.isInteger(n) && n >= 1 && n <= 6) : [];
    return [c.id, { results, best: Number.isFinite(old.best) ? Math.max(0, old.best) : 0,
      titles: Number.isInteger(old.titles) ? Math.max(0, old.titles) : 0,
      rivals: Object.fromEntries(Object.entries(old.rivals ?? {}).filter(([id,n]) => typeof id === 'string'
        && Number.isFinite(n) && n>=0)) }];
  }));
  const keep = () => store.remember(KEY, records);
  const career = {
    active: null, records,
    get current() {
      const c = CHAMPIONSHIPS.find(c => c.id === career.active);
      return c ? c.events[records[c.id].results.length] : null;
    },
    points(id) { return records[id].results.reduce((n, place) => n + pointsFor(place), 0); },
    start(id) {
      if (!records[id]) return null;
      career.active = id;
      if (!career.current) { records[id].results = []; records[id].rivals = {}; }
      keep();
      return career.current;
    },
    record(place, opponents = []) {
      const id = career.active;
      if (!id || !career.current) return null;
      const c = CHAMPIONSHIPS.find(c => c.id === id), rec = records[id];
      rec.results.push(place);
      for (const {id,rank} of opponents) rec.rivals[id] = (rec.rivals[id] ?? 0) + pointsFor(rank);
      const points = career.points(id);
      let reward = null;
      if (!career.current) {
        rec.best = Math.max(rec.best, points);
        if (points >= 7 * c.events.length) {
          rec.titles++;
          reward = PART_IDS.find(part => !locker.has(part)) ?? null;
          if (reward) locker.earn(reward);
        }
      }
      keep();
      return { place, points, standings: [{id:'You',points}, ...Object.entries(rec.rivals).map(([id,points])=>({id,
        points}))].sort((a,b)=>b.points-a.points), next: career.current ? modeById(career.current).name : null,
        reward };
    },
  };
  return career;
}
