// Bits flying off street furniture, and the fountain a broken hydrant leaves behind.
import { WATER } from '../config/clutter.js';
import { EFFECTS, SHAKE } from '../config/effects.js';

const WOOD = [0x9a7d57, 0x6f583f, 0xb79a6c];
const LEAVES = [0x5d6b45, 0x7c8a58, 0x8d877c];
const PAPER = [0xd9cfae, 0xefe6cc, 0x6d5580];
const STUFFING = [0x6d7a5c, 0xd9cfae, 0x6d5580];
const BITS = { crates: WOOD, bench: WOOD, planter: LEAVES, bin: PAPER, papers: PAPER, mailbox: PAPER, desk: WOOD,
  table: WOOD, stool: WOOD, wardrobe: WOOD, till: WOOD, stack: WOOD, plant: LEAVES, cabinet: PAPER, copier: PAPER,
  board: PAPER, shelf: PAPER, rack: STUFFING, sofa: STUFFING, bed: STUFFING, chair: STUFFING };

export function createClutterEffects(world, kit, { rings, words, feel }) {
  const { sparks, chunks, dust, jet, rng } = kit;
  let quiet = 0;

  function onKnock(item, speed) {
    const { x, y, z, kind } = item;
    const hard = Math.min(1, speed / 40);
    chunks(BITS[kind] ? 9 : 4, x, y + 0.8, z, BITS[kind] ?? EFFECTS.scrap, 8 + hard * 6, y);
    if (!BITS[kind]) sparks(8, x, y + 0.9, z, 0, 0.6, 0, 12, EFFECTS.spark, 0.26);
    dust(3, x, y, z, 5, 0.9);
    if (kind === 'hydrant') rings.ring(x, y + 0.2, z, 0, 1, 0, 5, 0.4, WATER);
    const { hero } = world;
    if (Math.hypot(x - hero.body.x, z - hero.body.z) > 6) return;
    feel.own(hero, SHAKE.light + SHAKE.stick * hard, 'stick');
    const now = performance.now();
    if (kind === 'lamp' && now > quiet) {
      quiet = now + 1500;
      words.say('CLANG!', x, y + 4, z, 0.16, rng.range(-0.2, 0.2));
    }
  }

  /** Water shoots up from where the hydrant stood, not from the hydrant bouncing down the road. */
  function onSpray({ home, spray }) {
    const power = Math.min(1, spray / 2);
    jet(home.x + rng.range(-0.15, 0.15), home.y + 0.3, home.z + rng.range(-0.15, 0.15), rng.range(-1.6, 1.6),
      19 * power, rng.range(-1.6, 1.6), 0.9, WATER, 1.1, 34);
    if (rng.next() < 0.3) {
      const a = rng.range(0, 7);
      dust(1, home.x + Math.sin(a) * 1.8, home.y, home.z + Math.cos(a) * 1.8, 2, 0.7, WATER);
    }
  }

  world.events.on('propKnock', ({ item, speed }) => onKnock(item, speed));
  return {
    watch: (furniture) => { furniture.onKnock = onKnock; },
    /** Keeps broken hydrants spouting. */
    spray() {
      for (const item of world.props.awake) if (item.spray > 0) onSpray(item);
    },
  };
}
