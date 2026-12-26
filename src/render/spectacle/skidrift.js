// Skidrift: his disc, the current round his wheels, the picture he leaves of himself, and somebody else's balance.
import { Vector3 } from 'three';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';
import { box, lathe, loft, orbit, plate, ring, rod, twin } from '../../parts/pieces.js';

const WIND = ULTIMATES.wind;
const FADE = 0.55; // seconds a picture of him lasts
const at = new Vector3();

/** A magnet as big as a dustbin lid, lying flat. */
const DISC = [
  lathe('scarlet', [[0, 0.09], [0.4, 0.08], [0.86, 0.02], [0.9, -0.03], [0.8, -0.07], [0, -0.07]], 'y', [0, 0, 0],
    { sides: 30 }),
  ring('live', [0.62, 0.035, 'y', 30], [0, 0.07, 0], { glow: true }), ring('dark', [0.36, 0.03, 'y', 24], [0, 0.1, 0]),
  orbit(12, 'y', plate('steel', [[-0.12, 0.86], [0.02, 1.12], [0.14, 0.86]], [0.03, 0.006, 'y'], [0, -0.02, 0])),
  orbit(6, 'y', box('dark', [0.1, 0.04, 0.2], [0, 0.07, 0.48], { cut: 0.01 })),
  rod('steel', [0.14, 0.18, 0.16, 'y', 16], [0, 0.1, 0]),
];

/** Two bolts of current chasing each other round, a metre across. */
const HALO = [ring('live', [1, 0.022, 'y', 40], [0, 0, 0], { glow: true }),
  orbit(3, 'y', plate('live', [[-0.5, 0.86], [-0.1, 1.06], [0.06, 0.96], [0.5, 1.0], [0.1, 0.9], [-0.06, 0.98]],
    [0.03, 0, 'y'], [0, 0, 0], { glow: true }))];

/** Him, more or less, in light: enough of an outline to swing at. */
const GHOST = [
  loft('live', [[-0.3, [[-0.12, 3.5], [0.12, 3.5], [0.14, 3.8], [-0.14, 3.8]]],
    [0.3, [[-0.1, 3.5], [0.1, 3.5], [0.1, 3.7], [-0.1, 3.7]]]], [0, 0, 0], { glow: true }),
  plate('scarletLit', [[0.22, 3.75], [-0.1, 3.98], [-0.5, 4.02], [-0.24, 3.76]], [0.05, 0, 'x'], [0, 0, 0],
    { glow: true }),
  plate('scarletLit', [[-0.36, 3.4], [0.36, 3.4], [0.2, 2.3], [-0.2, 2.3]], [0.3, 0.02, 'z'], [0, 0, 0],
    { glow: true }),
  ...twin(ring('live', [0.4, 0.07, 'x', 24], [0.86, 3.15, 0], { glow: true }),
    box('live', [0.12, 0.8, 0.12], [0.86, 2.5, 0.2], { glow: true, turn: [-0.5, 0, 0] }),
    plate('live', [[2.1, 0.3], [2.0, 1.7], [2.2, 0.4]].map(([y, z]) => [z, y]), [0.03, 0, 'x'], [0.86, 0, 0],
      { glow: true }),
    box('live', [0.16, 1.0, 0.18], [0.3, 1.65, 0.12], { glow: true, turn: [-0.2, 0, 0.05] }),
    box('live', [0.14, 1.1, 0.16], [0.36, 0.6, -0.05], { glow: true, turn: [0.25, 0, 0] })),
];

/** What everybody has inside, and nobody misses until it is somewhere else. */
const GYRO = [ring('brass', [0.3, 0.03, 'x', 26]), ring('brass', [0.3, 0.03, 'z', 26]),
  lathe('steel', [[0, 0.05], [0.2, 0.04], [0.22, 0], [0.2, -0.04], [0, -0.05]], 'y', [0, 0, 0], { sides: 20 }),
  rod('steel', [0.02, 0.02, 0.6, 'y', 8]), ring('scarlet', [0.21, 0.02, 'y', 20]),
  rod('live', [0.05, 0.05, 0.14, 'y', 10], [0, 0, 0], { glow: true })];

const ARROW = [plate('scarletLit', [[-0.5, 0], [0, 1.1], [0.5, 0], [0.18, 0.1], [0.18, -1.2], [-0.18, -1.2],
  [-0.18, 0.1]],
  [0.03, 0, 'y'], [0, 0, 0], { glow: true })];

