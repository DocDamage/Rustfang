// Brave people against machines: who dares, how they get there, and what it costs the machine. Which blows they land
// is up to whoever draws them; this only decides what kind each one is, and when it is felt.
import { BLOWS, BRAWL, HARDY, MOB } from '../config/brawl.js';
import { CROWD, MEAT } from '../config/crowd.js';
import { firstOf, roleIndex, roleOf } from '../config/folk.js';
import { CAR, flatSpeed } from '../core/fighter.js';
import { clamp, lerp, turnToward, yawOf } from '../core/maths.js';
import { luck } from './cast.js';

const STEP = 1.8; // metres a second, sideways or back
const SLACK = 0.7; // metres a machine may shift before they have to go after it again
const HIGH = 1.3;
const CORNERS = { nose: 2.5, wide: 1.5 };
const edge = { gap: 0, x: 0, z: 0 };

export const createBlow = () => ({ n: 0, kind: '', at: 0, landed: false });

/** Each participating trade has at least one volunteer. */
export function isBrave(who) {
  const role = roleIndex(who);
  const { name, count, quiet } = roleOf(who);
  if (quiet) return false;
  const place = (who - firstOf(role) + Math.floor(luck(role, 5) * count)) % count;
  return place < Math.max(1, count * (HARDY.includes(name) ? 0.75 : 0.25));
}

/** How far it is to the outside of a machine, and which way. */
export function edgeOf(f, px, pz, out = edge) {
  const { body: b } = f;
  const [dx, dz] = [b.x - px, b.z - pz];
  if (f.form !== CAR) {
    const far = Math.hypot(dx, dz) || 0.01;
    return Object.assign(out, { gap: far - b.radius, x: dx / far, z: dz / far });
  }
  const { nose, wide } = MEAT[f.def.id] ?? CORNERS;
  const [s, c] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const [ahead, aside] = [-dx * s - dz * c, -dx * c + dz * s];
  const [u, v] = [clamp(ahead, -nose, nose) - ahead, clamp(aside, -wide, wide) - aside];
  const far = Math.hypot(u, v);
  if (far > 0.01) return Object.assign(out, { gap: far, x: (u * s + v * c) / far, z: (u * c - v * s) / far });
  const side = Math.sign(aside) || 1; // it has rolled onto them
  return Object.assign(out, { gap: Math.abs(aside) - wide, x: -side * c, z: side * s });
}

/** Something they could get at: on the ground, and not going anywhere. */
const inReach = (f, p) => f.alive && f.body.grounded && !f.climb.active && !f.swims && flatSpeed(f) < MOB.slow
  && Math.abs(f.body.y - p.y) < HIGH;

function letGo(p, world, [least, most] = MOB.rest) {
  Object.assign(p, { prey: null, squared: -1, dare: world.time + lerp(least, most, luck(p.id, world.tick)) });
}

/** Goes for a machine nearby, if there is one and they are up to it. */
export function dare(p, world) {
  if (p.foe || world.time < p.dare || world.bout?.phase === 'countdown' || !isBrave(p.who)) return false;
  for (let i = 0; i < world.fighters.length; i++) {
    const f = world.fighters[i];
    if (!inReach(f, p) || edgeOf(f, p.x, p.z).gap > MOB.near) continue;
    if (luck(p.id * 89 + i, Math.floor(world.time / MOB.think)) > MOB.chance) continue;
    if (world.crowd.people.reduce((n, q) => n + (q.prey === f ? 1 : 0), 0) >= MOB.most) continue;
    Object.assign(p, { prey: f, squared: -1, since: world.time, work: false });
    p.blow.n = 0;
    world.events.emit('dared', { person: p, target: f, x: p.x, y: p.y, z: p.z });
    return true;
  }
  return false;
}

function nextBlow(p, world) {
  const { blow } = p;
  const n = blow.n + 1;
  const k = luck(p.id * 13 + n, Math.round(p.since * 60));
  const kind = !p.prey.alive || n > MOB.blows ? 'cheer' : n === 1 ? 'basic' : n === MOB.blows ? 'own'
    : k < 0.3 ? 'basic' : k < 0.6 ? 'fancy' : 'own';
  Object.assign(blow, { n, kind, at: world.time, landed: false });
}

/** A shield or a dodge is as good against them as against anybody. */
function land(p, world) {
  const { prey: f, blow } = p;
  blow.landed = true;
  if (!f.alive || edge.gap > BRAWL.gap + SLACK) return;
  const safe = world.time < f.shield.until || world.time < f.evade.safe || !f.canBeHit();
  const damage = safe ? 0 : clamp(f.armor - MOB.spares, 0, BLOWS[blow.kind].damage);
  const reach = Math.max(0.2, edge.gap - 0.15);
  const { hurtAt } = f;
  if (damage > 0) f.suffer(damage, null);
  f.hurtAt = hurtAt; // not enough to keep a machine from mending itself
  world.events.emit('mobbed', { person: p, target: f, kind: blow.kind, damage, safe, x: p.x + edge.x * reach,
    y: p.y + 1.15, z: p.z + edge.z * reach });
}

function keepApart(p, dt, world) {
  for (const q of world.crowd.people) {
    if (q === p || q.prey !== p.prey) continue;
    const [dx, dz] = [p.x - q.x, p.z - q.z];
    const gap = Math.hypot(dx, dz);
    if (gap >= MOB.apart) continue;
    const [x, z] = gap > 0.01 ? [dx / gap, dz / gap] : [edge.z, -edge.x];
    p.x += x * STEP * 0.5 * dt;
    p.z += z * STEP * 0.5 * dt;
  }
}

/** Runs up to their machine and lays into it. Returns how fast they want to go, straight ahead. */
export function assail(p, dt, world) {
  const f = p.prey;
  const there = p.squared >= 0;
  edgeOf(f, p.x, p.z);
  if (f.alive ? !inReach(f, p) || edge.gap > MOB.far : !there) {
    letGo(p, world);
    return 0;
  }
  p.yaw = turnToward(p.yaw, yawOf(edge.x, edge.z), 9 * dt);
  keepApart(p, dt, world);
  const off = edge.gap - BRAWL.gap;
  if (!there && off > 0.15) {
    if (world.time > p.since + MOB.patience) letGo(p, world);
    return clamp(off * 4, 0.9, CROWD.run[1]);
  }
  if (!there) {
    Object.assign(p, { squared: world.time, speed: 0 });
    nextBlow(p, world);
  } else if (f.alive && off > SLACK) {
    Object.assign(p, { squared: -1, since: world.time });
    return 0;
  }
  const by = clamp(off, -STEP * dt, STEP * dt);
  p.x += edge.x * by;
  p.z += edge.z * by;
  const { blow } = p;
  const { every, lands } = BLOWS[blow.kind];
  if (!blow.landed && world.time >= blow.at + lands) land(p, world);
  if (world.time < blow.at + every) return 0;
  if (blow.kind === 'cheer') letGo(p, world);
  else nextBlow(p, world);
  return 0;
}
