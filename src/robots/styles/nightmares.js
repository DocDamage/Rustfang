// How the Nightmares carry themselves. Each has a guard, five blows of its own and a habit it cannot stop, written from
// who is at the wheel: a sailor winds up from the harbor floor, a count never hurries, a hound fights from all fours.
import { RIGS } from '../../config/rigs/nightmares.js';
import { nightly } from '../../config/nightmares.js';
import { drill } from '../../vehicles/road/drill.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { NIGHT } from './nightmares/night.js';
import { STAGE } from './nightmares/stage.js';
import { createStyle } from './style.js';

/** Small movements over the guard: [field, which number of it, how far, how fast, how late, 'up' to only ever add]. */
const habit = (list) => (out, time, amount) => {
  for (const [field, i, far, fast, late = 0, up = ''] of list) {
    const beat = Math.sin(time * fast + late);
    out[AT[field] + i] += (up ? Math.abs(beat) : beat) * far * amount;
  }
};

const MANNERS = { ...STAGE, ...NIGHT };

function style(id) {
  const { guard, jab, straight, uppercut, sweep, slam, show, brace, dash, order, idle, beat, gait } = MANNERS[id];
  const GUARD = pose(guard);
  const blows = { jab, straight, uppercut, sweep, fallingSlam: slam };
  const attacks = strikes(GUARD, Object.fromEntries(Object.entries(blows).map(([name, [wind, hit, follow]]) =>
    [name, [wind, hit, { plant: 1, ...follow }]])));
  return createStyle(id, RIGS[id], {
    base: { GUARD, SHOW_OFF: pose(show, GUARD), BRACE: pose(brace, GUARD), DASH: pose(dash, GUARD),
      HARD_LANDING: pose({ hip: [0, -0.7, 0], chest: [0.5, 0, 0], handL: [0.8, -0.9, 0.8], handR: [-0.8, -0.9, 0.8] },
        GUARD) },
    attacks, idle: { ...idle, beat: habit(beat) }, gait,
    ...drill(id, GUARD, attacks, order.map((name) => (name === 'slam' ? 'fallingSlam' : name))),
  });
}

export const STYLES = nightly((row, id) => style(id));
