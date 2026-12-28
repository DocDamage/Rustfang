import {bladeContact} from '../combat/armor-contact.js';
// Street Cleaning: both brushes come out until they touch the shops on either side, and then he sets off.
import { scar } from '../city/scars.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { faceTarget, landed } from '../supers/common.js';
import { swallowShots } from '../supers/suck.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { cleaning } = ULTIMATES;
const OUT = [ACT.ultimate, ACT.super, ACT.transform];
const FRONT = { reach: 9, wide: 0.1, swallow: 4, pull: 30 };

export function startCleaning(f, world) {
  const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), cleaning.seek);
  Object.assign(f.super, { time: cleaning.time, hits: [], target: t, step: 0, x: 0 });
  f.car.looseGrip = 0;
}

export function windCleaning(f, dt) {
  f.body.vx *= 0.84;
  f.body.vz *= 0.84;
  faceTarget(f, f.super.target, 5, dt);
}

const timesHit = (s, t) => s.hits.reduce((n, hit) => n + (hit.t === t ? 1 : 0), 0);
const lately = (s, t, now) => s.hits.some((hit) => hit.t === t && now - hit.at < cleaning.again);

/** Everyone between one kerb and the other goes ahead of the brushes. */
function sweep(f, world) {
  const s = f.super;
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || timesHit(s, t) > 1 || lately(s, t, world.time)) continue;
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const [ahead, side] = [dx * sin + dz * cos, dx * cos - dz * sin];
    if (ahead < -1 || ahead > cleaning.front || Math.abs(side) > cleaning.half + 0.6) continue;
    if (Math.abs(t.body.y - b.y) > cleaning.high) continue;
    const contact=bladeContact(world,f,t,1,cleaning.front,cleaning.half+.6,cleaning.high);
    if(contact===null)continue;
    s.hits.push({ t, at: world.time });
    const lean = side / cleaning.half / 2; // off to whichever side they were on
    const long = Math.hypot(1, lean);
    const answer = land(world, f, t, cleaning.part, cleaning.knock, cleaning.stop, (sin + cos * lean) / long,
      (cos - sin * lean) / long, contact);
    if (landed(answer)) {
      countHit(f, shareOf(t, cleaning.part), cleaning.name);
      world.events.emit('swept', { by: f, target: t });
    }
    f.hitstop = 0;
  }
}

export function runCleaning(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  f.yaw -= cmd.moveX * cleaning.steer * dt;
  if (Math.abs(cmd.moveX) < 0.4) faceTarget(f, s.target, cleaning.home, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const speed = f.def.topSpeed * cleaning.pace;
  b.vx = sin * speed;
  b.vz = cos * speed;
  sweep(f, world);
  swallowShots(f, FRONT, dt, world);
  s.x -= dt;
  if (s.x <= 0) {
    s.x = cleaning.gap;
    s.step += 1;
    for (const side of [-1, 1]) {
      const out = side * cleaning.half;
      scar(world, b.x + sin * 2 + cos * out, b.y + 1.4, b.z + cos * 2 - sin * out, cleaning.scar, cleaning.wall, f);
    }
  }
  const early = s.time < cleaning.time - 0.3 && OUT.some((action) => wasPressed(cmd, action));
  const stopped = b.wall.hit && b.wall.speed > speed * 0.7;
  if (s.time > 0 && !early && !stopped) return;
  b.vx *= 0.4;
  b.vz *= 0.4;
  endUltimate(f, world);
}
