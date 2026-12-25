// Machines coming apart and being put back together: torn limbs, loose parts, bare axles, traps and cuts.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { MOUNTS } from '../garage/mounts.js';

const spot = new Vector3();
const EVERY = 0.05;

export function createPartsEffects(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust } = kit;
  const tilt = () => rng.range(-0.22, 0.22);
  let wait = 0;

  /** Where the arm or the wheel was. */
  function stump(view, f, what) {
    if (what === 'arm' && f.flip.p > 0.5) return view.handAt('foreArmL', spot);
    const name = MOUNTS[f.def.id].lostWheels[f.loss.side][0];
    return (what === 'wheel' && view.partAt(name, spot)) || view.spot(1, 1.4, 0.4, spot);
  }

  const on = {
    torn({ target: f, what }) {
      const view = viewOf(f);
      if (!view) return;
      stump(view, f, what);
      const { x, y, z } = spot;
      sparks(26, x, y, z, 0, 0.7, 0, 15, EFFECTS.spark, 0.32);
      chunks(12, x, y, z, EFFECTS.scrap, 11, f.body.y);
      gore.spill(12, x, y, z, 10, f.body.y, { oil: what === 'wheel' });
      gore.spill(5, x, y, z, 7, f.body.y, { oil: true });
      rings.star(x, y, z, 5, 0.2, EFFECTS.star, rng.range(0, 6));
      if (feel.near(x, z) > 0.2) words.say(what === 'arm' ? 'RRRIP!' : 'SPROING!', x, y + 2.6, z, 0.3, tilt());
      view.flash(0.8);
      feel.own(f, SHAKE.slam, 'slam');
      feel.at(x, z, SHAKE.heavy, 'heavy');
    },
    loosened({ target: f }) {
      const { x, y, z } = f.body;
      sparks(12, x, y + 2, z, 0, 0.8, 0, 11, EFFECTS.spark, 0.26);
      chunks(5, x, y + 2, z, EFFECTS.scrap, 9, y);
      if (feel.near(x, z) > 0.4) words.say('CLUNK!', x, y + 4.6, z, 0.22, tilt());
      feel.own(f, SHAKE.stick, 'heavy');
    },
    fitted({ by: f, part }) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.6, z, 0, 1, 0, 6, 0.4, EFFECTS.perfect);
      sparks(20, x, y + 2, z, 0, 0.9, 0, 9, EFFECTS.mend, 0.26);
      viewOf(f)?.flash(0.7);
      if (feel.near(x, z) > 0.4) words.say(part ? 'KA-CHUNK!' : 'GOOD ENOUGH!', x, y + 5, z, 0.22, tilt());
      feel.own(f, SHAKE.stick, 'perfect');
    },
    soaked({ target: f }) {
      const { x, y, z } = f.body;
      rings.star(x, y + 1.6, z, 6, 0.24, EFFECTS.cool, rng.range(0, 6));
      chunks(14, x, y + 1.6, z, EFFECTS.scrap, 12, y);
      if (feel.near(x, z) > 0.3) words.say('SPLANG!', x, y + 4.5, z, 0.26, tilt());
    },
    trapped({ target: f }) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.4, z, 0, 1, 0, 3.4, 0.26, EFFECTS.danger);
      sparks(10, x, y + 1.4, z, 0, 0.5, 0, 9, EFFECTS.hotSpark, 0.24);
      if (feel.near(x, z) > 0.4) words.say('SNAP!', x, y + 4.4, z, 0.24, tilt());
      feel.own(f, SHAKE.heavy, 'heavy');
    },
    pricked({ target: f }) {
      const { x, y, z } = f.body;
      sparks(6, x, y + 2, z, 0, 0.4, 0, 8, EFFECTS.spark, 0.2);
      gore.spill(2, x, y + 2, z, 6, y);
      feel.own(f, SHAKE.light, 'light');
    },
    bleeding(f) {
      gore.spill(6, f.body.x, f.body.y + 2, f.body.z, 7, f.body.y);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** A bare axle grinds along the road, and a stump spits. */
  function grind(f, view) {
    const { vx, vz, grounded, afloat } = f.body;
    const speed = Math.hypot(vx, vz);
    if (f.loss.wheel && f.flip.p < 0.3 && grounded && !afloat && speed > 3) {
      stump(view, f, 'wheel');
      const n = Math.min(5, 1 + Math.floor(speed / 11));
      sparks(n, spot.x, f.body.y + 0.12, spot.z, -vx / speed, 0.45, -vz / speed, 7 + speed * 0.12, EFFECTS.spark, 0.24);
      if (rng.next() < 0.12) dust(1, spot.x, f.body.y, spot.z, 2, 0.7);
    }
    if (f.loss.arm && f.flip.p > 0.5 && rng.next() < 0.14) {
      stump(view, f, 'arm');
      sparks(3, spot.x, spot.y, spot.z, 0, 0.1, 0, 6, EFFECTS.spark, 0.2);
      if (rng.next() < 0.3) gore.spill(1, spot.x, spot.y, spot.z, 2.5, f.body.y, { oil: true });
    }
  }

  return (dt) => {
    wait -= dt;
    if (wait > 0) return;
    wait = EVERY;
    for (const f of world.fighters) {
      const view = f.alive ? viewOf(f) : null;
      if (!view?.group.visible || feel.near(f.body.x, f.body.z) <= 0.05) continue;
      if (f.loss.wheel || f.loss.arm) grind(f, view);
      if (f.bleed.left > 0 && rng.next() < 0.35) gore.spill(1, f.body.x, f.body.y + 2, f.body.z, 4, f.body.y);
    }
  };
}
