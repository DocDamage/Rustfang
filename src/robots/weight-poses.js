// Curves add intermediate keys to every fighter's own arm, leg and weapon poses.
// Timing is in simulation seconds. The renderer samples between keys even on high-refresh displays.
import { loadOf, wearOf } from '../combat/weight.js';
import { clamp01, smooth } from '../core/maths.js';
import { AT } from './pose.js';

// Phase, vertical compression, travel, shoulder lead, wrist lag, pivot of the rear foot.
// 0..1 takes the weight, 1..2 drives through contact, 2..3 recovers.
export const STRIKE_KEYS = [
  [0, 0, 0, 0, 0, 0], [0.2, 0.28, -0.2, 0.1, 0.15, 0.12],
  [0.42, 0.82, -0.5, -0.36, 0.48, 0.32], [0.57, 1, -0.54, -0.54, 0.68, 0.57],
  [0.72, 0.91, 0.12, -0.12, 0.9, 0.86], [0.88, 0.52, 0.78, 0.48, 0.65, 1],
  [1, 0.26, 1, 0.62, 0, 1], [1.21, 0.58, 0.86, 0.4, -0.15, 0.94],
  [1.55, 0.38, 0.72, 0.26, -0.22, 0.87], [2, 0.31, 0.65, 0.1, -0.11, 0.73],
  [2.19, 0.46, 0.55, -0.18, 0.12, 0.56], [2.44, 0.35, 0.22, -0.23, 0.3, 0.29],
  [2.72, 0.1, -0.08, 0.07, 0.12, 0.04], [2.9, -0.04, 0, 0.02, 0, 0], [3, 0, 0, 0, 0, 0],
];

// Slope-limited Hermite tangents prevent a hand or foot overshooting the authored extremum.
function tangent(before, after) {
  return before * after > 0 ? 2 * before * after / (before + after) : 0;
}
export function sampleKey(keys, time, field) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] < time) i++;
  const a = keys[i], b = keys[i + 1], p = keys[i - 1] ?? a, n = keys[i + 2] ?? b;
  const u = clamp01((time - a[0]) / (b[0] - a[0]));
  const d = b[field] - a[field];
  const left = tangent(a[field] - p[field], d);
  const right = tangent(d, n[field] - b[field]);
  return a[field] + d * smooth(u) + u * (1 - u) * ((1 - u) * left - u * right);
}

export function transferWeight(out, f, time) {
  const { move: m } = f.attack;
  const start = m.startup, end = start + m.active;
  const t = time < start ? time / Math.max(start, 0.001)
    : time < end ? 1 + (time - start) / m.active : 2 + (time - end) / Math.max(0.001, m.recovery);
  const weight = (f.body.grounded ? 1 : 0.68) * (m.heavy ? 1 : 0.61) * (0.86 + 0.36 * loadOf(f));
  const side = (m.input?.length ?? 1) % 2 ? 1 : -1;
  const load = sampleKey(STRIKE_KEYS, t, 1) * weight;
  const drive = sampleKey(STRIKE_KEYS, t, 2) * weight;
  const lead = sampleKey(STRIKE_KEYS, t, 3) * weight;
  const lag = sampleKey(STRIKE_KEYS, t, 4) * weight;
  const turn = sampleKey(STRIKE_KEYS, t, 5) * weight;
  out[AT.hip] += side * (load - drive) * 0.09;
  out[AT.hip + 1] -= 0.19 * load;
  out[AT.hip + 2] += 0.22 * drive;
  out[AT.hipRot + 1] += side * (0.18 * lead + 0.09 * drive);
  out[AT.chest] += drive * 0.14 - load * 0.06;
  out[AT.chest + 1] += side * lead * 0.22;
  out[AT.head] -= drive * 0.08;
  out[AT.head + 1] -= side * lead * 0.16;
  if (m.standIn || m.endsOnLanding) return;
  out[(side > 0 ? AT.handR : AT.handL) + 2] -= lag * 0.19;
  out[side > 0 ? AT.elbowR : AT.elbowL] += lag * 0.17;
  if (!f.body.grounded) {
    out[(side > 0 ? AT.footL : AT.footR) + 1] += 0.18 * turn;
    return;
  }
  const foot = side > 0 ? AT.footR : AT.footL;
  out[foot + 3] += turn * 0.18;
  out[foot + 2] -= turn * 0.09;
}

