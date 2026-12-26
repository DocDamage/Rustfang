// Picking things up and picking people up.
import { allied } from '../core/teams.js';
import { GRAB, PROP } from '../config/props.js';
import { BOT, CAR } from '../core/fighter.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { yawOf } from '../core/maths.js';
import { cancelAttack } from './attack.js';
import { castSegment } from '../physics/queries.js';
import { deliver } from './hits.js';
import { clutch } from './clutch.js';
import { heldFoe, isHolding } from './grip.js';
import { putDown, setFree } from './held.js';
import { salvage } from './salvage.js';
import { seekTarget } from './targeting.js';
import { throwAt } from './thrown.js';
import { tickFlip } from '../transform/flip.js';
import { untie } from './tie.js';

const CARRIED = 2.3; // how high the middle of a held car is

/** The nearest opponent in reach, with a clear path between the two bodies. */
export function findFoe(f, world) {
  let best = null;
  let bestGap = GRAB.reach;
  for (const t of world.targets) {
    if (allied(world, t, f)) continue;
    if (t === world.encounter?.boss || t === f || !t.canBeHit()
      || world.time < t.grab.safe) continue;
    const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
    const gap = Math.hypot(dx, dz);
    if (gap >= bestGap || Math.abs(t.body.y - f.body.y) > 3) continue;
    if (gap > 1.5 && (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)) / gap < GRAB.cone) continue;
    const { x, y, z } = f.body;
    if (castSegment(world.colliders, x, y + 1.5, z, t.body.x, t.body.y + 1.5, t.body.z) < 1) continue;
    best = t;
    bestGap = gap;
  }
  return best;
}

/** Too heavy to lift, so it gets a boot instead. */
function kick(f, item, world) {
  const from = { x: item.x, y: item.y + 0.6, z: item.z };
  const target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), PROP.tossRange);
  const [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const { vx, vy, vz } = target ? throwAt(from, target, PROP.kick)
    : { vx: x * PROP.kick, vy: 7, vz: z * PROP.kick };
  f.yaw = yawOf(vx, vz);
  world.props.send(item, 'thrown', vx, vy, vz, f);
  world.events.emit('propKnock', { item, speed: PROP.kick, by: f, kicked: true });
}

const busy = (f) => f.form !== BOT || f.state !== 'ok' || f.climb.active || f.swing.kind || f.super.on || f.tie.kind
  || f.gear.on || f.hold.target || (f.attack.move && f.attack.phase !== 'recovery' && !f.attack.holding);

/** Answers the grab button. When it does something, the light attack that shares its button is swallowed. */
export function pressGrab(f, cmd, world) {
  if (!wasPressed(cmd, ACT.grab)) return;
  if (isHolding(f)) {
    cmd.pressed &= ~ACT.light;
    putDown(f, world);
    return;
  }
  if (busy(f)) return;
  let foe = findFoe(f, world);
  const item = world.props.nearest(f);
  if (foe?.form === BOT && item) {
    const gap = (p) => Math.hypot(p.x - f.body.x, p.z - f.body.z);
    if (gap(item) < gap(foe.body)) foe = null;
  }
  if (!foe && !item) return;
  cmd.pressed &= ~ACT.light;
  cancelAttack(f);
  if (!foe && salvage(f, item, world)) return;
  const { x, z } = foe ? foe.body : item;
  if (Math.hypot(x - f.body.x, z - f.body.z) > 0.5) f.yaw = yawOf(x - f.body.x, z - f.body.z);
  if (foe) {
    if (clutch(f, foe, GRAB.time, world) && foe.form === BOT && !foe.isDummy) f.tie.drag = foe.tie.drag = true;
  } else if (item.spec.size > f.def.lift) kick(f, item, world);
  else {
    world.props.take(item, f);
    Object.assign(f.grab, { item, at: world.time });
    world.events.emit('grab', { by: f, item });
  }
}

/** Keeps a held car in its holder's hands, and gives it back when time is up. */
export function tickGrab(f, world) {
  const t = heldFoe(f);
  if (!t) return;
  if (t.state !== 'held' || (t.alive === false) || world.time >= f.tie.until) {
    untie(f);
    if (t.state === 'held') setFree(f, t, 2.2, world);
    return;
  }
  const { x, y, z } = f.body;
  const { move, phase } = f.attack;
  if (f.tie.drag && (!move || phase === 'startup')) {
    const dx = Math.sin(f.yaw), dz = Math.cos(f.yaw);
    const gap = castSegment(world.colliders, x, y + 1.5, z, x + 2.65 * dx, y + 1.5, z + 2.65 * dz);
    if (gap < 1 && world.time - f.tie.at > 0.16 && dx * f.body.vx + dz * f.body.vz > 1.5) {
      untie(f);
      setFree(f, t, Math.min(1.3, gap * 1.6), world);
      deliver(world, f, t, { kind: 'hurl', heavy: true, damage: 15, stop: 0, knock: [40, 5] }, dx, dz);
      return;
    }
    const reach = Math.min(1.85, Math.max(0.45, gap * 2.65 - t.body.radius));
    Object.assign(t.body, { x: x + dx * reach, y, z: z + dz * reach, vx: 0, vy: 0, vz: 0, grounded: false });
    t.yaw = f.yaw + Math.PI;
    return;
  }
  const out = move && phase !== 'startup' ? 2.4 : -0.6; // out in front during a swing, over the shoulder otherwise
  Object.assign(t.body, { x: x + Math.sin(f.yaw) * out, y: y + CARRIED, z: z + Math.cos(f.yaw) * out, vx: 0, vy: 0,
    vz: 0, grounded: false });
  if (t.form === CAR) t.yaw = f.yaw;
}

/** The other side of it: hammering flip breaks the grip and leaves the holder reeling. */
export function struggle(t, cmd, world) {
  const f = t.tie.with;
  if (t.tie.kind !== 'grab' || t.tie.lead || !wasPressed(cmd, ACT.transform)) return;
  const { tie } = t;
  tie.presses += 1;
  tie.shook = world.time;
  f.tie.presses = tie.presses;
  world.events.emit('struggle', { target: t, by: f, left: GRAB.mash - tie.presses });
  if (tie.presses < GRAB.mash) return;
  untie(f);
  setFree(f, t, 2.2, world);
  t.recover();
  tickFlip(t, cmd, 0, world); // the press that breaks the grip is a flip like any other
  const [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  Object.assign(t.body, { vx: x * GRAB.burst, vy: 9, vz: z * GRAB.burst });
  f.reel(GRAB.daze);
  f.body.vx = -x * GRAB.burst * 0.6;
  f.body.vz = -z * GRAB.burst * 0.6;
  world.events.emit('burstFree', { by: t, from: f });
}
