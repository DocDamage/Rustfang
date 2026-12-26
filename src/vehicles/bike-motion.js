// Bank both wheels into corners and lift the front axle under power.
import { Euler, Matrix4 } from 'three';
import { clamp, clamp01, damp } from '../core/maths.js';

const euler = new Euler();
const turn = new Matrix4();
const move = new Matrix4();
const SHOVE = 18; // m/s^2 the front wheel puts up with before it leaves the ground

/**
 * Tilts the frame of `m` about where the tyres meet the road. `bike` holds `lean` and `drift` (radians at full lock,
 * driving and sliding), `rear` (radians under full power), `stand` (parked) and `axle` (how far back the wheel is).
 */
export function tiltBike(m, f, bike, pace, dt) {
  const ground = f.body.grounded ? 1 : 0.45;
  const most = f.car.drifting ? bike.drift : bike.lean;
  const goal = clamp(f.car.steer, -1, 1) * most * pace * ground + bike.stand * Math.max(0, 1 - pace * 5) * ground;
  m.bank += (goal - m.bank) * damp(11, dt);
  const shove = clamp01((m.push - SHOVE) / 40) + (f.car.boosting ? 0.25 : 0);
  m.rear += (Math.min(1, shove) * bike.rear * ground * clamp01(pace * 6) - m.rear) * damp(shove > 0 ? 9 : 6, dt);
  m.frame.multiply(turn.makeRotationFromEuler(euler.set(0, 0, m.bank)));
  m.frame.multiply(move.makeTranslation(0, 0, -bike.axle)).multiply(turn.makeRotationX(-m.rear));
  m.frame.multiply(move.makeTranslation(0, 0, bike.axle));
}