export const MODELS = {
  magDisc: { count: 6, pieces: DISC }, skidHalo: { count: 10, pieces: HALO }, skidGhost: { count: 6, pieces: GHOST },
  gyro: { count: 2, pieces: GYRO }, skidArrow: { count: 12, pieces: ARROW },
};

export const FLYERS = {
  roundtrip(s, draw, alpha) {
    draw.at('magDisc', lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha) - 0.5, lerp(s.pz, s.z, alpha), s.yaw, 1.15,
      0.16);
  },
};

/** Arrows on the road, one after another, along the line he is about to take. */
function pointing(draw, { x, y, z, yaw, now }, up) {
  for (let i = 0; i < 4; i++) {
    const far = 3 + i * 3 + ((now * 9) % 3);
    draw.at('skidArrow', x + Math.sin(yaw) * far, y + 0.12, z + Math.cos(yaw) * far, yaw, up * (1.1 - i * 0.16));
  }
}

export const ACTS = {
  pinwizard(f, draw, view) {
    const { x, y, z, now } = view;
    if (f.super.wind > 0) pointing(draw, view, 1);
    draw.at('skidHalo', x, y + 0.5, z, now * 14, 2.1);
    draw.at('skidHalo', x, y + 1.0, z, -now * 17, 1.7);
  },
  skidlanes(f, draw, view) {
    const { x, y, z, now } = view;
    const up = f.super.wind > 0 ? smooth(clamp01((1 - f.super.wind / WIND) * 1.5)) : 1;
    if (f.super.wind > 0 || f.super.stuck) pointing(draw, view, up);
    for (let i = 0; i < 3; i++) draw.at('skidHalo', x, y + 0.4 + i * 0.5, z, now * (i % 2 ? -19 : 16),
      (2.6 - i * 0.4) * up);
  },
  skidchain(f, draw, view) {
    const { x, y, z, now } = view;
    if (f.super.wind > 0 || !f.super.stuck) pointing(draw, view, 0.8);
    draw.at('skidHalo', x, y + 1.9, z, now * 21, 1.9);
  },
  thousandone(f, draw, { x, y, z, yaw, now }) {
    const { step } = f.super;
    if (step < 0 || step > 90) return;
    for (let i = 0; i < 2; i++) {
      draw.at('skidHalo', x + Math.sin(yaw) * 1.4, y + 1.6 + i * 0.6, z + Math.cos(yaw) * 1.4, now * 26 + i, 1.5,
        Math.sin(step * 2.1 + i) * 0.7, Math.cos(step * 1.7 + i) * 0.7);
    }
  },
};

/** Whatever he has just taken out of somebody, for as long as he goes on looking at it. */
export function habit(f, draw, { x, y, z, now, view }) {
  if (f.def.id !== 'skidrift' || !f.alive) return;
  if (f.tactic.on === 'death_spiral' && f.tactic.phase === 'go') {
    draw.at('skidHalo', x, y + 0.5, z, now * 24, 3.2);
    draw.at('skidHalo', x, y + 0.8, z, -now * 20, 2.6);
  }
  if (f.attack.move?.id === 'wheel_guard' && f.attack.phase === 'active') {
    draw.at('skidHalo', x + Math.sin(f.yaw), y + 2.2, z + Math.cos(f.yaw), f.yaw, 1.5, Math.PI / 2, 0);
  }
  if (f.tie.kind === 'finish' && f.tie.lead && f.tie.step === 4 && view.partAt('fistR', at)) {
    draw.at('gyro', at.x, at.y + 0.45, at.z, now * 12, 1.15, Math.sin(now * 5) * 0.3, 0.2);
  }
}

/** The pictures. They stand where he was, doing nothing, and people hit them. */
export function extra(world) {
  const left = Array.from({ length: 6 }, () => ({ at: -100, x: 0, y: 0, z: 0, yaw: 0 }));
  let next = 0;
  const leave = ({ x, y, z, yaw }) => {
    Object.assign(left[next], { at: world.time, x, y, z, yaw });
    next = (next + 1) % left.length;
  };
  world.events.on('skidImage', leave);
  world.events.on('skidDash', (f) => leave({ ...f.body, yaw: f.yaw }));
  return (draw) => {
    for (const p of left) {
      const since = world.time - p.at;
      if (since < 0 || since > FADE) continue;
      const k = since / FADE;
      const flicker = k > 0.6 && Math.floor(since * 40) % 2 ? 0 : 1;
      if (flicker) draw.at('skidGhost', p.x, p.y, p.z, p.yaw, 1 - k * 0.12);
    }
  };
}
