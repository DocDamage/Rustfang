// Something for the roof. It stands on y = 0 and faces +Z.
import { scaled } from '../../parts/pieces.js';

/** `moving` lists { p, r, whirl, sway, shape }, each bolted to the one before if it says `chain`. */
export function junk({ junk: { k = 1, car, bone, bot } }, { shape, moving = [] }) {
  return { pieces: [{ name: 'junk', shape: scaled(k, ...shape.flat(4)), car, bone, bot, delay: 0.2 },
    ...moving.map(({ p, r, whirl, sway, wiggle, chain, shape: turning }, i) =>
      ({ name: `junk-turn${i}`, whirl, sway, wiggle,
      loose: true, on: chain ? `junk-turn${i - 1}` : 'junk', at: { p: p.map((v) => v * k), r },
      shape: scaled(k, ...turning.flat(4)) }))] };
}
