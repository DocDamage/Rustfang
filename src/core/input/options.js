// Player options, saved in the browser. Missing or damaged data falls back to defaults.
import { recall, remember } from '../storage.js';
import { cleanCalibration } from './calibration.js';
import { loadMotionLayouts } from './motion-layout.js';
import { mergeContexts } from './context-bindings.js';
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
  rumbleIntensity: 1,
  triggerRumble: true,
  invertX: false,
  menuNintendo: false,
  weaponWheel: true,
  quickWheels: true,
  gyroAim: false,
  adaptiveTriggers: false,
  controllerLED: true,
  controllerSpeaker: false,
  speakerVolume: .5,
  wheelFeedback: false,
  wheelStrength: .5,
  wheelInvert: false,
  gyroSensitivity: 1,
  localPlayers: 1,
  lockOn: true,
  aimStrength: 1,
  aimSensitivity: 1,
  cameraRecenter: true,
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
  options.aimStrength = Math.min(1, Math.max(0, options.aimStrength));
  options.aimSensitivity = Math.min(2, Math.max(0.2, options.aimSensitivity));
  for (const key of ['speakerVolume', 'wheelStrength']) options[key] = Math.min(1, Math.max(0, options[key]));
  options.rumbleIntensity = Math.min(1, Math.max(0, options.rumbleIntensity));
  options.calibrations = Object.fromEntries(Object.entries(saved.calibrations ?? {})
    .filter(([key]) => key.startsWith('[')).slice(0, 100).map(([key, value]) => [key, cleanCalibration(value)]));
  options.pad = mergePadBindings(saved.pad);
  options.globalPad = options.pad;
  options.contexts = mergeContexts(saved.contexts);
  options.motionLayouts = loadMotionLayouts(saved.motionLayouts);
  options.localPlayers = options.localPlayers === 2 ? 2 : 1;
  return options;
}

export function saveOptions(options) {
  const { activeCalibration, globalPad, ...stored } = options;
  if (activeCalibration?.layout) activeCalibration.layout = options.pad;
  else options.globalPad = options.pad;
  stored.pad = options.globalPad ?? options.pad;
  remember(KEY, stored);
}

export function resetOptions(options) {
  const pad = mergePadBindings(null);
  Object.assign(options, DEFAULTS, { pad, globalPad: pad, activeCalibration: null,
    contexts: mergeContexts(null), motionLayouts: loadMotionLayouts(null), calibrations: {} });
  saveOptions(options);
}
