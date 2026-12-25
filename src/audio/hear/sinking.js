// A block going under, from the first siren to the water closing over it.
import { LOOPS } from '../../config/cues.js';
import { CITY } from '../../config/city.js';
import { AMBIENCE } from '../../config/sound.js';
import { clamp } from '../../core/maths.js';
import { createLoopVoice } from '../loop.js';

const HALF = CITY.cell / 2;
const FAR = 170; // metres from the edge of a block at which its sirens are no more than a murmur
const MURMUR = 0.22;
const SPIN = 0.09; // how much the siren's pitch gives as the horn turns away

export function hearSinking(world, cues, mixer, bank) {
  const out = () => mixer.bus.ambience;
  const siren = createLoopVoice(mixer, bank, out);
  const roar = createLoopVoice(mixer, bank, out);

  const on = {
    blockWarned: () => mixer.duck(),
    blockFalls({ x, z }) {
      cues.at('blockFall', x, 0, z);
      cues.at('collapse', x, 0, z, 1, 0.7);
      mixer.duck();
    },
    lampDies: ({ x, y, z }) => cues.at('lampPop', x, y + 7, z),
    splash: ({ x, y, z, speed }) => cues.at('splash', x, y, z, clamp(speed / 20, 0.3, 1), speed > 12 ? 1 : 1.3),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** 1 on the block, less the further away it is. */
  function nearness({ x, z }) {
    const { body: b } = world.hero;
    const gap = Math.hypot(Math.max(0, Math.abs(b.x - x) - HALF), Math.max(0, Math.abs(b.z - z) - HALF));
    return MURMUR + (1 - MURMUR) * Math.max(0, 1 - gap / FAR) ** 2;
  }

  return (dt, paused) => {
    const block = paused ? null : world.sinking?.next;
    const near = block ? nearness(block) : 0;
    const wails = block?.state === 'warned';
    siren.set(LOOPS.siren, wails ? AMBIENCE.siren * near : 0, 1 + Math.sin(world.time * 1.7) * SPIN * 0.3, dt);
    roar.set(LOOPS.sinking, block && !wails && block.drop < 60 ? AMBIENCE.sinking * near : 0, 1, dt);
  };
}
