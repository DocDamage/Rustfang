import {mountedContact} from '../combat/mounted-contact.js';
// Buzzsaw Highway: the whole motorcycle becomes one blade the size of a house front. Streets, people and walls are all
// the same to it: it goes along the first, through the second and straight up the third.
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { faceTarget } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { buzzsaw } = ULTIMATES;
const OUT = [ACT.ultimate, ACT.super, ACT.transform];

export function startBuzzsaw(f, world) {
  const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), buzzsaw.seek);
  // `x` is when the wall was last marked, `y` how fast it is climbing one.
  Object.assign(f.super, { time: buzzsaw.time, hits: [], target: t, x: 0, y: 0, stuck: 0 });
  f.car.looseGrip = 0;
}

export function windBuzzsaw(f, dt) {
  f.body.vx *= 0.84;
  f.body.vz *= 0.84;
  faceTarget(f, f.super.target, 6, dt);
}

const cutsOf = (s, t) => s.hits.reduce((n, hit) => n + (hit.t === t ? 1 : 0), 0);
const lately = (s, t, now) => s.hits.some((hit) => hit.t === t && now - hit.at < buzzsaw.again);

/** Whoever has been cut least, and is nearest. */
function choose(f, world) {
  const s = f.super;
  let best = null;
  let bestGap = buzzsaw.seek;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || cutsOf(s, t) > 1 || lately(s, t, world.time)) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) + cutsOf(s, t) * 20;
    if (gap >= bestGap) continue;
    best = t;
    bestGap = gap;
  }
  return best;
}

function cut(f, world) {
  const s = f.super;
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || cutsOf(s, t) > 1 || lately(s, t, world.time)) continue;
    if (gapTo(t, b.x + sin * buzzsaw.reach, b.y + 1.6, b.z + cos * buzzsaw.reach) > buzzsaw.radius) continue;
    const contact=mountedContact(world,f,t,b.x + sin * buzzsaw.reach, b.y + 1.6,
      b.z + cos * buzzsaw.reach,buzzsaw.radius);
    if(contact===null)continue;
    s.hits.push({ t, at: world.time });
    const answer = land(world, f, t, buzzsaw.cut, buzzsaw.knock, buzzsaw.stop, sin, cos, contact);
    if (answer === 'hit' || answer === 'broken') countHit(f, shareOf(t, buzzsaw.cut), buzzsaw.name);
    f.hitstop = 0;
  }
}

export function runBuzzsaw(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  if (world.tick % 12 === 0 || !s.target?.canBeHit()) s.target = choose(f, world);
  f.yaw -= cmd.moveX * buzzsaw.steer * dt;
  if (Math.abs(cmd.moveX) < 0.4 && b.grounded) faceTarget(f, s.target, buzzsaw.home, dt);
  const speed = f.def.topSpeed * buzzsaw.pace;
  b.vx = Math.sin(f.yaw) * speed;
  b.vz = Math.cos(f.yaw) * speed;
  // A wall is only a road that goes up. Over the top it drops off the other side.
  const up = b.wall.hit && b.wall.speed > 6;
  if (up) {
    b.vy = speed * buzzsaw.climb;
    b.grounded = false;
  } else if (s.y > 0) b.vy = Math.min(b.vy, buzzsaw.hop);
  s.y = up ? b.vy : 0;
  s.x -= dt;
  if (up && s.x <= 0) {
    s.x = buzzsaw.gap;
    scar(world, b.x - b.wall.nx * 1.5, b.y + 2, b.z - b.wall.nz * 1.5, buzzsaw.scar, buzzsaw.wall, f);
    world.events.emit('sawWall', f);
  }
  cut(f, world);
  const early = s.time < buzzsaw.time - 0.3 && OUT.some((action) => wasPressed(cmd, action));
  if (s.time > 0 && !early) return;
  b.vx *= 0.45;
  b.vz *= 0.45;
  endUltimate(f, world);
}
