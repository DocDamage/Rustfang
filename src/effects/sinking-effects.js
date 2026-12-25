// A block going under: cracks and dust while the sirens run, spray all along the edge as it drops, and whoever
// goes into the water after it.
import { CITY } from '../config/city.js';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { blockAt } from '../physics/land.js';

const HALF = CITY.cell / 2;
const EVERY = 0.045;
const FOAM = 0xaeb9c4;
const SPRAY = 0x59606e;
const SEEN = 150; // metres from the camera at which a block is worth the trouble
const SPLASHES = 26; // metres of drop during which the edge throws up water
const FLARE = 0.05; // seconds between licks of the refinery's flare

export function createSinkingEffects(world, kit, { rings, words, feel }, skids) {
  const { rng, sparks, chunks, dust, jet, cloud, flame } = kit;
  const { focus } = feel; // where the camera is looking
  let wait = 0;
  let lick = 0;
  let cracked = 0;

  /** Somewhere along the four sides of a block. */
  function edge({ x, z }, inset = 0) {
    const along = rng.range(-HALF, HALF);
    const far = (HALF - inset) * (rng.next() < 0.5 ? 1 : -1);
    return rng.next() < 0.5 ? [x + along, z + far] : [x + far, z + along];
  }

  const close = ({ x, z }) => feel.near(Math.max(x - HALF, Math.min(x + HALF, focus.x)),
    Math.max(z - HALF, Math.min(z + HALF, focus.z)));

  function warned(block) {
    const near = close(block);
    if (near <= 0) return;
    const [x, z] = edge(block, rng.range(0, 9));
    dust(2, x, 0, z, 2, 1.6);
    if (rng.next() < 0.35) chunks(3, x, 0.2, z, EFFECTS.rubble, 7, 0);
    if (rng.next() < 0.2) jet(x, 0.2, z, 0, 9, 0, 1.6, FOAM, 0.8, 9); // a burst main
    cracked -= EVERY;
    if (cracked > 0) return;
    cracked = rng.range(0.9, 1.7);
    feel.at(focus.x, focus.z, SHAKE.heavy * near, 'heavy');
  }

  function falling(block) {
    if (block.drop > SPLASHES + 14 || close(block) <= 0) return;
    const wet = block.drop > -CITY.water * 0.5;
    for (let i = 0; i < 4; i++) {
      const [x, z] = edge(block);
      if (wet) {
        jet(x, CITY.water, z, rng.range(-3, 3), rng.range(12, 21), rng.range(-3, 3), rng.range(1.6, 3),
          i ? FOAM : SPRAY, 0.9, 24);
      } else {
        cloud(x, -block.drop, z, 4.5, 1.4);
        chunks(3, x, 0, z, EFFECTS.rubble, 10, CITY.water);
      }
    }
    const over = [block.x + rng.range(-HALF, HALF), block.z + rng.range(-HALF, HALF)];
    if (block.drop > -CITY.water) cloud(over[0], CITY.water + 1, over[1], 6, 1.8, 0, 0, FOAM);
    feel.at(focus.x, focus.z, SHAKE.light * close(block) * 0.4, 'hold');
  }

  const on = {
    blockFalls(block) {
      skids.wipe((x, z) => blockAt(x, z) === block.i);
      const near = close(block);
      for (let i = 0; i < 26; i++) {
        const [x, z] = edge(block);
        cloud(x, 1, z, 6, 1.9);
        if (i % 2) chunks(8, x, 1, z, EFFECTS.rubble, 14, 0);
      }
      const [x, z] = edge(block);
      if (near > 0.2) words.say('KRAKOOM!', x, 10, z, 0.44, rng.range(-0.1, 0.1));
      feel.at(focus.x, focus.z, near, 'tower');
    },
    lampDies({ x, y, z }) {
      sparks(16, x, y + 7.2, z, 0, -0.4, 0, 11, EFFECTS.spark, 0.26);
      jet(x, y + 7.3, z, 0, 2, 0, 0.8, EFFECTS.smoke, 0.7);
    },
    splash({ x, y, z, speed }) {
      const big = Math.max(0.2, Math.min(1, speed / 24));
      for (let i = 0; i < 3; i++) rings.ring(x, y + 0.3, z, 0, 1, 0, 7 + i * 5, 0.5 + i * 0.25, FOAM);
      for (let i = 0; i < 34 * big; i++) {
        const a = rng.range(0, Math.PI * 2);
        const out = rng.range(1, 7);
        jet(x + Math.sin(a), y + 0.4, z + Math.cos(a), Math.sin(a) * out, rng.range(13, 27) * (0.35 + big * 0.65),
          Math.cos(a) * out,
          rng.range(1.2, 2.8), i % 3 ? FOAM : SPRAY, 1.2, 30);
      }
      if (big < 0.6) return;
      if (feel.near(x, z) > 0.15) words.say('SPLOOSH!', x, y + 6.5, z, 0.4, rng.range(-0.15, 0.15));
      feel.at(x, z, SHAKE.heavy, 'heavy');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** The refinery burns off what it cannot sell. */
  function burnOff(dt) {
    lick -= dt;
    if (lick > 0) return;
    lick = FLARE;
    for (const { x, z, top } of world.place.flares ?? []) {
      const block = world.sinking?.at(x, z);
      if (block && block.state !== 'up' && block.state !== 'warned') continue;
      if (Math.hypot(x - focus.x, z - focus.z) > SEEN) continue;
      flame(x + rng.range(-0.3, 0.3), top + rng.range(0, 1.2), z, rng.range(2.2, 3.6), 0.6, rng.range(1, 5), 2);
      if (rng.next() < 0.3) cloud(x + 1.5, top + 4.5, z + 0.6, 3, 1.6, 5, 2, EFFECTS.smoke);
    }
  }

  return (dt) => {
    burnOff(dt);
    const block = world.sinking?.next;
    wait -= dt;
    if (!block || wait > 0) return;
    wait = EVERY;
    if (block.state === 'warned') warned(block);
    else falling(block);
  };
}
