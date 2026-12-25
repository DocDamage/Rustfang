// Last Gasp: the first time a fighter would die it burns for a few seconds instead. Landing a hit saves it. If time
// runs out it goes up, and takes whoever is close with it.
import { GASP } from '../config/finish.js';
import { strikeSphere } from './hits.js';

export const mayGasp = (f, world) => Boolean(world.bout) && !f.gasp.used;

export function startGasp(f, world) {
  Object.assign(f.gasp, { used: true, on: true, until: world.time + GASP.time, dealt: 0 });
  world.events.emit('gasp', f);
}

function save(f, world) {
  f.gasp.on = false;
  f.armor = GASP.armor;
  f.hurt.safe = Math.max(f.hurt.safe, world.time + GASP.safe);
  world.events.emit('saved', f);
}

/** Every blow and shot that lands comes past here. Fire does not, so it saves nobody. */
export function watchGasp(world) {
  world.events.on('hit', ({ attacker: f, target, damage, shot }) => {
    if (!f.gasp?.on || target === f) return;
    f.gasp.dealt += shot ? damage : GASP.shots;
    if (f.gasp.dealt >= GASP.shots) save(f, world);
  });
}

export function tickGasp(f, world) {
  const { gasp } = f;
  if (!gasp.on) return;
  if (world.bout?.phase === 'ending') {
    save(f, world); // nobody left to die for
    return;
  }
  if (f.tie.kind === 'finish') gasp.until = Math.max(gasp.until, world.time + 0.6);
  if (world.time < gasp.until) return;
  gasp.on = false;
  const { x, y, z } = f.body;
  f.wreck();
  world.events.emit('gaspBlast', { by: f, x, y, z, size: GASP.radius });
  if (world.bout?.phase !== 'ending') strikeSphere(world, f, [], GASP.blast, x, y + 1.5, z, GASP.radius);
}
