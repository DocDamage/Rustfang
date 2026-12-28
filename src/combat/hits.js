import {scriptedContact} from './armor-contact.js';
// Finding what a blow touches and delivering it.
import { transmit } from './weight.js';
import { allied } from '../core/teams.js';
import { PARRY, SHIELD } from '../config/evade.js';
import { FLIP } from '../config/flip.js';
import { PLAIN } from '../build/tune.js';
import { CHASE } from '../config/travel.js';
import { cut } from './bleed.js';
import { noteThrow } from './chase.js';
import { blowsMeet, startClash } from './clash.js';
import { scoreHit } from './damage.js';

/** Distance from a point to a target's upright body. */
export function gapTo(target, x, y, z) {
  const b = target.body;
  const cy = Math.max(b.y, Math.min(b.y + b.height, y));
  return Math.max(0, Math.hypot(b.x - x, cy - y, b.z - z) - b.radius);
}

/** Timing a flip against a shot lets half of it slip through the gaps. */
function flipped(target, spec, world) {
  if (!target.marks || world.time - target.marks.flip > FLIP.slipShots) return 1;
  if (!spec.light) world.events.emit('slipShot', target);
  return 0.5;
}

/** What the parts of both sides add to a blow by hand, or by bumper. */
function partsBite(f, t, hit, world) {
  const { bleed, hold } = f.tune ?? PLAIN;
  if (hit.heavy && bleed) cut(t, bleed, f, world);
  if (hit.heavy && hold && t.state !== 'dead') {
    if (t.isDummy) t.stop += hold;
    else t.hitstop += hold;
    world.events.emit('trapped', { by: f, target: t });
  }
  if (!t.tune?.thorns || !f.suffer) return;
  f.suffer(t.tune.thorns * (hit.heavy ? 2 : 1), t);
  world.events.emit('pricked', { by: t, target: f });
}

/**
 * Lands one blow. `dirX/dirZ` point away from the attacker; `spec.knock` is [away, up]. Returns how it was met.
 * Only scripted ultimates hold both fighters. A `shot` leaves the shooter alone and stays out
 * of combos, a `light` one does not even make the target flinch, `free` ignores the damage limit on combos,
 * `pierce` goes through shields, and `exact` does exactly the damage it says. Two heavy blows that meet answer
 * 'clash', and neither lands.
 */
export function deliver(world, attacker, target, spec, dirX, dirZ, power = 1, contact = null) {
  if (allied(world, attacker, target)) return 'missed';
  if(!contact&&!spec.shot){
    contact=scriptedContact(world,attacker,target,spec,dirX,dirZ);
    if(contact===null)return 'missed';
  }
  if (blowsMeet(attacker, target, spec, world)) {
    startClash(attacker, target, world);
    return 'clash';
  }
  const hit = {
    from: attacker, damage: 0, kind: spec.kind ?? '', shot: Boolean(spec.shot), pierce: Boolean(spec.pierce),
    vx: dirX * spec.knock[0] * power, vy: spec.knock[1], vz: dirZ * spec.knock[0] * power,
    heavy: Boolean(spec.heavy), stop: spec.stop, time: world.time, down: spec.down, shattered: false,
    soft: Boolean(spec.light),
  };
  if (!spec.shot && !spec.exact && attacker.attack?.move === spec) transmit(attacker, target, hit);
  const answer = target.guard ? target.guard(hit) : 'hit';
  if (answer !== 'hit' && answer !== 'broken') return answer;
  const open = !spec.exact && target.openUntil > world.time;
  let base = spec.damage * power * (open ? PARRY.counter : 1);
  if (!spec.exact && !spec.shot && spec === attacker.attack?.move) base *= attacker.def.punch ?? 1;
  if (answer === 'broken') {
    if (!spec.exact) base *= SHIELD.leak;
    hit.shattered = true;
  }
  const { tune } = attacker;
  if (tune && !spec.shot) {
    hit.vx *= tune.knock;
    hit.vz *= tune.knock;
  } else if (spec.kind === 'blast') base *= target.tune?.shots ?? 1;
  let perfect = false;
  if (spec.exact) hit.damage = base;
  else if (spec.shot) hit.damage = base * flipped(target, spec, world);
  else ({ dealt: hit.damage, perfect } = scoreHit(attacker, base, world.time, spec.free));
  if (open) target.openUntil = -100;
  target.takeHit(hit);
  if (spec.kind === 'hurl' && !target.isDummy && target.state === 'air') {
    target.projectile = { by: attacker, until: world.time + 0.8 };
  }
  if (!spec.shot) partsBite(attacker, target, hit, world);
  if (!spec.shot) {
    if (hit.kind === 'ultimate') attacker.hitstop = Math.max(attacker.hitstop, hit.stop);
    if (hit.strike && attacker.body.grounded) {
      const push = hit.heavy ? 1.6 : 0.45;
      attacker.body.vx -= dirX * push / attacker.def.mass;
      attacker.body.vz -= dirZ * push / attacker.def.mass;
    }
    attacker.flip.lastHit = world.time;
  }
  const hard = Math.hypot(hit.vx, hit.vz) >= CHASE.thrown || hit.vy >= CHASE.lifted;
  if (!spec.shot && hard && target.state === 'air') noteThrow(attacker, target, world.time);
  if (spec.kind === 'launch') {
    attacker.launched.target = target;
    attacker.launched.at = world.time;
  }
  world.events.emit('hit', {
    kind: hit.kind,
    weapon: spec.kind === 'swing' ? attacker.grab?.item : null,
    attacker, target, damage: hit.damage, heavy: hit.heavy, perfect, open, stop: spec.stop, shot: hit.shot,
    x: contact?.x ?? target.body.x - dirX * 0.6,
    y: contact?.y ?? target.body.y + 2.3,
    z: contact?.z ?? target.body.z - dirZ * 0.6, dirX, dirZ,
    up: spec.knock[1],
  });
  return answer;
}

/** Hits every fresh target inside a sphere. Returns how many were struck. */
export function strikeSphere(world, attacker, hitList, spec, x, y, z, radius, power = 1) {
  let count = 0;
  for (const target of world.targets) {
    if (target === attacker || !target.canBeHit() || hitList.includes(target)) continue;
    if (attacker.hold.target === target) continue;
    const test=!spec.shot&&world.armorRays?.get(target)?.sphere;
    // The front and rear armor extend beyond the central body capsule.
    if (gapTo(target, x, y, z) > radius+(test?target.body.axle+target.body.height:0)) continue;
    // Authored reach is a candidate test. Use the actual animated limb
    // for direct melee. Explosions and landing shocks keep their own centres.
    const direct=test&&attacker.attack?.move===spec&&!spec.ownHits&&!spec.endsOnLanding&&spec.kind!=='blast';
    const contact=direct?scriptedContact(world,attacker,target,spec,attacker.attack.dirX,attacker.attack.dirZ):
      test?test(x,y,z,radius):null;
    if(test&&!contact)continue;
    hitList.push(target);
    let dx = target.body.x - attacker.body.x;
    let dz = target.body.z - attacker.body.z;
    const gap = Math.hypot(dx, dz);
    if (gap < 0.4) {
      dx = Math.sin(attacker.yaw);
      dz = Math.cos(attacker.yaw);
    } else {
      dx /= gap;
      dz /= gap;
    }
    const answer = deliver(world, attacker, target, spec, dx, dz, power, contact);
    if (answer === 'hit' || answer === 'broken') count += 1;
    if (answer === 'parried' || answer === 'clash') break; // the attacker has lost its swing
  }
  return count;
}
