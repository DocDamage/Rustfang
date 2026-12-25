// People meeting machines: scooped up by a car with room for them, run over by one without, and kicked by a robot.
import { CROWD, MEAT } from '../config/crowd.js';
import { TURBO } from '../config/turbo.js';
import { CAR } from '../core/fighter.js';
import { leave } from './people.js';
import { emptyStore } from './store.js';
import { launch } from './tumble.js';

const TAIL = -1.4; // how far behind its middle a car still catches somebody
const HIGH = 2.2;
const FOOT = 1.5; // reach of a robot's feet

function reward(f) {
  f.turbo.value = Math.min(TURBO.max, f.turbo.value + CROWD.turbo);
}

function runOver(f, p, speed, world) {
  const { vx, vz } = f.body;
  const { rng } = world;
  launch(p, vx * 0.9 + rng.range(-3, 3), 5 + speed * 0.22, vz * 0.9 + rng.range(-3, 3), f, world);
  reward(f);
  world.events.emit('runOver', { by: f, person: p, x: p.x, y: p.y, z: p.z, speed });
}

function scoop(f, p, world) {
  const { meat } = f;
  meat.cargo.push(p.id);
  meat.caughtAt = world.time;
  reward(f);
  world.events.emit('scooped', { by: f, person: p, x: p.x, y: p.y, z: p.z, full: meat.cargo.length });
  leave(p, world);
}

function carMeets(f, people, speed, world) {
  const { body: b } = f;
  const { nose, wide, carry } = MEAT[f.def.id];
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  for (const p of people) {
    if (p.state === 'gone' || p.state === 'fly') continue;
    const [dx, dy, dz] = [p.x - b.x, p.y - b.y, p.z - b.z];
    if (dy < -1.2 || dy > HIGH || Math.abs(dx) > 6 || Math.abs(dz) > 6) continue;
    const ahead = dx * sin + dz * cos;
    if (ahead > nose || ahead < TAIL || Math.abs(dx * cos - dz * sin) > wide) continue;
    if (f.meat.cargo.length < carry && !(f.meat.whirl > 0)) scoop(f, p, world);
    else if (p.state !== 'down') runOver(f, p, speed, world);
  }
}

function robotMeets(f, people, speed, world) {
  const { body: b } = f;
  for (const p of people) {
    if (p.state === 'gone' || p.state === 'fly' || p.state === 'down') continue;
    if (Math.abs(p.y - b.y) < HIGH && Math.hypot(p.x - b.x, p.z - b.z) < FOOT) runOver(f, p, speed * 1.3, world);
  }
}

export function catchPeople(f, people, world) {
  const speed = Math.hypot(f.body.vx, f.body.vz);
  if (f.form === CAR) {
    if (speed > CROWD.scoop && f.state === 'ok') carMeets(f, people, speed, world);
  } else if (speed > CROWD.stomp) robotMeets(f, people, speed, world);
}

/** Everybody on board leaves at once when the car does. */
export function throwOut(f, world) {
  const { cargo } = f.meat;
  for (let i = 0; i < cargo.length; i++) {
    const a = (i / cargo.length) * Math.PI * 2;
    world.crowd?.drop(f, Math.sin(a) * 9, 13, Math.cos(a) * 9);
  }
  emptyStore(f);
}
