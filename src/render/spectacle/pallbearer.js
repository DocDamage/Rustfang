// Pallbearer: coffins, ghosts, a grave with the staff still in it, and the box a finished rival leaves in.
import { ULTIMATES } from '../../config/ultimates.js';
import { SUPERS } from '../../config/supers.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';
import { box, orbit, plate, ring, rod } from '../../parts/pieces.js';
import { launchProgress } from '../crowd/launch-animation.js';
import { COFFIN_BOX, COFFIN_LID, GHOST, GHOST_HEARSE, NAIL } from './coffin.js';

const { grave } = ULTIMATES;
const { reaping } = SUPERS;
const WIND = ULTIMATES.wind;
const FLAT = Math.PI / 2;
const PUDDLES = 10; // of sludge, with something in each
const LINGER = 5;
const STAY = 6.5; // seconds a nailed coffin stands there

const finger = (x, turn) => rod('sludge', [0.05, 0.08, 0.55, 'y', 6], [x, 1.55, 0.06], { turn: [0.5, 0, turn] });
const crescent = [[-6.4, 0.6], [-5.4, 3.2], [-3, 5.2], [0, 6.1], [3, 5.2], [5.4, 3.2], [6.4, 0.6], [4.6, 2.7], [2.4, 4],
  [0, 4.5], [-2.4, 4], [-4.6, 2.7]];

export const MODELS = {
  coffinBox: { count: 8, pieces: COFFIN_BOX },
  coffinLid: { count: 8, pieces: COFFIN_LID },
  nail: { count: 24, pieces: NAIL },
  ghost: { count: 16, pieces: GHOST },
  ghostHearse: { count: 12, pieces: GHOST_HEARSE },
  // One arm, reaching up out of something.
  hand: { count: 110, pieces: [rod('sludge', [0.13, 0.22, 1.3, 'y', 8], [0, 0.5, 0]),
    box('sludge', [0.42, 0.4, 0.2], [0, 1.25, 0], { cut: 0.06 }), finger(-0.15, 0.24), finger(0, 0),
      finger(0.15, -0.24),
    rod('sludge', [0.05, 0.08, 0.36, 'y', 6], [0.3, 1.3, 0.06], { turn: [0.3, 0, -0.9] })] },
  pit: { count: 3, pieces: [rod('shadow', [1, 1, 0.02, 'y', 36], [0, 0, 0], { glow: true }),
    orbit(22, 'y', box('stone', [0.2, 0.08, 0.13], [0, 0.02, 1.03], { cut: 0.01, turn: [0.5, 0.2, 0.1] })),
    orbit(13, 'y', box('stone', [0.13, 0.12, 0.1], [0, 0.03, 1.1], { cut: 0.01, turn: [0.2, 0.8, 0.3] }))] },
  // Hangs by the end of its pole, blade down.
  greatScythe: { count: 2, pieces: [rod('dark', [0.3, 0.36, 17, 'y', 10], [0, -8.5, 0]),
    ring('brass', [0.42, 0.12, 'y', 14], [0, -15.6, 0]), ring('brass', [0.42, 0.12, 'y', 14], [0, -9, 0]),
    plate('steel', [[-0.6, -16.2], [2.4, -15.8], [5.6, -16.6], [8.6, -19], [5, -18.1], [2, -17.7], [-0.6, -17.6]],
      [0.34, 0.16, 'x']),
    plate('ghost', [[1.6, -17.75], [5, -18.2], [8.8, -19.2], [5, -18.5], [1.6, -18]], [0.12, 0, 'x'], [0, 0, 0],
      { glow: true })] },
  reapArc: { count: 6, pieces: [plate('ghost', crescent, [0.05, 0, 'y'], [0, 0, 0], { glow: true })] },
  puddle: { count: PUDDLES, pieces: [rod('shadow', [1, 1, 0.02, 'y', 20], [0, 0, 0], { glow: true })] },
};

const mid = (s, alpha) => [lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha)];

/** Lid on, and somebody inside who would like to be let out. */
function shutBox(s, draw, alpha) {
  const [x, y, z] = mid(s, alpha);
  const [sin, cos] = [Math.sin(s.yaw), Math.cos(s.yaw)];
  const roll = Math.sin(s.age * 9) * 0.1;
  draw.at('coffinBox', x, y, z, s.yaw, 0.62, -FLAT, roll);
  const open = s.kind === 'tomb' ? 1 - smooth(clamp01((launchProgress(s, alpha) - 0.23) / 0.64)) : 0;
  const rattle = 0.5 + Math.max(0, Math.sin(s.age * 26)) * 0.12;
  draw.at('coffinLid', x + sin * 0.05 + cos * 0.64 * open, y + rattle + open * 0.72,
    z + cos * 0.05 - sin * 0.64 * open, s.yaw, 0.62, -FLAT, roll + open * 0.94);
}

export const FLYERS = {
  casket: shutBox,
  tomb: shutBox,
  ghost(s, draw, alpha, now) {
    const [x, y, z] = mid(s, alpha);
    const grown = Math.min(1, s.age * 4) * Math.min(1, s.life * 4);
    const pitch = Math.min(1, s.age * 1.6) * 0.8; // leans into it
    draw.at('ghost', x, y + Math.sin(now * 7 + s.look * 2) * 0.2, z, s.yaw, grown, pitch,
      Math.sin(now * 5 + s.look) * 0.2);
  },
  cortege(s, draw, alpha, now) {
    const [x, y, z] = mid(s, alpha);
    const grown = Math.min(1, s.age * 5) * Math.min(1, s.life * 5);
    draw.at('ghostHearse', x, y + 0.2 + Math.abs(Math.sin(now * 8 + s.look * 2)) * 0.5, z, s.yaw, grown,
      Math.sin(now * 8 + s.look * 2) * 0.07);
  },
};

