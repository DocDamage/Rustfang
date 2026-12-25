// Guttermaw: what goes in, what comes out, and brushes as wide as the road.
import { Vector3 } from 'three';
import { FIGHTER_IDS } from '../../config/fighters.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';
import { box, orbit, plate, ring, rod, row, twin } from '../../parts/pieces.js';
import { hubcap, TRASH, TRASH_BALL, TRASH_MODELS } from './trash.js';

const { cleaning } = ULTIMATES;
const CAPS = { hellblock: 'flame', sawtooth: 'yellow', pallbearer: 'bone', gallows: 'blue', guttermaw: 'lime',
  greasetrap: 'pink' };

/** A brush two metres across, with the arm it hangs from. */
const DISC = [
  rod('lime', [0.7, 0.86, 0.34, 'y', 24], [0, 0.5, 0]), ring('steel', [0.84, 0.05, 'y', 26], [0, 0.36, 0]),
  rod('dark', [0.26, 0.3, 0.4, 'y', 14], [0, 0.82, 0]), orbit(6, 'y', rod('steel', [0.06, 0.06, 0.12, 'y', 6],
    [0, 0.7, 0.5])),
  orbit(40, 'y', rod('bristle', [0.03, 0.06, 0.86, 'y', 5], [0, 0.14, 0.98], { turn: [-0.75, 0, 0] })),
  orbit(26, 'y', rod('dark', [0.03, 0.05, 0.7, 'y', 5], [0, 0.12, 0.7], { turn: [-0.5, 0, 0] })),
];

const ARM = [
  box('lime', [0.24, 0.24, 1], [0, 0, 0.5], { cut: 0.04 }), ...twin(rod('steel', [0.05, 0.05, 1, 'z', 8],
    [0.17, 0.08, 0.5])),
  ...row(4, [0, 0, 0.24], box('dark', [0.27, 0.27, 0.06], [0, 0, 0.5], { cut: 0 })),
];

/** One metre of a wedge of dirty air: three ribbons round z, wide at the far end. */
const GUST = [0, 1, 2].flatMap((i) => Array.from({ length: 9 }, (_, n) => {
  const k = n / 8;
  const a = (i / 3 + k * 0.8) * Math.PI * 2;
  const r = 0.12 + k * 0.42;
  return plate(i ? 'cream' : 'lime', [[-0.02, 0], [0.02, 0.016 + k * 0.02], [0.16, 0], [0.02, -0.016]], [0.012, 0, 'x'],
    [Math.sin(a) * r, Math.cos(a) * r, k * 0.96], { turn: [0, 0, -a], glow: true });
}));

export const MODELS = {
  ...TRASH_MODELS,
  trashBall: { count: 4, pieces: TRASH_BALL }, sweepDisc: { count: 14, pieces: DISC },
    sweepArm: { count: 4, pieces: ARM },
  gust: { count: 6, pieces: GUST },
  ...Object.fromEntries(FIGHTER_IDS.map((id) => [`cap_${id}`, { count: 2, pieces: hubcap(CAPS[id]) }])),
};

const mid = (s, alpha) => [lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha)];

export const FLYERS = {
  trash(s, draw, alpha) {
    const [x, y, z] = mid(s, alpha);
    draw.at(TRASH[s.look % TRASH.length], x, y, z, s.yaw, 1.15, s.age * 13, s.age * 7);
  },
  trashBall(s, draw, alpha) {
    const [x, y, z] = mid(s, alpha);
    draw.at('trashBall', x, y, z, s.yaw, 0.6 + Math.min(1, s.age * 6) * 1.2, s.age * 9);
  },
};

const mouth = new Vector3();

/** Air going in: a few ribbons that turn, and shrink toward the teeth. */
function draught(f, draw, { yaw, now, view }, reach) {
  if (!view.partAt('maw', mouth)) return;
  for (let i = 0; i < 3; i++) {
    const k = (now * 1.9 + i / 3) % 1;
    const far = reach * (1 - k * 0.75);
    const wide = (0.4 + (1 - k)) * reach * 0.26;
    draw.between('gust', mouth.x, mouth.y, mouth.z, mouth.x + Math.sin(yaw) * far, mouth.y + 0.3 - k * 0.3,
      mouth.z + Math.cos(yaw) * far, wide);
  }
}

export const ACTS = {
  returns: (f, draw, at) => !f.super.hits && draught(f, draw, at, 9),
  vortex: (f, draw, at) => f.super.step === 0 && draught(f, draw, at, 12),
  swallow: (f, draw, at) => f.super.wind <= 0 && f.super.step === 0 && draught(f, draw, at, 17),
  cleaning(f, draw, { x, y, z, yaw, now }) {
    const { wind, time } = f.super;
    const out = wind > 0 ? smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.3)) : clamp01(time * 5);
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    const at = (side, ahead) => [x + cos * side + sin * ahead, z - sin * side + cos * ahead];
    for (const side of [-1, 1]) {
      const [ax, az] = at(side * 0.9, 1.6);
      const [bx, bz] = at(side * (0.9 + (cleaning.half - 1.4) * out), 2.6);
      draw.between('sweepArm', ax, y + 1.2, az, bx, y + 1.2, bz, 1.2);
      for (let i = 0; i < 4; i++) {
        const [cx, cz] = at(side * (0.6 + ((cleaning.half - 1.2) * out * (i + 0.4)) / 3.4), 2.7 + (i % 2) * 0.5);
        draw.at('sweepDisc', cx, y + 0.05 + Math.sin(now * 40 + i) * 0.04, cz, now * 17 * -side + i, 1.1,
          0.12);
      }
    }
  },
};

/** The last anybody sees of them. */
export function extra(world) {
  const caps = [];
  world.events.on('burped', ({ by, id, x, y, z, yaw }) => {
    if (caps.length > 4) caps.shift();
    caps.push({ id, x, y, z, vx: Math.sin(yaw) * 9, vy: 7, vz: Math.cos(yaw) * 9, yaw, floor: by.body.y, age: 0 });
  });
  return (draw, { dt }) => {
    for (let i = caps.length - 1; i >= 0; i--) {
      const c = caps[i];
      c.age += dt;
      if (c.age > 6) {
        caps.splice(i, 1);
        continue;
      }
      c.vy -= 24 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      if (c.y < c.floor + 0.55 && c.vy < 0) {
        c.y = c.floor + 0.55;
        c.vy = Math.abs(c.vy) > 2.5 ? -c.vy * 0.45 : 0;
        c.vx *= 0.8;
        c.vz *= 0.8;
      }
      // Rolls, slows, and settles the way they do.
      const flat = smooth(clamp01((c.age - 2) / 1.6));
      draw.at(`cap_${c.id}`, c.x, c.y - flat * 0.48, c.z, c.yaw + Math.PI / 2, 1.1, -flat * Math.PI / 2,
        c.age * 9 * (1 - flat));
    }
  };
}
