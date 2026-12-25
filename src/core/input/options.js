// Player options, saved in the browser. Missing or damaged data falls back to defaults.
import { recall, remember } from '../storage.js';
import { mergePadBindings } from './bindings.js';

const KEY = 'rustfang.controls.v1';

const DEFAULTS = {
  icons: 'auto', // auto, xbox, playstation, nintendo, generic
  stickSwap: false,
  southpaw: false,
  invertY: false,
  boostToggle: false,
  aimToggle: false,
  rumble: true,
  carSensitivity: 1,
  robotSensitivity: 1,
  aimAssist: true,
  gore: 'full', // full, reduced, confetti
  flashes: true, // impact frames
  volume: 0.9, // everything
  musicVolume: 0.7,
  effectVolume: 1,
};

export const GORE_CHOICES = ['full', 'reduced', 'confetti'];

export function loadOptions() {
  const saved = recall(KEY) ?? {};
  const options = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (typeof saved[key] === typeof DEFAULTS[key]) options[key] = saved[key];
  }
  options.carSensitivity = Math.min(2, Math.max(0.4, options.carSensitivity || 1));
  options.robotSensitivity = Math.min(2, Math.max(0.4, options.robotSensitivity || 1));
  for (const key of ['volume', 'musicVolume', 'effectVolume']) options[key] = Math.min(1, Math.max(0, options[key]));
  if (!GORE_CHOICES.includes(options.gore)) options.gore = DEFAULTS.gore;
  options.pad = mergePadBindings(saved.pad);
  return options;
}

export function saveOptions(options) {
  remember(KEY, options);
}

export function resetOptions(options) {
  Object.assign(options, DEFAULTS, { pad: mergePadBindings(null) });
  saveOptions(options);
}
