// Gallows: chains, a corner of somebody's building, and everything he has kept.
import { Matrix4, Vector3 } from 'three';
import { FIGHTER_IDS } from '../../config/fighters.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { onChain } from '../../crowd/meat/flail.js';
import { clamp01, smooth } from '../../core/maths.js';
import { box, ring, rod, row, twin } from '../../parts/pieces.js';
import { CRUSH } from '../wrecks/cube.js';
import { scrapCube, TROPHIES } from './trophies.js';

const { impound } = ULTIMATES;
const HANG = 1.1; // seconds a new cube is admired before it goes on the mirror
const link = (z, turned) => ring('steel', [0.13, 0.045, turned ? 'x' : 'y', 10], [0, 0, z]);

/** A window, two floors of brick, and some of the staircase. */
const LUMP = [
  box('brick', [4.4, 4, 2.6], [0, 0, 0], { cut: 0.3 }), box('brick', [3, 5.2, 2.2], [0.5, 0.1, 0.1], { cut: 0.34,
    turn: [0.1, 0.2, 0.24] }),
  box('stone', [4.7, 0.4, 2.8], [0, 1.0, 0], { cut: 0.06 }),
    box('stone', [4.6, 0.36, 2.8], [0, -1.5, 0], { cut: 0.06 }),
  ...twin(box('glass', [0.9, 1.4, 0.1], [1.05, -0.25, 1.32]), box('stone', [1.2, 0.18, 0.3], [1.05, -1.02, 1.4]),
    box('stone', [1.2, 0.18, 0.3], [1.05, 0.52, 1.4]), box('dark', [0.06, 1.4, 0.14], [1.05, -0.25, 1.34])),
  ...row(5, [0.8, 0, 0], rod('iron', [0.05, 0.05, 1.5, 'y', 6], [0, 2.5, -0.4], { turn: [0.3, 0, 0.2] })),
  box('dark', [1.2, 1.9, 0.12], [-0.2, -0.9, -1.33]), rod('iron', [0.12, 0.12, 5, 'x', 8], [0.2, -2.2, 0.5],
    { turn: [0, 0.2, 0.14] }),
];

const names = (prefix, make) => Object.fromEntries(FIGHTER_IDS.map((id) => [`${prefix}_${id}`,
  { count: prefix === 'cube' ? 4 : 3, pieces: make(id) }]));

export const MODELS = {
  // A metre of chain along z, repeated between two places.
  chain: { count: 240, pieces: [0, 1, 2, 3].map((i) => link(0.125 + i * 0.25, i % 2)) },
  lump: { count: 3, pieces: LUMP },
  thread: { count: 8, pieces: [rod('steel', [0.02, 0.02, 1, 'z', 5], [0, 0, 0.5])] },
  ...names('worn', (id) => TROPHIES[id]), ...names('cube', scrapCube),
};

/** Whole links, however far it is, sagging a little in the middle. */
function chain(draw, ax, ay, az, bx, by, bz, sag = 0.6, most = 24) {
  const long = Math.hypot(bx - ax, by - ay, bz - az);
  const count = Math.max(1, Math.min(most, Math.round(long)));
  const at = (k) => [ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * sag, az + (bz - az) * k];
  for (let i = 0; i < count; i++) draw.between('chain', ...at(i / count), ...at((i + 1) / count));
}

const tip = new Vector3();
const end = { x: 0, y: 0, z: 0, yaw: 0 };
const frame = new Matrix4();
const local = new Matrix4();
const place = new Vector3();

export const ACTS = {
  impound(f, draw, { x, y, z, yaw }) {
    const { hits, wind } = f.super;
    const [bx, by, bz] = [x - Math.sin(yaw) * 2.4, y + 1.2, z - Math.cos(yaw) * 2.4];
    if (wind > 0) {
      // They come out one after another and lie about like something that has not decided yet.
      const k = 1 - wind / ULTIMATES.wind;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + k * 1.4;
        const out = 2 + impound.reach * 0.3 * clamp01(k * 1.6 - i * 0.06);
        chain(draw, bx, by, bz, x + Math.sin(a) * out, y + 0.4 + Math.sin(k * 14 + i) * 0.8, z + Math.cos(a) * out,
          -0.8, 9);
      }
    } else for (const t of hits) if (t.canBeHit() || t.state === 'held') {
      chain(draw, bx, by, bz, t.body.x, t.body.y + 1.6, t.body.z, 0.2);
    }
  },
  wrecking(f, draw, { now }) {
    const { x, y, z, wind } = f.super;
    const grown = wind > 0 ? smooth(1 - wind / ULTIMATES.wind) : 1;
    draw.at('lump', x, y, z, f.yaw, 0.35 + grown * 0.65, Math.sin(now * 5) * 0.2, Math.cos(now * 4) * 0.2);
  },
};

