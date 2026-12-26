// Poses for being thrown about, for holding a shield, and for the five-piston rush.
import { HURT } from '../config/evade.js';
import { SUPERS } from '../config/supers.js';
import { clamp01, smooth } from '../core/maths.js';
import { beatenPose, finishPose } from './animate-finish.js';
import { roundPose, upperPose } from './animate-ultimate.js';
import { AT, copyPose, mixPose } from './pose.js';

const QUARTER = Math.PI / 2;
const { rush } = SUPERS;
const FINISH = 0.34; // seconds the last hook is held

/** Tumbling through the air, arms and legs everywhere, always the way it was thrown. */
function thrownPose(out, s, f, BASE) {
  copyPose(out, BASE.STAR);
  const turn = (s.now - f.hurtAt) * 6.5;
  const ahead = f.body.vx * Math.sin(f.yaw) + f.body.vz * Math.cos(f.yaw);
  out[AT.spin] = turn * (ahead >= 0 ? 1 : -1);
  out[AT.handL + 1] += Math.sin(s.now * 19) * 0.6;
  out[AT.handR + 1] += Math.sin(s.now * 17 + 2) * 0.6;
  out[AT.footL + 2] += Math.sin(s.now * 15) * 0.5;
  out[AT.footR + 2] -= Math.sin(s.now * 16) * 0.5;
  return 45;
}

/** Flat on its back, then a kick up to its feet. */
function downPose(out, s, f, BASE) {
  const left = f.hurt.time;
  const up = smooth(clamp01(1 - left / 0.24));
  mixPose(out, BASE.STAR, BASE.CROUCH, up);
  out[AT.plant] = 0;
  out[AT.spin] = -QUARTER * (1 - up);
  out[AT.hip + 1] += -1.75 * (1 - up);
  const twitch = Math.max(0, Math.sin(s.now * 23)) * 0.12 * (1 - up);
  out[AT.handL + 1] += twitch;
  out[AT.footR + 1] += twitch;
  return 40;
}

/** Left, right, left, right, left, and a hook that starts somewhere behind its back. */
function rushPose(out, s, f, { base: BASE, attacks }) {
  const { step, time } = f.super;
  if (step < 0) {
    copyPose(out, BASE.DASH);
    out[AT.jetL] = 1.6;
    out[AT.jetR] = 1.6;
    return 60;
  }
  const last = step >= 5;
  const set = last ? attacks.haymaker : step % 2 ? attacks.cross : attacks.jab;
  const before = step ? (step % 2 ? attacks.jab : attacks.cross).hit : attacks.jab.wind;
  const u = clamp01(1 - time / (last ? rush.wind : rush.jabTime));
  if (u < 0.45) mixPose(out, before, set.wind, u / 0.45);
  else mixPose(out, set.wind, set.hit, (u - 0.45) / 0.55);
  out[AT.jetL] = 1.2;
  out[AT.jetR] = 1.2;
  return 110;
}

/** Locked together: everything shakes, more and more, and nothing gives. */
function strainPose(out, s, f, { base: BASE }) {
  copyPose(out, BASE.STRAIN);
  const strain = clamp01((s.now - f.tie.at) / 0.6);
  const shake = (rate, amount) => Math.sin(s.now * rate + (f.tie.lead ? 0 : 2)) * amount * (0.4 + strain);
  out[AT.hip] += shake(61, 0.035);
  out[AT.hip + 1] += shake(47, 0.03) - strain * 0.12;
  out[AT.hip + 2] += shake(5.2, 0.12);
  out[AT.chest + 2] += shake(53, 0.03);
  out[AT.head + 1] += shake(43, 0.05);
  out[AT.handL + 1] += shake(67, 0.05);
  out[AT.handR + 1] += shake(71, 0.05);
  return 60;
}

/** Falling with somebody: the one on top hammers away, the one underneath is on its back and covering up. */
function plungePose(out, s, f, { base: BASE, attacks }) {
  s.free = true;
  const since = s.now - (f.tie.struckAt ?? f.tie.at);
  if (f.tie.over) {
    const set = Math.floor(f.tie.nextBlow * 7) % 2 ? attacks.jab : attacks.cross;
    mixPose(out, set.wind, set.hit, clamp01(1 - Math.abs(since - 0.07) / 0.12));
    out[AT.spin] = 1.15;
  } else {
    mixPose(out, BASE.STAR, BASE.BRACE, 0.6);
    out[AT.spin] = -QUARTER * 0.95;
  }
  out[AT.plant] = 0;
  out[AT.footL + 2] += Math.sin(s.now * 13) * 0.35;
  out[AT.footR + 2] -= Math.sin(s.now * 14) * 0.35;
  return 40;
}

/**
 * Writes the pose for whatever a fight is doing to this robot. Returns how fast to blend, or 0 for nothing.
 * `s.free` tells the view that whole-body turns are being driven here.
 */
export function fightPose(out, s, f, style) {
  const BASE = style.base;
  const own = style.supers[f.super.on];
  if (own && !f.tie.kind) return own(out, s, f, style);
  if (f.super.on && f.super.period && !f.tie.kind) {
    const { step, time, period } = f.super;
    const set = style.attacks[step % 2 ? 'straight' : 'jab'];
    mixPose(out, set.wind, set.hit, clamp01(Math.sin(Math.PI * (time / period - step))));
    out[AT.chest + 1] += 0.4 * Math.sin(time * 14);
    return 55;
  }
  if (f.super.on === 'rush') return rushPose(out, s, f, style);
  if (f.super.on === 'round') return roundPose(out, s, f, style);
  if (f.tie.kind === 'round') return beatenPose(out, s, f, style);
  if (f.tie.kind === 'plunge') return plungePose(out, s, f, style);
  if (f.tie.kind === 'finish') return f.tie.lead ? finishPose(out, s, f, style) : beatenPose(out, s, f, style);
  if (f.tie.kind === 'clash') return strainPose(out, s, f, style);
  const upper = upperPose(out, s, f, style);
  if (upper) return upper;
  const sign = f.sign.on && style.signs[f.sign.on];
  if (sign) return sign(out, s, f, style);
  const since = s.now - Math.max(f.super.doneAt, f.clash.wonAt, f.finish.doneAt);
  if (since >= 0 && since < FINISH && !f.attack.move && f.state === 'ok') {
    mixPose(out, style.attacks.haymaker.hit, style.attacks.haymaker.follow, smooth(since / FINISH));
    return 60;
  }
  if (f.state === 'air') {
    s.free = true;
    return thrownPose(out, s, f, BASE);
  }
  if (f.state === 'down') return downPose(out, s, f, BASE);
  if (f.hurt.time > 0) {
    copyPose(out, BASE.STUMBLE);
    out[AT.plant] = 0;
    // Head and shoulders snap back at once and come forward again.
    const jolt = Math.max(0, 1 - (s.now - f.hurtAt) / HURT.light);
    out[AT.chest] -= jolt * 0.45;
    out[AT.head] -= jolt * 0.5;
    return 40;
  }
  if (f.shield.until > s.now && !f.evade.met) {
    copyPose(out, BASE.BRACE);
    return 60;
  }
  return 0;
}
