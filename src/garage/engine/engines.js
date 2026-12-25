// An engine is one block and whatever turns on it. It stands on y = 0 and faces +Z, about 0.6 wide and 0.85 long.
import { scaled } from '../../parts/pieces.js';

/** `moving` lists { p, whirl, shape }. */
export function engine({ engine: { k = 1, car, bone, bot, hides, delay = 0.08 } }, { block, moving = [] }) {
  return {
    hides,
    pieces: [{ name: 'engine-block', shape: scaled(k, ...block.flat(4)), car, bone, bot, delay },
      ...moving.map(({ p, whirl, shape }, i) => ({ name: `engine-turn${i}`, on: 'engine-block', whirl,
        at: { p: p.map((v) => v * k) }, shape: scaled(k, ...shape.flat(4)) }))],
  };
}