const ROBOT = [[0.98, 0.74, 0], [-1.15, 1.05, -0.12], [0.3, 0.42, -0.72], [-0.45, 0.5, -0.74], [0.42, -0.1, 0.62]];
const TRUCK = [[0.62, 1.62, -1.2], [-0.62, 1.62, -1.2], [0, 1.45, -2.2], [0.45, 2.12, 0.5], [0, 1.52, 1.9]];

/** Parts of whoever he has hit properly, and a cube for everybody he has finished with. */
export function habit(f, draw, { view, now, world }) {
  if (!f.alive && f.fate?.way === 'cube') {
    const since = world.time - f.fate.at;
    const { by } = f.fate;
    if (since < CRUSH * 0.6 || since > HANG + 0.35 || !by) return;
    const k = smooth(clamp01((since - HANG) / 0.35));
    const goal = view.meet?.(by)?.partAt('mirror', tip) ?? tip.copy(by.body);
    const [x, y, z] = [f.body.x, f.body.y + 1.7 + Math.abs(Math.sin(since * 9)) * Math.max(0, 0.5 - since), f.body.z];
    draw.at(`cube_${f.def.id}`, x + (goal.x - x) * k, y + (goal.y - y) * k, z + (goal.z - z) * k, since * 2.4 * (1 - k),
      1.7 - k * 1.35);
    return;
  }
  if (f.def.id !== 'gallows' || !f.alive) return;
  const { whirl, cargo } = f.meat;
  if (whirl > 0) cargo.forEach((id, i) => {
    const { x, y, z } = onChain(f, i, cargo.length, end);
    chain(draw, f.body.x, f.body.y + 2.6, f.body.z, x, y, z, 0.1, 8);
  });
  if (!f.worn) return;
  const robot = f.flip.p > 0.5;
  view.frameOf(robot ? 'chest' : '', frame);
  const spots = robot ? ROBOT : TRUCK;
  f.worn.forEach((id, i) => {
    if (i >= spots.length) return;
    local.makeRotationY(i * 1.3).setPosition(place.set(...spots[i])).premultiply(frame);
    draw.put(`worn_${id}`, local);
  });
  if (!f.cubes.length || !view.partAt('mirror', tip)) return;
  f.cubes.forEach((id, i) => {
    const swing = Math.sin(now * 3.1 + i) * 0.12 + f.body.vx * 0.004;
    const drop = 0.55 + i * 0.42;
    const [x, y, z] = [tip.x + swing, tip.y - drop, tip.z + swing * 0.6];
    draw.between('thread', tip.x, tip.y - drop + 0.42, tip.z, x, y + 0.14, z);
    draw.at(`cube_${id}`, x, y, z, now * 0.6 + i, 0.34);
  });
}

/** Keeps the list. A part comes off with the first good blow each of them takes from him. */
export function extra(world) {
  const his = (f) => {
    f.worn ??= [];
    f.cubes ??= [];
    return f;
  };
  world.events.on('hit', ({ attacker: a, target: t, heavy, shot }) => {
    if (!heavy || shot || t.isDummy || a?.def?.id !== 'gallows') return;
    if (his(a).worn.includes(t.def.id) || t.def.id === 'gallows') return;
    a.worn.push(t.def.id);
    world.events.emit('tornOff', { by: a, target: t });
  });
  world.events.on('killed', ({ target: t, by, way, finished }) => {
    if (finished && way === 'cube' && !t.isDummy) his(by).cubes.push(t.def.id);
  });
  return () => {};
}
