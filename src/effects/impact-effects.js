// Impact frames: on the very biggest hits the world stops for a moment and the page goes black, white or red.
import { Vector3 } from 'three';
import { IMPACT } from '../config/comic.js';

const { white, black, red } = IMPACT;
const spot = new Vector3();

export function createImpactEffects(world, page, feel, options) {
  const card = page.uniforms.uImpact.value;
  let left = 0;
  let quiet = 0;
  let where = null;

  function strike(kind, x, y, z) {
    if (options.reducedMotion || !options.flashes || world.calm || quiet > 0 || feel.near(x, z) < IMPACT.near) return;
    left = IMPACT.time;
    quiet = IMPACT.apart;
    where = [x, y, z];
    card.y = kind;
    world.events.emit('impactFrame', kind);
  }
  const at = (kind, f, up = 2.4) => strike(kind, f.body.x, f.body.y + up, f.body.z);
  const mine = (...fs) => fs.includes(world.hero);

  const on = {
    finishBlow({ target, last }) { if (last) at(red, target); },
    ultEnd({ by }) { at(black, by); },
    clashEnd({ x, y, z, by }) { if (by) strike(white, x, y, z); },
    wrecked(f) { at(mine(f) ? red : black, f); },
    gasp(f) { at(black, f); },
    towerBreaks({ middle }) { strike(white, middle.x, 12, middle.z); },
    hit({ attacker, target, damage, heavy, shot, x, y, z }) {
      if (!heavy || shot || target.isDummy || !mine(attacker, target)) return;
      if (damage >= target.def.armor * IMPACT.share) strike(white, x, y, z);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  return {
    /** True while the world has to hold still. */
    get on() { return left > 0; },
    /** `dt` is real time. */
    update(dt, camera) {
      quiet = Math.max(0, quiet - dt);
      card.x = left > 0 ? 1 : 0;
      if (left <= 0) return;
      left -= dt;
      spot.set(...where).project(camera);
      card.z = spot.x * 0.5 + 0.5;
      card.w = spot.y * 0.5 + 0.5;
    },
  };
}