/** A ring of arms at (x, y, z), all leaning in, `up` of the way out of the ground. */
function hands(draw, x, y, z, count, wide, up, now, size = 1) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + 0.3;
    const out = wide * (0.55 + 0.45 * ((i * 0.618) % 1));
    const reach = up * (0.8 + 0.2 * Math.sin(now * 5 + i * 1.7));
    draw.at('hand', x + Math.sin(a) * out, y - 1.9 * size * (1 - reach), z + Math.cos(a) * out, a + Math.PI,
      size, 0.3 + Math.sin(now * 6 + i) * 0.16, Math.sin(now * 4 + i * 2) * 0.2);
  }
}

export const ACTS = {
  reaping(f, draw, { x, y, z, yaw }) {
    const { step, time } = f.super;
    if (!step) return;
    const k = clamp01((reaping.time - time) / 0.26);
    if (k >= 1) return;
    for (let i = 0; i < 3; i++) {
      draw.at('reapArc', x, y + 1.7 + i * 0.35, z, yaw - 2.6 + smooth(k) * 5.6 - i * 0.35, 0.9 + k * 0.25 - i * 0.12, 0,
        0.12);
    }
  },
  grave(f, draw, { now, yaw }) {
    const { x, y, z, wind, time, hits, step, missed } = f.super;
    const open = wind > 0 ? smooth(1 - wind / WIND) : missed ? clamp01(time * 3) : 1;
    draw.at('pit', x, y + 0.05, z, yaw, grave.radius * open);
    hands(draw, x, y, z, 34, grave.radius * 0.92, open * (wind > 0 ? 0.7 : 1), now, 1.5);
    if (Array.isArray(hits)) for (const t of hits) hands(draw, t.body.x, t.body.y, t.body.z, 9, 1.7, 1, now, 1.9);
    if (!step || missed) return;
    // Comes over his shoulder, and right through the middle of them.
    const k = clamp01((0.3 - time) / 0.3);
    const lifted = clamp01((grave.hold - time) * 4);
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    draw.at('greatScythe', x - sin * 6, y + 6 + 12 * lifted, z - cos * 6, yaw, 0.4 + 0.6 * lifted,
      1.9 - k * k * 2.3);
  },
};

/** `k` runs through the five beats: how far out the box is, whether the lid is on, and how many nails are in it. */
function box5(draw, { x, y, z }, yaw, size, up, shut, nails) {
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  const middle = y + 3 * size * up - 3.2 * size * (1 - up);
  const at = (side, high, ahead) => [x + (cos * side + sin * ahead) * size, middle + high * size,
    z + (cos * ahead - sin * side) * size];
  draw.at('coffinBox', ...at(0, 0, -0.35), yaw, size);
  if (shut <= 0) return;
  const swing = (1 - shut) * 2.2;
  draw.at('coffinLid', ...at(1.5 - Math.cos(swing) * 1.5, 0, 0.5 + Math.sin(swing) * 1.5), yaw + swing, size);
  [[-1.15, 1.6], [1.15, 1.6], [-0.8, -2.5], [0.8, -2.5]].forEach(([side, high], i) => {
    if (nails > i / 2) draw.at('nail', ...at(side, high, 0.62), yaw, size);
  });
}

const sizeFor = (t) => 1 + Math.max(0, (t.def?.mass ?? 1) - 1) * 0.5;

/** The one in the act, and the ones already done. */
export function habit(f, draw, { now, world }) {
  const { tie, fate } = f;
  if (tie.kind === 'finish' && tie.lead && f.def.id === 'pallbearer') {
    const t = tie.with;
    const since = world.time - tie.at;
    const up = smooth(clamp01((since - 0.2) * 4));
    box5(draw, t.body, f.yaw + Math.PI, sizeFor(t), up, clamp01((since - 0.86) * 5), Math.max(0, tie.step - 3));
  } else if (!f.alive && fate?.way === 'boxed') {
    const since = world.time - fate.at;
    if (since > STAY + 2) return;
    const knock = Math.max(0, Math.sin(now * 20)) * Math.max(0, 1 - since * 0.6) * 0.06;
    const { x, y, z } = f.body;
    const by = fate.by ? Math.atan2(fate.by.body.x - x, fate.by.body.z - z) : 0;
    fate.yaw ??= by;
    const down = Math.max(0, since - STAY) * 0.6;
    box5(draw, { x: x + knock, y, z }, fate.yaw, sizeFor(f), 1 - down, 1, 2);
  }
}

/** Every heavy blow of his leaves a puddle, and there is always somebody in it. */
export function extra(world) {
  const puddles = Array.from({ length: PUDDLES }, () => ({ at: -100, x: 0, y: 0, z: 0, wide: 1 }));
  let next = 0;
  world.events.on('hit', ({ attacker: a, target: t, heavy, shot }) => {
    if (!heavy || shot || a?.def?.id !== 'pallbearer' || a.form !== 'robot') return;
    if (t.body.y > 1 && !t.body.grounded) return;
    const { x, y, z } = t.body;
    Object.assign(puddles[next], { at: world.time, x, y, z, wide: 1.1 + (next % 3) * 0.35 });
    next = (next + 1) % PUDDLES;
  });
  return (draw, { now }) => {
    for (const p of puddles) {
      const since = world.time - p.at;
      if (since < 0 || since > LINGER) continue;
      const up = Math.min(1, since * 5) * clamp01((LINGER - since) * 1.5);
      draw.at('puddle', p.x, p.y + 0.06, p.z, 0, p.wide * up);
      hands(draw, p.x, p.y, p.z, 5, p.wide * 0.7, up, now, 0.5);
    }
  };
}
