// What the animation knows about a fighter this frame: speeds along its own axes, and how long ago things happened.
import { GESTURES } from '../config/gestures.js';
import { SIM } from '../config/sim.js';
import { BOT } from '../core/fighter.js';
import { clamp, damp, wrapAngle } from '../core/maths.js';

const LONG_AGO = 9;

export const createViewState = () => ({
  now: 0, speed: 0, forward: 0, left: 0, stride: 0, holds: 0, idleTime: 0, attackTime: 0,
  sinceLand: LONG_AGO, sinceDash: LONG_AGO, sinceVault: LONG_AGO, sinceCrash: LONG_AGO, sinceStick: LONG_AGO,
  sinceHorn: LONG_AGO, sinceTaunt: LONG_AGO, sinceShake: LONG_AGO,
  dusted: -99, shaken: -99, // when rubble last fell on it, and when it last shook itself
  hanging: 0, tired: 0, champion: 0, turning: 0, outward: 0, free: false,
});

/** Whatever fell on it comes off again at the first quiet moment. */
function shakeOff(s, f, view) {
  const lying = s.now - s.dusted;
  s.sinceShake = s.now - s.shaken;
  if (lying < 0.25 || lying > GESTURES.dusty || f.form !== BOT || f.state !== 'ok' || !f.body.grounded) return;
  if (s.speed > 6 || f.attack.move || f.climb.active || s.sinceLand < 0.3) return;
  s.dusted = -99;
  s.shaken = s.now;
  view.onShake?.(view);
}

export function readViewState(s, view, world, alpha, dt, time) {
  const f = view.fighter;
  const { body: b, marks } = f;
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  s.now = time;
  s.speed = Math.hypot(b.vx, b.vz);
  s.forward = b.vx * sin + b.vz * cos;
  s.left = b.vx * cos - b.vz * sin;
  s.sinceLand = time - marks.land;
  s.sinceDash = time - marks.dash;
  s.sinceVault = time - marks.vault;
  s.sinceCrash = time - marks.crash;
  s.sinceStick = time - marks.stick;
  s.sinceHorn = time - marks.horn;
  s.sinceTaunt = time - marks.taunt;
  s.hanging = f.climb.active && Math.hypot(f.climb.up, f.climb.side) < 0.8 ? s.hanging + dt : 0;
  s.champion = view.champion ? s.champion + dt : 0;
  const worn = f.armor < f.def.armor * GESTURES.tired && !world.calm ? 0.85 : 0;
  s.tired += (worn - s.tired) * damp(3, dt);
  s.attackTime = Math.max(0, f.attack.time - (f.hitstop > 0 ? 0 : (1 - alpha) * SIM.tick / (f.attack.cadence ?? 1)));
  s.turning += (clamp(wrapAngle(f.yaw - f.prev.yaw) / SIM.tick, -4, 4) - s.turning) * damp(8, dt);
  const resting = b.grounded && s.speed < 0.5 && !f.attack.move && !f.jump.charging && f.flip.p > 0.99;
  s.idleTime = resting ? s.idleTime + dt : 0;
  shakeOff(s, f, view);
}
