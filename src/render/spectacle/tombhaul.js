// Tombhaul: his shell, tyres with somebody in them, the plough, and the graves he fills.
import { ALL_IDS } from '../../config/fighters.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';
import { BLADE, MOUND, remains, SKULL, STONE, TYRE, WHEEL } from './haulage.js';
import { launchProgress } from '../crowd/launch-animation.js';
import { HUES } from './palette.js';

const { crawl } = ULTIMATES;
const WIND = ULTIMATES.wind;
const STAY = 8; // seconds a grave is left alone
const ROLL = 15;

export const MODELS = {
  skull: { count: 8, pieces: SKULL }, meatTyre: { count: 6, pieces: TYRE }, wheel: { count: 12, pieces: WHEEL },
  plough: { count: 2, pieces: BLADE }, headstone: { count: 6, pieces: STONE }, mound: { count: 6, pieces: MOUND },
  ...Object.fromEntries(ALL_IDS.map((id) => [`rest_${id}`, { count: 2, pieces: remains(HUES[id]) }])),
};

const mid = (s, alpha) => [lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha)];

export const FLYERS = {
  skull(s, draw, alpha) {
    draw.at('skull', ...mid(s, alpha), s.yaw, 1.25, Math.atan2(-s.vy, Math.hypot(s.vx, s.vz)),
      Math.sin(s.age * 14) * 0.2);
  },
  tyre(s, draw, alpha) {
    const grow = smooth(clamp01((launchProgress(s, alpha) - 0.2) / 0.68));
    if (grow > 0.02) draw.at('meatTyre', ...mid(s, alpha), s.yaw, 1.15 * grow, s.age * ROLL,
      Math.sin(s.age * 5) * 0.08);
  },
};

export const ACTS = {
  /** A wheel at each corner that would not fit under him, and the plough on the front. */
  crusher(f, draw, { x, y, z, yaw, now }) {
    const up = f.super.wind > 0 ? smooth(clamp01((1 - f.super.wind / WIND) * 1.3)) : clamp01(f.super.time * 5);
    const roll = f.super.wind > 0 ? 0 : now * 26;
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    for (const [side, ahead] of [[1, 2.1], [-1, 2.1], [1, -2.1], [-1, -2.1]]) {
      const [sx, sz] = [side * 2.05, ahead];
      draw.at('wheel', x + cos * sx + sin * sz, y + 1.75 * up, z + cos * sz - sin * sx, yaw, 1.75 * up, roll);
    }
    const shake = f.super.wind > 0 ? 0 : Math.sin(now * 60) * 0.05;
    draw.at('plough', x + sin * (2.3 + up * 1.5), y + 0.1 + (1 - up) * 2.2 + shake, z + cos * (2.3 + up * 1.5), yaw,
      0.2 + up * 0.85);
  },
  /** The tyres come off his shoulders and go round his fists. */
  crawl(f, draw, { x, y, z, yaw, now }) {
    const up = f.super.wind > 0 ? smooth(clamp01(1 - f.super.wind / WIND)) : 1;
    const k = f.super.wind > 0 ? 0 : 1 - f.super.time / crawl.beat;
    const high = Math.sin(clamp01(k) * Math.PI) * 1.9;
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    for (const side of [1, -1]) {
      const near = side === (f.super.step % 2 ? 1 : -1) ? 1 : 0.55;
      const [sx, sz] = [side * 1.7, 2.3];
      draw.at('wheel', x + cos * sx + sin * sz, y + 1.1 * up + high * near, z + cos * sz - sin * sx, yaw, 1.15 * up,
        now * 9);
    }
  },
  /** The place they are going, before they get there. */
  sixfeet(f, draw, { x, y, z, yaw }) {
    if (f.super.step !== 3) return;
    const k = clamp01(f.super.time * 6);
    draw.at('mound', x + Math.sin(yaw) * 2.1, y - 0.7 + k * 0.5, z + Math.cos(yaw) * 2.1, yaw, 1.3);
  },
};

/** The graves. Each drops its own stone, a moment after the earth has closed. */
export function habit(f, draw, { world }) {
  if (f.alive || f.fate?.way !== 'buried') return;
  const since = world.time - f.fate.at;
  if (since > STAY + 1.5) return;
  const { x, y, z } = f.body;
  f.fate.yaw ??= f.fate.by ? Math.atan2(f.fate.by.body.x - x, f.fate.by.body.z - z) : 0;
  const { yaw } = f.fate;
  const down = Math.max(0, since - STAY) * 1.6;
  const grown = smooth(clamp01((since - 0.12) * 4));
  draw.at('mound', x, y - down - (1 - grown) * 0.8, z, yaw, 1.55 * Math.max(0.3, grown));
  draw.at(`rest_${f.def.id}`, x, y - down - (1 - grown), z, yaw, 1.4 * grown);
  const fall = clamp01((since - 0.45) * 4);
  if (fall <= 0) return;
  const rock = Math.sin(since * 22) * Math.max(0, 1.2 - since) * 0.12;
  draw.at('headstone', x - Math.sin(yaw) * 1.9, y + (1 - fall * fall) * 9 - down, z - Math.cos(yaw) * 1.9, yaw, 1.35,
    -0.08 + rock, 0.05);
}
