// Visual weight for cars: the body squats, leans and bounces while the handling stays crisp.
import { Euler, Matrix4 } from 'three';
import { clamp, damp, lerpAngle, smooth } from '../core/maths.js';
import { tiltBike } from './bike-motion.js';

const PIVOT = 0.72; // height the car turns about in the air
const euler = new Euler(0, 0, 0, 'YXZ');
const turn = new Matrix4();
const move = new Matrix4();

// Stunts turn the whole car once: [pitch, yaw, roll, metres off the ground half way].
const STUNTS = { barrel: [0, 0, -1, 0.7], carspin: [0, 1, 0, 0.7], carflip: [1, 0, 0, 0.7], carback: [-1, 0, 0, 0.7],
  flatspin: [0, 1, 0, 0] };

export function createCarMotion() {
  return {
    frame: new Matrix4(), body: new Matrix4(), rolled: 0, steer: 0, slopePitch: 0, slopeRoll: 0,
    squat: 0, lean: 0, heave: 0, heaveSpeed: 0, jack: 0, lastSpeed: 0, push: 0,
    bank: 0, rear: 0, induction: 0,
  };
}

export function bumpCar(m, speed) {
  m.heaveSpeed -= Math.min(4.5, speed * 0.16);
}

/**
 * `forward` is signed speed along the nose, `lean` how far the body rolls in corners.
 * Fills `frame` for wheels and `body` for everything else.
 */
