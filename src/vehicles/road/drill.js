// A sequence chooses which already posed strike lands on each beat. Wind, cut, recover.
import { AT, mixPose } from '../../robots/pose.js';
import { clamp01, smooth } from '../../core/maths.js';

export function drill(id, ready, blows, order) {
  function kata(out, s, f) {
    const { wind, time, period, step, beats } = f.super;
    const i = Math.max(0, step);
    const set = blows[order[i === beats - 1 ? 4 : i % 4]];
    const u = wind > 0 || time < 0 || !period ? 0 : clamp01(time / period - i);
    if (u < 0.41) mixPose(out, set.wind, set.hit, smooth(u / 0.41));
    else mixPose(out, set.hit, set.follow, smooth((u - 0.41) / 0.59));
    out[AT.jetL] = out[AT.jetR] = 0.6 + Math.sin(u * Math.PI);
    return 90;
  }

  function finish(out, s, f, index, u) {
    const move = blows[order[index]];
    const before = index ? blows[order[index - 1]].hit : ready;
    const pivot = index === 4 ? 0.66 : 0.41;
    if (u < pivot) mixPose(out, before, move.wind, smooth(u / pivot));
    else mixPose(out, move.wind, move.hit, smooth((u - pivot) / (1 - pivot)));
    if (index === 4) out[AT.jetR] = 2 * u;
    return 100;
  }

  return { supers: { [id + '_kata']: kata, [id + '_last']: kata }, finish };
}
