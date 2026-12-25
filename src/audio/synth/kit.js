// The tools every generated sound is made from. Each one adds to a sheet of samples and returns it.
import { clamp, clamp01, lerp } from '../../core/maths.js';

export const RATE = 48000;
const TURN = Math.PI * 2;

export const sheet = (seconds) => new Float32Array(Math.ceil(seconds * RATE));

const WAVES = {
  sine: Math.sin,
  saw: (a) => ((a / TURN) % 1) * 2 - 1,
  square: (a) => ((a / TURN) % 1 < 0.5 ? 1 : -1),
  tri: (a) => Math.abs(((a / TURN) % 1) * 4 - 2) - 1,
};

/** Quick rise, then a fall that `curve` shapes: 1 is straight, more drops faster. */
function envelope(u, rise, curve) {
  if (u >= 1) return 0;
  return u < rise ? u / rise : ((1 - u) / (1 - rise)) ** curve;
}

/** One note sliding from `from` to `to` Hz. `wobble` is [times a second, share of the pitch]. */
export function tone(out, { from, to = from, at = 0, time, gain = 1, wave = 'sine', bend = 1, rise = 0.02, curve = 2,
  wobble = [0, 0], detune = 0 }) {
  const start = Math.floor(at * RATE);
  const count = Math.min(out.length - start, Math.floor(time * RATE));
  const shape = WAVES[wave];
  let a = 0;
  let b = 0;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const hz = (from + (to - from) * u ** bend) * (1 + Math.sin((i / RATE) * TURN * wobble[0]) * wobble[1]);
    a += (hz / RATE) * TURN;
    b += (hz / RATE) * TURN * (1 + detune);
    const v = detune ? (shape(a) + shape(b)) * 0.5 : shape(a);
    out[start + i] += v * gain * envelope(u, rise, curve);
  }
  return out;
}

/** Noise through a band that slides from `from` to `to` Hz. `beats` chops it that many times a second. */
export function hiss(out, rng, { from, to = from, at = 0, time, gain = 1, width = 0.8, rise = 0.02, curve = 2, bend = 1,
  beats = 0, low = false }) {
  const start = Math.floor(at * RATE);
  const count = Math.min(out.length - start, Math.floor(time * RATE));
  let slow = 0;
  let band = 0;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const f = 2 * Math.sin((Math.PI * clamp(from + (to - from) * u ** bend, 20, 7800)) / RATE);
    slow += f * band;
    const high = rng.next() * 2 - 1 - slow - width * band;
    band += f * high;
    const chop = beats ? 0.55 + 0.45 * Math.sin((i / RATE) * TURN * beats) : 1;
    out[start + i] += (low ? slow : band) * gain * chop * envelope(u, rise, curve);
  }
  return out;
}

/** Struck metal or stone: a handful of tones that fade at their own speeds. Each is [Hz, loudness, seconds]. */
export function ring(out, { at = 0, modes, gain = 1, pitch = 1 }) {
  const start = Math.floor(at * RATE);
  for (const [hz, loud, seconds] of modes) {
    const step = (hz * pitch * TURN) / RATE;
    const fade = Math.exp(-6.9 / (seconds * RATE));
    const count = Math.min(out.length - start, Math.floor(seconds * RATE));
    const turn = 2 * Math.cos(step);
    let before = -Math.sin(step);
    let now = 0;
    let level = loud * gain;
    for (let i = 0; i < count; i++) {
      out[start + i] += now * level;
      [before, now] = [now, turn * now - before];
      level *= fade;
    }
  }
  return out;
}

/** Many small knocks: rubble, gravel, glass. `rate` to `rateTo` a second, each a short tone between `pitch` Hz. */
export function crackle(out, rng, { at = 0, time, rate, rateTo = rate, pitch, gain = 1, length = 0.03, grit = 0.5 }) {
  let t = 0;
  while (t < time) {
    const u = t / time;
    const hz = lerp(pitch[0], pitch[1], rng.next() ** 1.6);
    const loud = gain * (0.2 + 0.8 * rng.next() ** 2) * (1 - u) ** 0.8;
    const long = length * rng.range(0.5, 1.6);
    if (rng.next() < grit) hiss(out, rng, { from: hz, at: at + t, time: long, gain: loud, width: 0.5, curve: 3 });
    else ring(out, { at: at + t, modes: [[hz, loud, long * 2], [hz * 2.7, loud * 0.4, long]] });
    t += -Math.log(1 - rng.next() * 0.98) / lerp(rate, rateTo, u);
  }
  return out;
}

/** Pushes everything toward a hard, flat, dirty wave. */
export function drive(out, amount) {
  const top = Math.tanh(amount);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * amount) / top;
  return out;
}

/** Rolls off everything above `hz`. */
export function dull(out, hz) {
  const k = 1 - Math.exp((-TURN * hz) / RATE);
  let slow = 0;
  for (let i = 0; i < out.length; i++) {
    slow += (out[i] - slow) * k;
    out[i] = slow;
  }
  return out;
}

/** The street answering back: a few smeared echoes. */
export function street(out, amount, seconds = 0.5) {
  for (const [delay, share] of [[0.037, 0.5], [0.053, 0.45], [0.083, 0.36], [0.121, 0.3]]) {
    const gap = Math.floor(delay * RATE);
    const back = 10 ** ((-3 * delay) / seconds) * 0.72;
    const loop = new Float32Array(gap);
    let slow = 0;
    for (let i = 0; i < out.length; i++) {
      const at = i % gap;
      const heard = loop[at];
      slow += (heard - slow) * 0.35;
      loop[at] = out[i] * share * amount + slow * back;
      out[i] += heard * amount * 0.4;
    }
  }
  return out;
}

/** Brings the loudest moment to `peak` and takes the clicks off both ends. */
export function finish(out, peak = 0.9) {
  let top = 0;
  let drift = 0;
  for (let i = 0; i < out.length; i++) {
    drift += (out[i] - drift) * 0.0015;
    out[i] -= drift;
    top = Math.max(top, Math.abs(out[i]));
  }
  const gain = top > 0 ? peak / top : 0;
  const edge = Math.min(out.length / 4, 0.012 * RATE);
  for (let i = 0; i < out.length; i++) {
    out[i] *= gain * clamp01(i / 48) * clamp01((out.length - 1 - i) / edge);
  }
  return out;
}

/** Folds the end over the beginning, so the sound can go round for ever. Returns a shorter sheet. */
export function endless(out, overlap = 0.5, peak = 0.8) {
  const fold = Math.floor(overlap * RATE);
  const loop = out.slice(0, out.length - fold);
  for (let i = 0; i < fold; i++) {
    const u = i / fold;
    loop[i] = loop[i] * Math.sin((u * Math.PI) / 2) + out[loop.length + i] * Math.cos((u * Math.PI) / 2);
  }
  let top = 0;
  for (const v of loop) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < loop.length; i++) loop[i] *= top > 0 ? peak / top : 0;
  return loop;
}