// The support leg takes the load first. The torso follows, the head counterbalances, then the heel rises.
const STEP = [[0, 0.55, -0.18], [0.1, 1, 0.1], [0.19, 0.91, 0.46], [0.31, 0.48, 0.72],
  [0.48, 0.16, 0.41], [0.62, -0.13, 0.04], [0.76, -0.08, -0.3], [0.9, 0.23, -0.36], [1, 0.55, -0.18]];
function plantStep(out, s, f) {
  const phase = s.stride * 2;
  const foot = Math.floor(phase);
  const side = foot % 2 ? -1 : 1;
  const amount = clamp01(s.speed / 9) * (0.43 + 0.57 * loadOf(f));
  const contact = sampleKey(STEP, phase - foot, 1) * amount;
  const roll = sampleKey(STEP, phase - foot, 2) * amount;
  out[AT.hip + 1] -= contact * 0.12;
  out[AT.hip] += side * roll * 0.08;
  out[AT.chest] += contact * 0.055;
  out[AT.chest + 2] += side * roll * 0.065;
  out[AT.head] -= contact * 0.042;
}

// Translation and pitch settle independently from the rotation of the authored transformation.
const FLIP = [[0, 0, 0], [0.09, -0.06, 0.035], [0.18, -0.08, 0.05], [0.27, 0.08, -0.035],
  [0.4, 0.29, -0.11], [0.54, 0.35, -0.08], [0.67, 0.21, 0.03], [0.78, 0.04, 0.09],
  [0.85, -0.09, 0.04], [0.94, -0.04, -0.015], [1, 0, 0]];
export function shiftForm(base, shift, shown, f) {
  if (shown <= 0 || shown >= 1) return;
  const amount = 0.75 + loadOf(f) * 0.47;
  base.multiply(shift.makeTranslation(0, sampleKey(FLIP, shown, 1) * amount, 0));
  base.multiply(shift.makeRotationX(sampleKey(FLIP, shown, 2) * amount));
}

const REEL = [[0, 0, 0], [0.032, 0.75, 0.24], [0.076, 1, 0.7], [0.13, 0.71, 1],
  [0.21, 0.23, 0.62], [0.29, -0.13, 0.3], [0.38, 0.04, 0.1], [0.49, 0, 0]];

export function settleBody(out, f, s) {
  if (f.tie.kind === 'finish' || f.climb.active || f.body.afloat || !f.alive) return;
  const r = f.reaction;
  if (r && s.now - r.at < 0.49) {
    const time = s.now - r.at;
    const force = sampleKey(REEL, time, 1) * r.power;
    const drag = sampleKey(REEL, time, 2) * r.power;
    out[AT.chest] += r.along * force * 0.32;
    out[AT.chest + 2] -= r.side * force * 0.29;
    out[AT.head] -= r.along * drag * 0.23;
    out[AT.head + 1] -= r.side * drag * 0.3;
    out[AT.hip + 1] -= drag * 0.18;
    out[AT.hip + 2] += r.along * drag * 0.16;
    out[AT.handL + 2] -= r.along * drag * 0.2;
    out[AT.handR + 2] -= r.along * drag * 0.2;
  }
  if (!f.body.grounded || f.state !== 'ok') return;
  if (s.speed > 0.1 && !f.tie.kind && !f.attack.move && !f.super.on && !f.sign.on) plantStep(out, s, f);
  const wear = wearOf(f);
  if (wear > 0) {
    const bad = f.loss.bent;
    const limp = wear * (0.4 + 0.6 * Math.max(0, bad * Math.sin(s.stride * Math.PI * 2)));
    out[AT.hip + 1] -= 0.15 * limp;
    out[AT.hipRot + 2] -= 0.09 * bad * limp;
    out[AT.chest + 2] += 0.12 * bad * wear;
    out[AT.head] += 0.09 * wear;
  }
  if (f.tie.kind === 'grab' && f.tie.lead && !f.attack.move) {
    const drag = smooth(clamp01((s.now - f.tie.at) / 0.26));
    out[AT.hip + 1] -= 0.23 * drag;
    out[AT.chest] += (f.tie.drag ? 0.32 : -0.13) * drag;
    out[AT.hip + 2] -= 0.12 * drag;
    if (f.tie.drag) for (const hand of [AT.handL, AT.handR]) {
      out[hand + 1] += (-0.45 - out[hand + 1]) * drag;
      out[hand + 2] += (1.1 - out[hand + 2]) * drag;
    }
  }
}
