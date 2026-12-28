import { loadout } from '../drivers/kit.js';
import { defWith } from '../build/tune.js';
import { raceCourse, raceGrid } from './circuits.js';
import { groundAt } from '../physics/queries.js';
import { wideOpen, wideStreets } from '../ai/wide-route.js';
import { shapeBody } from '../core/fighter.js';
import { FIGHTERS } from '../config/fighters.js';

export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const record = (world, f) => world.bout?.mode?.stats.get(f);
export const allied = (a, b, world) => a !== b && a && b && world.bout?.mode?.rules.teams
  && record(world, a)?.team !== undefined && record(world, a)?.team === record(world, b)?.team;
export const formLock = (world, f) => record(world, f)?.lock;
export function forceForm(f, form) {
  if (f.form === form) return;
  f.form = form;
  f.flip.p = form === 'car' ? 0 : 1;
  f.prev.p = f.flip.p;
  f.car.boosting = false;
  shapeBody(f);
}
const ground = { y: 0, slopeX: 0, slopeZ: 0 };
function points(world, count) {
  const { colliders } = world;
  const center = world.fighters[0].body;
  const wide = colliders.bounds && wideStreets(colliders);
  const out = [];
  const radius = Math.min(wide ? 75 : 50, colliders.limit * 0.55);
  for (let i = 0; i < count; i++) {
    const angle = i * 2 * Math.PI / count;
    let best = null;
    for (let j = 0; j < 36; j++) {
      const a = angle + (j % 9 - 4) * 0.13;
      const r = radius * (1 - Math.floor(j / 9) * 0.17);
      const x = wide ? center.x + Math.sin(a) * r : Math.sin(a) * r;
      const z = wide ? center.z + Math.cos(a) * r : Math.cos(a) * r;
      if (wide && !wideOpen(wide, x, z)) continue;
      const y = groundAt(colliders, x, z, 1000, 0, 0.5, ground).y;
      if (!wide && Math.abs(y) > 2) continue;
      if (out.some(p => distance(p, { x, z }) < 14)) continue;
      best = { x, y, z }; break;
    }
    if (!best) {
      const b = world.fighters[i % world.fighters.length].body;
      best = { x: b.x, y: b.y, z: b.z };
    }
    out.push(best);
  }
  return out;
}
export function spawnRules(world, f) {
  const m = world.bout?.mode, s = record(world, f);
  if (!s) return;
  const { rules: r } = m;
  s.flips = 0;
  f.def = defWith(f.def.id, f.tune, f.loss.wheel);
  const scale = r.objective === 'waves' && f !== world.hero
    ? (r.boss ? 2.1 : 1) + (m.wave - 1) * 0.16
    : r.objective === 'juggernaut' && f === world.hero ? 2.4
    : r.objective === 'convoy' && f === m.convoy ? 2 : 1;
  if (scale !== 1) f.def = { ...f.def, armor: Math.round(f.def.armor * scale) };
  f.armor = f.def.armor;
  f.driver = s.onFoot ? loadout(f.def.id,f.driver?.index??0,Boolean(f.variant)) : null;
  if (s.lock) forceForm(f, s.lock);
  f.giant=r.id==='kaijus'&&f!==world.hero;
  if(f.driver||f.giant)shapeBody(f);
  if (r.form === 'limited') forceForm(f, 'car');
}
export function initMode(world, rules) {
  const fs = world.fighters;
  const fallback = points(world, rules.route ?? 6);
  const p = ['race', 'convoy', 'patrol'].includes(rules.objective) ? raceCourse(world, rules, fallback) : fallback;
  const c = { x: p.reduce((n, v) => n + v.x, 0) / p.length,
    z: p.reduce((n, v) => n + v.z, 0) / p.length, y: p[0].y };
  const m = { rules, elapsed: 0, scores: {}, stats: new Map(), points: p, center: c, wave: 1,
    ring: Math.max(32, ...fs.map(f => distance(c, f.body) + 8)),
    convoy: fs[1], nextFlip: 20, ball: { ...c, vx: 0, vz: 0 },
    cores: [0, 1].map(i => ({ home: p[i * 3 % p.length], carrier: null, dropped: null })),
    caches: p.map((v) => ({ ...v, cooldown: 0 })), zones: [p[0], p[2], p[4]].map(v => ({ ...v, owner: null })),
    result: '', waveWait: 0 };
  world.bout.mode = m;
  fs.forEach((f, i) => {
    const team = ['waves','juggernaut','patrol'].includes(rules.objective) ? (i === 0 ? 0 : 1)
      : rules.objective === 'convoy' ? (i < 2 ? 0 : 1) : rules.id === 'tag' ? i % 3 : rules.teams ? i % 2 : i;
    const onFoot=rules.foot==='all'||(rules.foot&&i===0);
    const lock = onFoot?'robot':rules.foot==='mixed'?(i%2?'robot':'car'):rules.form === 'asymmetric' ? (team ?
      'robot' : 'car')
      : ['car', 'robot'].includes(rules.form) ? rules.form : null;
    m.stats.set(f, { score: 0, team, lock, onFoot, flips: 0, checkpoint: 0, cargo: 0, lapAt: 0, bestLap: Infinity,
      lastLap: 0 });
    f.lives = rules.objective === 'roam' ? 99 : rules.objective === 'waves' && i > 0 ? 1 : rules.lives;
    spawnRules(world, f);
  });
  if (rules.id === 'sandbox') m.peaceful = true;
  if (rules.objective === 'convoy' && m.convoy) m.convoy.lives = 1;
  if (rules.objective === 'race') raceGrid(world, m);
  return m;
}
export function ranking(world) {
  const { mode: m } = world.bout;
  return [...world.fighters].sort((a, b) => {
    const sa = m.stats.get(a), sb = m.stats.get(b);
    return (m.scores[sb.team] ?? 0) - (m.scores[sa.team] ?? 0) || sb.score - sa.score
      || b.lives - a.lives || b.armor - a.armor;
  });
}
export function award(world, f, value, team = false) {
  const m = world.bout?.mode, s = record(world, f);
  if (!s || m.rules.objective === 'roam') return;
  s.score += value;
  if (team) m.scores[s.team] = (m.scores[s.team] ?? 0) + value;
}
