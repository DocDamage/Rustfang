// Hits made by the car body: ramming, flip impacts and the car half of flip combos.
import { ramLoad } from './weight.js';
import { COMBAT } from '../config/combat.js';
import { DRIVE } from '../config/drive.js';
import { HURT } from '../config/evade.js';
import { clamp01, lerp } from '../core/maths.js';
import { carsMeet, startClash } from './clash.js';
import { deliver, gapTo, strikeSphere } from './hits.js';

/** Opens a moving hit volume around the fighter for a short time. */
export function openStrike(f, spec, time) {
  const s = f.strike;
  s.spec = spec;
  s.time = time;
  s.hits = [];
}

export function tickStrike(f, dt, world) {
  const s = f.strike;
  if (s.time <= 0) return;
  s.time -= dt;
  const x = f.body.x + Math.sin(f.yaw) * s.spec.reach;
  const z = f.body.z + Math.cos(f.yaw) * s.spec.reach;
  strikeSphere(world, f, s.hits, s.spec, x, f.body.y + 1.4, z, s.spec.radius);
}

/** A raised shield is as good as a wall. */
function bounceOff(b) {
  b.vx *= -0.35;
  b.vz *= -0.35;
}

const ramSpec = { damage: 0, knock: [0, 0], stop: 0.05, heavy: false, kind: 'ram' };

/** Driving into someone hurts more with speed; a boosted ram knocks them off their feet. */
export function tickRam(f, world) {
  if (f.strike.time > 0 || f.tour.ramAfter > world.time || (f.super.on && (f.def.passAttack || f.super.period))) return;
  const b = f.body;
  const speed = Math.hypot(b.vx, b.vz);
  if (speed < COMBAT.ramMinSpeed) return;
  const dirX = b.vx / speed;
  const dirZ = b.vz / speed;
  const x = b.x + dirX * COMBAT.ramReach;
  const z = b.z + dirZ * COMBAT.ramReach;
  for (const target of world.targets) {
    if (target === f || target === f.hold.target || !target.canBeHit()) continue;
    if (target.state === 'down' || world.time - target.rammedAt < COMBAT.ramCooldown) continue;
    if (gapTo(target, x, b.y + 0.9, z) > COMBAT.ramRadius) continue;
    if ((target.body.x - b.x) * dirX + (target.body.z - b.z) * dirZ < 0) continue;
    if (carsMeet(f, target, world)) {
      startClash(f, target, world);
      return;
    }
    const impact = ramLoad(f, target, dirX, dirZ);
    if (impact.speed < COMBAT.ramMinSpeed * 0.48) continue;
    const fast = clamp01((impact.speed - COMBAT.ramMinSpeed) / (COMBAT.ramFullSpeed - COMBAT.ramMinSpeed));
    const weight = lerp(COMBAT.ramMin, COMBAT.ramMax, fast) * f.def.mass;
    ramSpec.damage = Math.min(COMBAT.ramMax, Math.max(COMBAT.ramMin, weight)) * f.tune.ram;
    ramSpec.knock[0] = Math.min(51, impact.speed * impact.transfer * 0.87);
    ramSpec.knock[1] = f.car.boosting ? COMBAT.ramFloor : lerp(4, 11, fast); // low, so more time is spent on the floor
    ramSpec.stop = lerp(0.03, 0.09, fast);
    ramSpec.heavy = f.car.boosting || speed > f.def.topSpeed * 0.8;
    ramSpec.down = f.car.boosting ? HURT.rammed : HURT.down;
    target.rammedAt = world.time;
    const answer = deliver(world, f, target, ramSpec, dirX, dirZ);
    if (answer !== 'hit' && answer !== 'broken') {
      if (answer === 'blocked') bounceOff(b);
      continue;
    }
    f.ram.target = target;
    f.ram.at = world.time;
    f.combo.log = 'RAM';
    f.combo.name = f.car.boosting ? 'Boosted Ram' : 'Ram';
    const loss = Math.min(0.52, (1 - impact.retained) * impact.speed / speed);
    b.vx *= 1 - loss;
    b.vz *= 1 - loss;
    f.reaction = { at: world.time, side: 0, along: -1, power: Math.min(1.25, 0.25 + fast) };
    f.car.looseGrip = Math.max(f.car.looseGrip, DRIVE.hitGrip * 0.02);
  }
}
