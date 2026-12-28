// A contestant is a damageable combat actor, separate from the chassis and the civilian pool.
import { createFighter, BOT } from '../core/fighter.js';
import { approach } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { makeArmory } from './weapons.js';

export function createHuman(spec, machine, world) {
  const { x, y, z } = machine.body;
  const def = { ...machine.def, name: spec.name, armor: spec.armor, mass: 0.52 };
  const human = createFighter(def, x, y, z, machine.yaw);
  human.contestantOwner = machine;
  human.form = BOT; // Uses the existing melee target category with human-sized collision.
  Object.assign(human.body, { radius: 0.38, height: 1.85, step: 0.34, snap: 0.22, draft: 0.65, rides: true });
  Object.assign(human, {
    spec, armory: makeArmory(spec.id), tracer: null, exposed: null, visible: false, guardHeld: false,
    evadeUntil: -1, counterUntil: -1, counterFrom: null,
    readUntil: -1, carryUntil: -1, lastContact: null, move: null, stride: 0, step: 0, mode: 'idle',
    boardGrip: null, perch: null, slideUntil: -1, dashUntil: -1, stunned: 0, buffered: null,
    canBeHit: () => human.visible && human.alive && human.state !== 'held',
    guard(hit) {
      if (world.time < human.counterUntil && hit.from && !hit.shot) {
        human.counterFrom = hit.from;
        return 'parried';
      }
      if (world.time < human.evadeUntil) {
        if (spec.id === 'mara') human.readUntil = world.time + 2;
        return 'evaded';
      }
      if (human.guardHeld && !hit.pierce) {
        const from = hit.from?.body;
        if (!from || (from.x - human.body.x) * Math.sin(human.yaw)
          + (from.z - human.body.z) * Math.cos(human.yaw) >= 0) return 'blocked';
      }
      return 'hit';
    },
    suffer(damage, by) {
      if (!human.alive || damage <= 0) return;
      human.armor = Math.max(world.bout ? 0 : 1, human.armor - damage);
      human.hurtAt = world.time;
      world.events.emit('armorLost', { target: human, by, damage });
      if (!human.armor) {
        human.alive = false;
        human.state = 'dead';
        if (machine.alive) machine.wreck(by?.contestantOwner ?? by);
      }
    },
    takeHit(hit) {
      human.suffer(hit.damage, hit.from);
      if (!human.alive || hit.soft) return;
      human.move = null;
      human.perch = null;
      human.state = hit.vy > 3 ? 'air' : 'stagger';
      human.stunned = hit.heavy ? 0.48 : 0.22;
      Object.assign(human.body, { vx: hit.vx * 0.62, vy: Math.max(0, hit.vy * 0.72), vz: hit.vz * 0.62 });
      if (human.body.vy > 0) human.body.grounded = false;
    },
    reel(seconds, hit) {
      if (hit) human.takeHit({ ...hit, damage: hit.damage ?? 0 });
      human.move = null;
      human.stunned = seconds;
      human.state = 'stagger';
    },
    halt() { human.move = null; },
    wreck(by) { human.suffer(human.armor + 1, by); },
    beHeld() { human.move = null; human.state = 'held'; },
    recover() { human.state = 'ok'; human.stunned = 0; },
    letGo() { human.state = 'air'; human.stunned = 0.24; human.body.grounded = false; },
  });
  return human;
}

export function tickHurt(human, world, dt) {
  if (human.state === 'held') return true;
  if (human.stunned <= 0) {
    if (human.state !== 'dead') human.state = 'ok';
    return false;
  }
  human.stunned -= dt;
  human.mode = human.body.grounded ? 'hurt' : 'tumble';
  human.body.vy -= 25 * dt;
  human.body.vx = approach(human.body.vx, 0, 16 * dt);
  human.body.vz = approach(human.body.vz, 0, 16 * dt);
  moveBody(world.colliders, human.body, dt);
  return true;
}
