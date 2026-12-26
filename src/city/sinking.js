// The city goes under, one block at a time. Which goes next is drawn anew every match, but what is left always hangs
// together, so nobody is ever cut off.
import { CITY, SINK } from '../config/city.js';
import { addBlock } from '../physics/colliders.js';
import { BLOCKS, blockAt, joined, middleOf, nextTo } from './grid.js';

const HALF = CITY.cell / 2;
const LEDGE = 2; // thickness of the cliff left at the edge of a block

/** The order in which blocks go. The last one never does. */
export function drawOrder(rng) {
  const left = Array.from({ length: BLOCKS }, (_, i) => i);
  const order = [];
  while (left.length > 1) {
    const free = left.filter((i) => joined(left.filter((o) => o !== i)));
    const next = rng.pick(free);
    order.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return [...order, left[0]];
}

/** The nearest point well inside one of these blocks that is staying up. Returns how far it is, or Infinity. */
function nearestOf(blocks, x, z, out) {
  const edge = HALF - SINK.shore;
  let best = Infinity;
  for (const block of blocks) {
    if (block.state !== 'up') continue;
    const px = Math.max(block.x - edge, Math.min(block.x + edge, x));
    const pz = Math.max(block.z - edge, Math.min(block.z + edge, z));
    const gap = Math.hypot(px - x, pz - z);
    if (gap >= best) continue;
    best = gap;
    out.x = px;
    out.z = pz;
  }
  return best;
}

/** Null anywhere but in a city match. */
export function createSinking(world) {
  const { land } = world.colliders;
  if (!land || land.heightAt || !world.bout) return null;
  const order = drawOrder(world.rng);
  const blocks = Array.from({ length: BLOCKS }, (_, i) => ({
    i, ...middleOf(i), name: world.place.plan.blocks[i].name, state: 'up', // up, warned, falling, gone
    at: Infinity, drop: 0, speed: 0,
  }));
  order.slice(0, -1).forEach((i, n) => { blocks[i].at = SINK.first + n * SINK.every; });
  let clock = 0;
  let lost = 0;
  let dying = []; // streetlights that are about to go out
  const at = (x, z) => blocks[blockAt(x, z)] ?? null;

  /** What is left of the street next door is a cliff now. */
  function bareEdges(block) {
    for (const { to, dx, dz } of nextTo(block.i)) {
      if (blocks[to].state === 'falling' || blocks[to].state === 'gone') continue;
      addBlock(world.colliders, { x: block.x + dx * (HALF + LEDGE / 2), z: block.z + dz * (HALF + LEDGE / 2),
        y0: CITY.roots, y1: 0, hx: dx ? LEDGE / 2 : HALF, hz: dz ? LEDGE / 2 : HALF });
    }
  }

  /** The sirens start, and the streetlights go out one after another. */
  function warn(block) {
    block.state = 'warned';
    for (const item of world.props.items) {
      if (item.kind === 'lamp' && item.state === 'home' && blockAt(item.x, item.z) === block.i) {
        item.out = world.time + world.rng.range(SINK.flicker, SINK.warn * 0.85);
        dying.push(item);
      }
    }
    world.events.emit('blockWarned', block);
  }

  function putOut() {
    for (const item of dying) if (world.time >= item.out && item.state === 'home') world.events.emit('lampDies', item);
    dying = dying.filter((item) => world.time < item.out);
  }

  function letGo(block) {
    block.state = 'falling';
    lost += 1;
    bareEdges(block);
    const inside = (x, z) => blockAt(x, z) === block.i;
    const { colliders, perches } = world;
    colliders.curves = colliders.curves.filter((c) => !inside(c.x, c.z));
    world.zones = world.zones.filter((zone) => !inside(zone.x, zone.z));
    const bars = perches.bars.filter((bar) => !inside(bar.x, bar.z));
    const ropes = perches.ropes.filter((rope) => !inside(rope.x, rope.z));
    for (const { swing } of world.fighters) {
      if (swing.kind && !bars.includes(swing.bar) && !ropes.includes(swing.bar)) swing.kind = '';
    }
    world.perches = { ...perches, bars, ropes };
    world.events.emit('perches', world.perches);
    for (const p of world.pickups) if (inside(p.x, p.z)) Object.assign(p, { wait: Infinity, y: CITY.roots });
    for (const thing of [...world.fires, ...world.shots.filter((s) => s.id === 'mine')]) {
      if (inside(thing.x, thing.z)) thing.life = 0;
    }
    world.ruin.abandon(inside);
    world.props.shake(inside);
    world.events.emit('blockFalls', block);
  }

  function lower(block, dt) {
    block.speed = Math.min(SINK.fastest, block.speed + SINK.pull * dt);
    const step = block.speed * dt;
    block.drop += step;
    world.colliders.land.drops[block.i] = block.drop;
    for (const s of world.colliders.list) {
      if (blockAt(s.cx, s.cz) !== block.i) continue;
      s.minY -= step;
      s.maxY -= step;
    }
    if (block.drop < SINK.gone) return;
    block.state = 'gone';
    world.events.emit('blockGone', block);
  }

  return {
    blocks, order,
    get clock() { return clock; },
    /** How many have let go so far. */
    get lost() { return lost; },
    /** The block that is about to go or going, or null. */
    get next() { return blocks.find((b) => b.state === 'warned' || b.state === 'falling') ?? null; },
    /** Seconds until something goes, whether or not anybody has been told yet. */
    get left() { return Math.min(...blocks.map((b) => (b.at > clock ? b.at - clock : Infinity))); },
    at,
    /** Is there ground at a point, and will it still be there in `seconds`? People only know once they are warned. */
    isDry: (x, z) => ['up', 'warned'].includes(at(x, z)?.state),
    isSafe: (x, z) => at(x, z)?.state === 'up',
    /** The nearest place on a block that is staying up, in `out`. Next door comes before across the corner. */
    wayOut(x, z, out) {
      const here = blockAt(x, z);
      const next = nextTo(here).map(({ to }) => blocks[to]);
      const best = nearestOf(next, x, z, out);
      return best < Infinity ? best : nearestOf(blocks.filter((b) => b.i !== here), x, z, out);
    },
    soon(x, z) {
      const block = at(x, z);
      return Boolean(block) && block.at - clock < SINK.wary;
    },
    /** Lets the clock run, for tests and for the impatient. */
    skip(seconds) { clock += seconds; },
    tick(dt) {
      if (world.bout.phase === 'countdown') return;
      const over = world.bout.phase !== 'fight';
      if (!over) clock += dt;
      if (dying.length) putOut();
      for (const block of blocks) {
        if (block.state === 'up' && !over && clock >= block.at - SINK.warn) {
          warn(block);
        } else if (block.state === 'warned' && clock >= block.at) letGo(block);
        else if (block.state === 'falling') lower(block, dt);
      }
    },
  };
}
