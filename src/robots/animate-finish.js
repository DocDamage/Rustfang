// The finisher from both sides: the lesson being given, and the one being taught.
import { executionOf } from '../config/finish.js';
import { clamp01, smooth } from '../core/maths.js';
import { AT, copyPose, mixPose } from './pose.js';

const LESSON = ['jab', 'cross', 'hook', 'uppercut', 'haymaker'];

const COUNTERS = {
  hoist: ['cross', 'hook', 'uppercut', 'jab', 'haymaker'],
  twist: ['hook', 'cross', 'hook', 'haymaker', 'cross'],
  kneel: ['cross', 'haymaker', 'jab', 'hook', 'haymaker'],
};

// Carry both wrists with the victim through the lift or twist, then drive the hips under the final strike.
function counter(out, s, i, k, style, cut) {
  const pose = boxingLesson(out, s, i, k, style, COUNTERS[cut.route]);
  const [x, y, slide] = cut.place[i];
  const [, oldY, oldSlide] = cut.place[Math.max(0, i - 1)];
  const u = smooth(k);
  const lift = oldY + (y - oldY) * u;
  const side = oldSlide + (slide - oldSlide) * u;
  const stoop = cut.route === 'kneel' ? smooth(clamp01((i + k - 0.8) / 1.4)) : 0;
  out[AT.hip + 1] += 0.12 * lift - 0.35 * stoop;
  out[AT.hipRot + 1] += 0.22 * side;
  out[AT.chest] += 0.46 * stoop - 0.14 * lift;
  out[AT.chest + 1] += 0.38 * side;
  out[AT.head + 1] -= 0.24 * side;
  for (const hand of [AT.handL, AT.handR]) {
    out[hand] += 0.24 * side;
    out[hand + 1] += 0.43 * lift - 0.28 * stoop;
    out[hand + 2] += 0.25 * (x - 2) * u;
  }
  return pose;
}

/** Finds which of the five beats this is and how far into it. The rest is up to each fighter. */
export function finishPose(out, s, f, style) {
  const { blows } = executionOf(f);
  const u = s.now - f.tie.at;
  const next = blows.findIndex((at) => u < at);
  const i = next < 0 ? blows.length - 1 : next;
  const from = i ? blows[i - 1] : 0;
  const k = clamp01((u - from) / (blows[i] - from));
  const final = i === blows.length - 1;
  if (f.tie.cut) return counter(out, s, i, k, style, f.tie.cut);
  const pose = f.badges?.finish || !style.finish ? boxingLesson(out, s, i, k, style) : style.finish(out, s, f, i, k);
  // Return to the authored contact pose exactly on each scheduled hit, including Final Toll.
  const brace = Math.sin(k * Math.PI) ** 2 * (final ? 1 : 0.45);
  out[AT.hip + 1] -= 0.16 * brace;
  out[AT.hip + 2] -= 0.11 * brace;
  out[AT.chest] -= 0.12 * brace;
  out[AT.head] += 0.09 * brace;
  if (f.badges?.finish) {
    out[AT.chest + 1] += (i % 2 ? 1 : -1) * Math.sin(k * Math.PI) * 0.7;
    if (i === 4) out[AT.hip + 1] += Math.sin(k * Math.PI) * 1.2;
  }
  return pose;
}

/** Hellblock's way. */
function boxingLesson(out, s, i, k, { base: BASE, attacks }, moves = LESSON) {
  const set = attacks[moves[i]];
  const last = i === LESSON.length - 1;
  const back = last ? 0.45 : 0.55; // share of the time spent winding up
  const fire = last ? 0.86 : back;
  if (k < back) mixPose(out, i ? attacks[moves[i - 1]].hit : BASE.GUARD, set.wind, smooth(k / back));
  else mixPose(out, set.wind, set.hit, clamp01((k - fire) / (1 - fire)) ** 1.6);
  if (last && k < fire) {
    out[AT.hip] += Math.sin(s.now * 62) * 0.04 * k;
    out[AT.chest + 1] -= k * 0.25;
    out[AT.jetR] = 0.4 + k * 2;
  } else out[AT.jetR] = 1;
  out[AT.jetL] = 0.6;
  return 110;
}

/** On its feet only because it keeps being hit. */
export function beatenPose(out, s, f, { base: BASE }) {
  const { step = 0, struckAt = f.tie.at } = f.tie;
  const age = clamp01((s.now - struckAt) / 0.24);
  const jolt = step ? 1 - smooth(age) : 0;
  const rebound = step ? Math.sin(age * Math.PI) ** 2 : 0;
  const side = step % 2 ? 1 : -1;
  const limp = clamp01((s.now - f.tie.at) / 0.5);
  mixPose(out, BASE.GUARD, BASE.STUMBLE, 0.7);
  out[AT.plant] = 0;
  out[AT.hip + 1] -= limp * 0.28 + jolt * 0.1;
  out[AT.hip + 2] -= jolt * 0.35;
  out[AT.chest] += limp * 0.25 - jolt * 0.75;
  out[AT.chest + 1] += side * jolt * 0.55;
  out[AT.head] += limp * 0.35 - jolt * 0.9 + rebound * 0.16;
  out[AT.head + 1] += side * jolt * 0.8;
  for (const [hand, way] of [[AT.handL, 1], [AT.handR, -1]]) {
    out[hand] = way * (0.95 + jolt * 0.6);
    out[hand + 1] = -0.95 + jolt * 0.9;
    out[hand + 2] = 0.2 - jolt * 0.5 + Math.sin(s.now * 4 + way) * 0.08;
  }
  if (f.tie.cut?.route === 'kneel') {
    out[AT.hip + 1] -= 0.9 * limp;
    out[AT.chest] += 0.65 * limp;
  } else if (step === 4 && f.tie.kind === 'finish') { // the uppercut lifts it off its feet
    const up = Math.sin(clamp01((s.now - struckAt) / 0.5) * Math.PI);
    out[AT.hip + 1] += up * 0.7;
    out[AT.footL + 1] += up * 0.5;
    out[AT.footR + 1] += up * 0.6;
    out[AT.chest] -= up * 0.3;
  }
  return 60;
}
