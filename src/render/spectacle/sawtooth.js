// Sawtooth: the saw that goes out by itself, the one as big as a house front, and the marks he leaves on people.
import { ULTIMATES } from '../../config/ultimates.js';
import { lerp } from '../../core/maths.js';
import { orbit, plate, ring, rod } from '../../parts/pieces.js';

const { cuts, buzzsaw } = ULTIMATES;
const WIND = ULTIMATES.wind;

/** A saw blade standing on edge, facing sideways. `teeth` hooked points round a disc of radius `r`. */
const blade = (r, teeth, thick) => {
  const bite = (Math.PI * 2 * r) / teeth;
  return [
    rod('steel', [r * 0.93, r * 0.93, thick, 'x', 40], [0, 0, 0]),
    orbit(teeth, 'x', plate('steel', [[-bite * 0.5, r * 0.9], [bite * 0.1, r * 1.12], [bite * 0.42, r * 0.9]],
      [thick, thick * 0.2, 'x'])),
    rod('yellow', [r * 0.42, r * 0.42, thick * 1.5, 'x', 26], [0, 0, 0]),
    rod('dark', [r * 0.16, r * 0.16, thick * 2.4, 'x', 16], [0, 0, 0]),
    ring('dark', [r * 0.66, thick * 0.3, 'x', 36], [0, 0, 0]),
    orbit(6, 'x', rod('dark', [r * 0.07, r * 0.07, thick * 1.7, 'x', 10], [0, r * 0.3, 0])),
    orbit(5, 'x', plate('dark', [[-r * 0.04, r * 0.52], [r * 0.16, r * 0.86], [r * 0.2, r * 0.84], [r * 0.04, r * 0.5]],
      [thick * 1.1, 0, 'x'])),
  ];
};

export const MODELS = {
  saw: { count: 6, pieces: blade(1.05, 22, 0.1) },
  bigSaw: { count: 3, pieces: blade(3.5, 30, 0.34) },
  slash: { count: 40, pieces: [plate('white', [[-4, 0], [0, 0.2], [4, 0], [0, -0.2]], [0.02, 0, 'z'], [0, 0, 0],
    { glow: true })] },
  // A cross hair of four hooks closing on whoever has been chosen.
  target: { count: 8, pieces: [ring('mark', [1.25, 0.09, 'z', 28], [0, 0, 0], { glow: true }),
    orbit(4, 'z', plate('mark', [[-0.16, 1.7], [0, 0.95], [0.16, 1.7]], [0.05, 0, 'z'], [0, 0, 0], { glow: true }))] },
};

export const FLYERS = {
  saw(s, draw, alpha) {
    const yaw = Math.atan2(s.vx, s.vz);
    draw.at('saw', lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha), yaw, 1, s.age * 34, 0.12);
  },
};

export const ACTS = {
  /** Grows out of the wheels during the warning. */
  buzzsaw(f, draw, { x, y, z, yaw }) {
    const { wind, time } = f.super;
    const grown = wind > 0 ? 1 - wind / WIND : Math.min(1, time * 5);
    const spin = wind > 0 ? (1 - wind / WIND) ** 2 * 9 : (buzzsaw.time - time) * 26;
    draw.at('bigSaw', x, y + 0.4 + 2.5 * grown, z, yaw, 0.35 + 0.65 * grown, spin);
  },
  cuts(f, draw, { now, eyeYaw }) {
    const { hits, step, wind, time } = f.super;
    if (!Array.isArray(hits)) return;
    const all = hits.length * cuts.rounds;
    hits.forEach((t, i) => {
      if (!t.canBeHit()) return;
      const { x, y, z } = t.body;
      if (step <= all) {
        const near = wind > 0 ? 1 + (wind / WIND) * 1.6 : 1;
        draw.at('target', x, y + 2, z, eyeYaw, near, 0, now * 3);
      }
      // Every cut hangs in the air until the last one is home.
      const made = Math.min(cuts.rounds, Math.floor((step - 1 - i) / hits.length) + 1);
      for (let n = 0; n < made * 3; n++) {
        const turn = (n * 2.4 + i) % Math.PI;
        const still = step > all ? 1 + Math.max(0, 0.08 - time) * 4 : 1;
        draw.at('slash', x, y + 1.5 + ((n * 0.7) % 1.4), z, eyeYaw, still, 0, turn);
      }
    });
  },
};

