import {bladeContact} from '../combat/armor-contact.js';
// World Crusher, on wheels: up on the springs, blade down, and one long line through whatever is on it. It bends
// a little toward whoever he picked, so stepping off it works best at the last moment.
import { scar } from '../city/scars.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { boom, faceTarget, landed } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { crusher } = ULTIMATES;
const OUT = [ACT.ultimate, ACT.super, ACT.transform];

export function startCrusher(f, world) {
  const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), crusher.seek);
  Object.assign(f.super, { time: crusher.time, hits: [], target: t, step: 0, stuck: 0, y: 0, x: f.body.x,
    z: f.body.z });
  f.car.looseGrip = 0;
}

export function windCrusher(f, dt) {
  f.body.vx *= 0.84;
  f.body.vz *= 0.84;
  f.car.jack = crusher.jack * (1 - f.super.wind / ULTIMATES.wind);
  if (f.super.wind > 0.16) faceTarget(f, f.super.target, 5, dt);
}

function plough(f, sin, cos, world) {
  const s = f.super;
  const { body: b } = f;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const before = s.hits.filter((hit) => hit.t === t);
    if (before.length >= crusher.most || before.some(({ at }) => world.time - at < crusher.again)) continue;
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const [ahead, side] = [dx * sin + dz * cos, dx * cos - dz * sin];
    if (ahead < -1.5 || ahead > crusher.reach + 2 || Math.abs(side) > crusher.radius) continue;
    if (Math.abs(t.body.y - b.y) > crusher.high) continue;
    const contact=bladeContact(world,f,t,1.5,crusher.reach+2,crusher.radius,crusher.high);
    if(contact===null)continue;
    s.hits.push({ t, at: world.time });
    const lean = side * 0.08;
    const long = Math.hypot(1, lean);
    const answer = land(world, f, t, crusher.part, crusher.knock, crusher.stop, (sin + cos * lean) / long,
      (cos - sin * lean) / long, contact);
    if (landed(answer)) countHit(f, shareOf(t, crusher.part), crusher.name);
    f.hitstop = 0;
  }
}

export function runCrusher(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  if (!s.hits.length) faceTarget(f, s.target, crusher.turn, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const speed = f.def.topSpeed * crusher.pace;
  const going = Math.hypot(b.x - s.x, b.z - s.z) / dt > speed * crusher.slow;
  s.stuck = b.wall.hit && !going ? s.stuck + dt : 0;
  Object.assign(s, { x: b.x, z: b.z });
  b.vx = sin * speed;
  b.vz = cos * speed;
  plough(f, sin, cos, world);
  s.y -= dt;
  if (s.y <= 0) {
    s.y = crusher.gap;
    s.step += 1;
    for (const side of [-1, 1]) {
      scar(world, b.x + sin * 2.6 + cos * side * 2.6, b.y + 1.6, b.z + cos * 2.6 - sin * side * 2.6, crusher.scar,
        crusher.wall, f);
    }
    world.events.emit('ploughed', { by: f, x: b.x + sin * 3, y: b.y, z: b.z + cos * 3 });
  }
  const early = s.time < crusher.time - 0.3 && OUT.some((action) => wasPressed(cmd, action));
  if (s.time > 0 && !early && s.stuck < crusher.stuck) return;
  if (s.stuck >= crusher.stuck) {
    boom(world, f, b.x + sin * 2.5, b.y + 1.6, b.z + cos * 2.5, crusher.blast, crusher.wall, 'crusher');
  }
  b.vx *= 0.35;
  b.vz *= 0.35;
  f.car.jack = 0;
  endUltimate(f, world);
}
