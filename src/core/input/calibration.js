// Persisted per-device physical mapping and analogue shaping. Standard positions are the logical API.
import { mergePadBindings } from './bindings.js';

const LIMIT = 32;
const indices = (n) => Array.from({ length: n }, (_, i) => i);
export const CALIBRATION = {
  leftInner: 0.16, rightInner: 0.16, leftOuter: 0.05, rightOuter: 0.05,
  leftCurve: 1.25, rightCurve: 1.7, leftAnti: 0, rightAnti: 0,
  triggerDeadzone: 0.06, triggerPress: 0.35, triggerRelease: 0.25,
  leftX: 0, leftY: 0, rightX: 0, rightY: 0,
  invertLeftX: false, invertLeftY: false, invertRightX: false, invertRightY: false,
};
export const RANGE = {
  leftInner: [0, 0.4], rightInner: [0, 0.4], leftOuter: [0, 0.3], rightOuter: [0, 0.3],
  leftCurve: [0.4, 3], rightCurve: [0.4, 3], leftAnti: [0, 0.3], rightAnti: [0, 0.3],
  triggerDeadzone: [0, 0.3], triggerPress: [0.1, 0.95], triggerRelease: [0.05, 0.9],
  leftX: [-0.4, 0.4], leftY: [-0.4, 0.4], rightX: [-0.4, 0.4], rightY: [-0.4, 0.4],
};
const bound = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const validIndex = (v) => Number.isInteger(v) && v >= 0 && v < LIMIT;
export const axisValue = (value) => Number.isFinite(value) ? bound(value, -1, 1) : 0;
export const unit = (value) => Number.isFinite(value) ? bound(value, 0, 1) : 0;

export function cleanCalibration(saved) {
  const out = { ...CALIBRATION, buttons: indices(LIMIT), axes: indices(4), enabled: false,
    triggerAxes: [-1, -1], triggerRest: [-1, -1], deviceMode: 'gamepad' };
  for (const [key, value] of Object.entries(CALIBRATION)) {
    const got = saved?.[key];
    if (typeof value === 'boolean' && typeof got === 'boolean') out[key] = got;
    if (typeof value === 'number' && Number.isFinite(got)) out[key] = bound(got, ...RANGE[key]);
  }
  out.triggerRelease = Math.min(out.triggerRelease, out.triggerPress - 0.02);
  for (const name of ['buttons', 'axes']) {
    for (let i = 0; i < out[name].length; i++) {
      const got = saved?.[name]?.[i];
      if (validIndex(got) || got === -1) out[name][i] = got;
    }
  }
  for (let i = 0; i < 2; i++) {
    const index = saved?.triggerAxes?.[i];
    if (validIndex(index)) out.triggerAxes[i] = index;
    if (saved?.triggerRest?.[i] === 0 || saved?.triggerRest?.[i] === 1) {
      out.triggerRest[i] = saved.triggerRest[i];
    }
  }
  if (['wheel', 'hotas'].includes(saved?.deviceMode)) out.deviceMode = saved.deviceMode;
  out.enabled = saved?.enabled === true;
  out.layout = saved?.layout ? mergePadBindings(saved.layout) : null;
  return out;
}

/** Distinguish mappings and dimensions, but persist reconnects irrespective of port index. */
export const deviceKey = (pad) => JSON.stringify([pad.id, pad.mapping, pad.axes.length, pad.buttons.length]);

// New devices inherit the saved gameplay settings. A calibrated device keeps its independent axes.
export function applyResponse(profile, options, key) {
  if (key === 'deadzone') profile.leftInner = profile.rightInner = options.deadzone;
  if (key === 'curve') {
    const power = options.curve === 'precise' ? 2 : options.curve === 'linear' ? 1 : null;
    profile.leftCurve = power ?? CALIBRATION.leftCurve;
    profile.rightCurve = power ?? CALIBRATION.rightCurve;
  }
  if (key === 'triggerPress') {
    profile.triggerPress = options.triggerPress;
    profile.triggerRelease = Math.min(CALIBRATION.triggerRelease, options.triggerPress - 0.02);
  }
}

export function deviceCalibration(options, key) {
  if (!options.calibrations) options.calibrations = {};
  if (!Object.hasOwn(options.calibrations, key)) {
    const profile = options.calibrations[key] = cleanCalibration();
    for (const name of ['deadzone', 'curve', 'triggerPress']) {
      if (options[name] != null) applyResponse(profile, options, name);
    }
  }
  return options.calibrations[key];
}
