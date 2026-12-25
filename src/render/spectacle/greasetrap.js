// Grease Trap: the food, what it is served on, and the hole he leaves.
import { Vector3 } from 'three';
import { FIGHTER_IDS } from '../../config/fighters.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';
import { COOKER, CRATER, DISHES, MENU, servedOn, SHADOW, TARGET, TOASTER } from './food.js';

const { special } = ULTIMATES;
const HUES = { hellblock: 'flame', sawtooth: 'yellow', pallbearer: 'bone', gallows: 'blue', guttermaw: 'lime',
  greasetrap: 'pink' };
const CRATERS = 14;
const STAY = 14; // seconds before the road forgets
const GRILL = 5; // seconds leftovers take

export const MODELS = {
  ...Object.fromEntries(MENU.map((name) => [name, { count: 24, pieces: DISHES[name] }])),
  cooker: { count: 6, pieces: COOKER }, toaster: { count: 2, pieces: TOASTER },
  crater: { count: CRATERS, pieces: CRATER }, foodShadow: { count: 30, pieces: SHADOW },
  foodTarget: { count: 6, pieces: TARGET },
  ...Object.fromEntries(FIGHTER_IDS.map((id) => [`served_${id}`, { count: 2, pieces: servedOn(HUES[id]) }])),
};

const mid = (s, alpha) => [lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha)];

export const FLYERS = {
  cooker(s, draw, alpha) {
    const [x, y, z] = mid(s, alpha);
    const swell = 1 + Math.sin(s.age * (20 + s.age * 22)) * 0.07 * Math.min(1, s.age);
    draw.at('cooker', x, y, z, s.yaw, 1.15 * swell, s.age * 6, Math.sin(s.age * 40) * 0.1);
  },
  dish(s, draw, alpha) {
    const [x, y, z] = mid(s, alpha);
    draw.at(MENU[s.look], x, y, z, s.yaw, 1.5, s.age * 7, s.age * 3);
    const { x: tx, y: ty, z: tz } = s.target;
    draw.at('foodShadow', tx, ty, tz, 0, 1 + Math.min(1, s.age * 1.2) * 4.5);
  },
};

export const ACTS = {
  /** Comes up through the roof. */
  dinner(f, draw, { x, y, z, yaw, now }) {
    const { wind, x: sx, y: sy, z: sz } = f.super;
    const up = wind > 0 ? smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.4)) : 1;
    const kick = wind > 0 ? 0 : Math.max(0, Math.sin(now * 52)) * 0.18;
    draw.at('toaster', x, y + 1.9 + up * 1.35 - kick, z, yaw + Math.PI / 2, 1);
    draw.at('foodTarget', sx, sy, sz, now * 1.4, 18 * up);
  },
  special(f, draw, { now }) {
    const { wind, step, time, x, y, z } = f.super;
    if (step > 2) return;
    const whole = special.hang + special.lock;
    const grown = wind > 0 || step === 0 ? 0.15 : step === 1 ? 0.15 + 0.7 * (1 - time / whole) : 0.95;
    const locked = step === 2 || (step === 1 && time < special.lock);
    draw.at('foodShadow', x, y, z, 0, special.radius * 2 * grown);
    draw.at('foodTarget', x, y, z, now * (locked ? 0 : 1.6),
      special.radius * 2.1 * (locked ? 1 + Math.sin(now * 40) * 0.05
      : 1));
  },
};

const hot = new Vector3();

export function habit(f, draw, { view, now, world }) {
  if (!f.alive && f.fate?.way === 'served') {
    const since = world.time - f.fate.at;
    if (since < 0.08 || since > 7) return;
    const { x, y, z } = f.body;
    const drop = Math.abs(Math.cos(Math.min(1, since * 3) * Math.PI * 1.5)) * Math.max(0, 0.5 - since) * 2;
    draw.at(`served_${f.def.id}`, x, y + 0.1 + drop - Math.max(0, since - 6), z, f.fate.yaw ?? since * 0.7, 1.35);
    return;
  }
  if (!f.alive || !(f.grillUntil > world.time) || !view.partAt('oven', hot)) return;
  // Three of something, on the shelf over the door.
  const left = f.grillUntil - world.time;
  for (let i = 0; i < 3; i++) {
    const hop = Math.max(0, Math.sin(now * 5 + i * 2)) ** 4 * 0.5;
    draw.at('burger', hot.x + Math.cos(f.yaw) * (i - 1) * 0.6 + Math.sin(f.yaw) * 0.7, hot.y + 0.55 + hop,
      hot.z - Math.sin(f.yaw) * (i - 1) * 0.6 + Math.cos(f.yaw) * 0.7, i, 0.42 * Math.min(1, left * 2), hop * 6);
  }
}

export function extra(world) {
  const holes = [];
  const dig = (x, y, z, size) => {
    if (holes.length >= CRATERS) holes.shift();
    holes.push({ x, y, z, size, turn: x * 1.7 + z, at: world.time });
  };
  const isHim = (f) => f?.def?.id === 'greasetrap';
  world.events.on('land', (f) => {
    if (isHim(f) && f.form === 'robot' && f.body.landSpeed > 13) dig(f.body.x, f.body.y, f.body.z, 4.4);
  });
  world.events.on('slam', ({ x, y, z, power }) => {
    if (world.fighters.some((f) => isHim(f) && f.alive && Math.hypot(f.body.x - x, f.body.z - z) < 2)) {
      dig(x, y, z, 6 * (power ?? 1));
    }
  });
  world.events.on('served', ({ x, y, z }) => dig(x, y, z, 14));
  world.events.on('killed', ({ target: t, by }) => {
    if (!isHim(by) || by === t || t.isDummy || t.fate?.way === 'served') return;
    if (Math.hypot(t.body.x - by.body.x, t.body.z - by.body.z) < 16) by.grillUntil = world.time + GRILL;
  });
  return (draw) => {
    while (holes.length && world.time - holes[0].at > STAY + 1) holes.shift();
    for (const h of holes) {
      const age = world.time - h.at;
      const size = h.size * Math.min(1, 0.4 + age * 8);
      draw.at('crater', h.x, h.y + 0.02 - Math.max(0, age - STAY) * 0.4, h.z, h.turn, size);
    }
  };
}