export function updateCarMotion(m, f, forward, alpha, dt, now, lean, bike) {
  const b = f.body;
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  const onGround = b.grounded ? 1 : 0;
  const uphill = (b.slopeX * sin + b.slopeZ * cos) * onGround;
  const across = (b.slopeX * cos - b.slopeZ * sin) * onGround;
  const settle = damp(onGround ? 20 : 5, dt);
  m.slopePitch += (-Math.atan(uphill) - m.slopePitch) * settle;
  m.slopeRoll += (Math.atan(across) - m.slopeRoll) * settle;

  const push = dt > 0 ? clamp((forward - m.lastSpeed) / dt, -70, 70) : 0;
  m.lastSpeed = forward;
  m.push += (push - m.push) * damp(12, dt);
  const pace = clamp(Math.abs(forward) / 25, 0, 1);
  const drift = f.car.drifting ? 1.7 : 1;
  m.squat += (clamp(-m.push * 0.0021, -0.1, 0.1) * onGround - m.squat) * damp(14, dt);
  m.lean += (-f.car.steer * 0.085 * lean * pace * drift * onGround - m.lean) * damp(12, dt);
  m.heaveSpeed += (-m.heave * 260 - m.heaveSpeed * 17) * dt;
  m.heave = clamp(m.heave + m.heaveSpeed * dt, -0.24, 0.2);
  m.jack += (f.car.jack - m.jack) * damp(f.car.jack < m.jack ? 30 : 13, dt);
  m.rolled += forward * dt;
  m.steer += (-f.car.steer * 0.5 - m.steer) * damp(18, dt);

  const pitch = lerpAngle(f.prev.pitch, f.car.pitch, alpha) + m.slopePitch;
  const roll = lerpAngle(f.prev.roll, f.car.roll, alpha) + m.slopeRoll;
  const { name, at, time, way } = f.trick;
  const u = (now - at) / time;
  const stunt = u >= 0 && u < 1 ? STUNTS[name] : null;
  const spun = stunt ? (u * 0.4 + smooth(u) * 0.6) * Math.PI * 2 * way : 0;
  m.frame.makeTranslation(0, PIVOT + (stunt ? Math.sin(u * Math.PI) * stunt[3] : 0), 0);
  if (f.tie.kind === 'finish' && f.tie.cut) {
    const { cut, step, lead, at } = f.tie;
    const start = step ? cut.blows[step - 1] : 0;
    const u = clamp((now - at - start) / (cut.blows[step] - start), 0, 1);
    const wind = Math.sin(u * Math.PI);
    const shove = smooth(clamp((u - 0.64) / 0.36, 0, 1)) + (step ? 1 - smooth(clamp(u * 3, 0, 1)) : 0);
    if (lead) {
      const swing = cut.route === 'sweep' ? (step % 2 ? 1 : -1) * cut.hand * wind : 0;
      const ram = step === 4 && cut.route === 'press' ? 1.2 : 0.64;
      const rise = cut.route === 'plough' ? shove * 0.43 : 0.09 * wind;
      m.frame.multiply(move.makeTranslation(0.66 * swing, rise, ram * (shove - 1.35 * wind)));
      m.frame.multiply(turn.makeRotationFromEuler(euler.set(-rise * 0.7, 0.98 * swing, -0.14 * swing)));
      m.rolled += (shove - wind) * dt * 11;
    } else {
      const hit = step ? 1 - smooth(u) : 0;
      m.frame.multiply(turn.makeRotationFromEuler(euler.set(0.32 * hit, 0, cut.hand * hit * 0.48)));
    }
  }
  if (f.def.hovers) {
    m.frame.multiply(move.makeTranslation(0, 0.19 + Math.sin(now * 5) * 0.075, 0));
    m.frame.multiply(turn.makeRotationFromEuler(euler.set(clamp(-b.vy * 0.014, -0.35, 0.65), 0, m.steer * 0.64)));
  }
  m.frame.multiply(turn.makeRotationFromEuler(euler.set(pitch, 0, roll)));
  if (stunt) {
    m.frame.multiply(turn.makeRotationFromEuler(euler.set(stunt[0] * spun, stunt[1] * spun, stunt[2] * spun)));
  }
  m.frame.multiply(move.makeTranslation(0, -PIVOT, 0));

  if (bike) tiltBike(m, f, bike, pace, dt);

  // Runs into something: the nose goes down and the tail comes up. Taunts: bounces on its springs, side to side.
  const crash = Math.max(0, 1 - (now - f.marks.crash) / 0.4) ** 2 * Math.min(1, f.marks.crashSpeed / 26);
  const show = now - f.marks.taunt;
  const bounce = show >= 0 ? smooth(clamp(show / 0.15, 0, 1)) * clamp((1.3 - show) / 0.3, 0, 1) : 0;
  const r = f.reaction;
  const age = r ? now - r.at : -1;
  const jolt = age < 0 || age > 0.55 ? 0 : r.power * Math.sin(age * 23) * Math.exp(-age * 6.8);
  const dive = jolt * (r?.along ?? 0);
  const tilt = jolt * (r?.side ?? 0) + f.loss.bent * f.loss.frame * 0.055;
  const nose = crash * Math.cos((now - f.marks.crash) * 26) * 0.17 + bounce * Math.sin(show * 15) * 0.09;
  const hop = crash * 0.16 + bounce * Math.abs(Math.sin(show * 15)) * 0.26;
  // Blips the throttle now and then while it waits, and the whole body twists against the engine.
  const wait = (now + m.steer) % 6;
  const blip = pace < 0.05 && onGround ? Math.max(0, Math.sin(clamp(wait, 0, 0.9) / 0.9 * Math.PI * 2)) * 0.035 : 0;

  m.induction = f.car.boosting ? 1 : Math.max(pace, blip * 18);
  const idle = Math.sin(now * 74) * 0.006 * (1 - pace * 0.6);
  m.body.copy(m.frame);
  m.body.multiply(move.makeTranslation(0, 0.4 + m.heave + m.jack + hop + idle - 0.19 * jolt, 0));
  m.body.multiply(turn.makeRotationFromEuler(euler.set(m.squat + nose - dive * 0.14, 0,
    m.lean - tilt * 0.24 + idle * 0.6 + blip + bounce * Math.sin(show * 7.5) * 0.12)));
  m.body.multiply(move.makeTranslation(0, -0.4, 0));
}
