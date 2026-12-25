// The street in the background: night air, far traffic, and rain that turns to drumming once there is a roof overhead.
import { LOOPS } from '../config/cues.js';
import { AMBIENCE } from '../config/sound.js';
import { createLoopVoice } from './loop.js';

export function createAmbience(world, mixer, bank) {
  const out = () => mixer.bus.ambience;
  const street = createLoopVoice(mixer, bank, out);
  const traffic = createLoopVoice(mixer, bank, out);
  const rain = createLoopVoice(mixer, bank, out);
  const roof = createLoopVoice(mixer, bank, () => mixer.bus.menu); // not dulled by the walls: it is inside them

  return (dt, indoors, paused) => {
    const city = world.place.kind === 'city' ? 1 : AMBIENCE.arena;
    street.set(LOOPS.street, AMBIENCE.street * city, 1, dt);
    traffic.set(LOOPS.traffic, AMBIENCE.traffic * city, 1, dt);
    rain.set(LOOPS.rain, AMBIENCE.rain, 1, dt);
    roof.set(LOOPS.roof, indoors && !paused ? AMBIENCE.roof * 0.3 : 0, 1, dt);
  };
}
