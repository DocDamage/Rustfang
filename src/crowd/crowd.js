// Everybody in the streets: a fixed pool of people who walk, run, get caught, get thrown and get replaced.
import { CROWD } from '../config/crowd.js';
import { lerp } from '../core/maths.js';
import { BLOCKS } from '../city/grid.js';
import { castOf } from './cast.js';
import { catchPeople, throwOut } from './catch.js';
import { comeBack, createPerson } from './people.js';
import { launch, lie, tumble } from './tumble.js';
import { scare, stroll } from './walk.js';

const DOES = { walk: stroll, flee: stroll, fly: tumble, falling: tumble, down: lie };

/** An explosion throws whoever is standing in it, and scares everybody else. */
function blow({ x, y, z, size, by }, people, world) {
  const reach = size * CROWD.blast;
  for (const p of people) {
    if (p.state === 'gone') continue;
    const [dx, dz] = [p.x - x, p.z - z];
    const gap = Math.hypot(dx, p.y + 0.9 - y, dz);
    if (gap > reach) {
      if (gap < reach + CROWD.fear) scare(p, world);
      continue;
    }
    const push = (1 - gap / reach) * 16 + 6;
    const flat = Math.hypot(dx, dz) || 1;
    launch(p, (dx / flat) * push, 6 + push * 0.5, (dz / flat) * push, by, world);
  }
}

/** Reacts to what fighters do, in whichever place the world is showing. Called once per world. */
export function watchPeople(world) {
  world.events.on('blast', (e) => world.crowd && blow(e, world.crowd.people, world));
  world.events.on('wrecked', (f) => f.meat && throwOut(f, world));
}

/** Who is in town: everybody there is room for, from the list of all who live here. */
export const crowdOf = (seed) => castOf(seed, CROWD.count + CROWD.spare);

/** Null where there are no pavements. */
export function createCrowd(world) {
  if (!world.colliders.land) return null;
  const { cast } = world;
  const people = cast.map((who, id) => createPerson(id, who));
  /** Fewer streets hold fewer people. */
  const room = () => {
    const { sinking } = world;
    if (!sinking) return CROWD.count;
    const left = sinking.blocks.filter((b) => b.state === 'up').length;
    return Math.round(lerp(CROWD.fewest, CROWD.count, (left - 1) / (BLOCKS - 1)));
  };
  let most = CROWD.count;
  for (const p of people) if (p.id < CROWD.count) comeBack(p, world, null);

  return {
    people,
    /** How many are in the street right now. */
    get count() { return people.reduce((n, p) => n + (p.state === 'gone' ? 0 : 1), 0); },
    tick(dt) {
      if (world.tick % 60 === 0) most = room();
      for (const p of people) {
        p.px = p.x;
        p.py = p.y;
        p.pz = p.z;
        if (p.state !== 'gone') {
          DOES[p.state](p, dt, world);
          continue;
        }
        p.wait -= dt;
        if (p.wait <= 0 && p.id < most && !comeBack(p, world, world.hero)) p.wait = 1;
      }
      for (const f of world.fighters) if (f.alive) catchPeople(f, people, world);
    },
    /** Takes somebody who is not in the street anyway and throws them out of `f`. */
    drop(f, vx, vy, vz) {
      const p = people.find((one) => one.state === 'gone');
      if (!p) return null;
      const { x, y, z } = f.body;
      Object.assign(p, { x, y: y + 1.6, z, px: x, py: y + 1.6, pz: z, yaw: f.yaw });
      launch(p, vx, vy, vz, f, world);
      return p;
    },
  };
}
