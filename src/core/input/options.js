// Saved preferences share the original key, including builds from before the ticket booth.
import { CODES } from '../../config/radio.js';
import { ALBUMS } from '../../config/albums.js';
import { recall, remember } from '../storage.js';
import { mergePadBindings } from './bindings.js';
import { restoreKeys, snapshotKeys } from './keys.js';

const KEY = 'rustfang.controls.v1';
export const GORE_CHOICES = ['full', 'reduced', 'confetti'];
export const HUD_PARTS = {
  meters: 'Armor', lives: 'Name and lives', speed: 'Speed and form', turbo: 'Turbo', weapons: 'Weapons',
  super: 'Super', rage: 'Rage', heat: 'Gun heat', passengers: 'Passengers', radar: 'Radar',
  rivals: 'Rivals', feed: 'Wreck feed', combat: 'Combo callouts', prompts: 'Control prompts', danger: 'Incoming damage',
  contact: 'Hit feedback', cue: 'Combat prompts', parts: 'Parts taken', collapse: 'Sinking blocks',
  aim: 'Target and reticle',
  style: 'Style', stunts: 'Stunt scores', tag: 'Target health', spectate: 'Spectator', count: 'Countdown',
  practice: 'Live inputs and damage', trials: 'Training guide', events: 'Arena events', effects: 'Speed lines',
  edge: 'Low armor warning',
  performance: 'Frame counter', titles: 'Opening titles', scores: 'Scoreboard',
};

export const DEFAULTS = {
  album: 'Midnight Velocity', track: 0, station: 'score', radioVolume: 0.85, radioHosts: true,
  icons: 'auto', stickSwap: false, southpaw: false, invertY: false, boostToggle: false, aimToggle: false,
  rumble: true, carSensitivity: 1, robotSensitivity: 1, aimAssist: true, deadzone: 0.16, curve: 'normal',
  gore: 'full', flashes: true, volume: 0.9, musicVolume: 0.7, effectVolume: 1, voiceVolume: 0.7,
  hints: true, cameraDistance: 1, quality: 'auto', resolution: 1, cap: 0, outline: 1, fov: 68,
  reducedMotion: false, holdUltimate: false, triggerPress: 0.35,
  impactFX: 0.25, comicWords: false, comicPanels: false,
  shake: 1, blur: false, palette: 'standard', textScale: 1, holdMash: false,
};
export const CHOICES = {
  station: CODES, album: Object.keys(ALBUMS), track: Array.from({ length: 21 }, (_, i) => i),
  icons: ['auto', 'xbox', 'playstation', 'nintendo', 'generic'], curve: ['normal', 'linear', 'precise'],
  quality: ['auto', 'high', 'medium', 'low'], cap: [0, 30, 60, 90, 120, 144],
  palette: ['standard', 'deuteranopia', 'protanopia', 'tritanopia'], gore: GORE_CHOICES,
};
export const LIMITS = {
  triggerPress: [0.1, 0.85],
  carSensitivity: [0.4, 2], robotSensitivity: [0.4, 2], cameraDistance: [0.7, 1.5], deadzone: [0, 0.4],
  resolution: [0.5, 1.5], outline: [0.5, 2], textScale: [0.85, 1.3], fov: [48, 100],
};
export function loadOptions() {
  const saved = recall(KEY) ?? {};
  const options = { ...DEFAULTS, hud: {}, pad: mergePadBindings(saved.pad) };
  for (const [key, value] of Object.entries(DEFAULTS)) {
    const v = saved[key];
    if (CHOICES[key]) {
      if (CHOICES[key].includes(v)) options[key] = v;
    } else if (typeof value === 'number' && Number.isFinite(v)) {
      const [min, max] = LIMITS[key] ?? [0, 1];
      options[key] = Math.min(max, Math.max(min, v));
    } else if (typeof v === 'boolean' && typeof value === 'boolean') options[key] = v;
  }
  for (const key of Object.keys(HUD_PARTS)) {
    const v = saved.hud?.[key];
    options.hud[key] = [0, 0.75, 1, 1.25, 1.5].includes(v) ? v : key === 'performance' ? 0 : 1;
  }
  restoreKeys(saved.keys);
  return options;
}

export function saveOptions(options) {
  remember(KEY, { ...options, keys: snapshotKeys() });
}

export function resetOptions(options) {
  restoreKeys();
  Object.assign(options, DEFAULTS, { pad: mergePadBindings(null) });
  for (const key of Object.keys(HUD_PARTS)) options.hud[key] = key === 'performance' ? 0 : 1;
  saveOptions(options);
}
