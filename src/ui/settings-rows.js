// Each chapter owns its reset and writes changes as the player makes them.
import { displayRows } from './display-settings.js';
import { DIAL } from '../config/radio.js';
import { ALBUMS } from '../config/albums.js';
import { ACTION_LABELS } from '../core/input/actions.js';
import { defaultPadBindings, PRESETS, presetBindings, rebindPad, mergePadBindings } from '../core/input/bindings.js';
import { CONTEXT_LABELS, mergeContexts, rebindContext } from '../core/input/context-bindings.js';
import { MOTION_CONTEXTS, loadMotionLayouts } from '../core/input/motion-layout.js';
import { applyResponse } from '../core/input/calibration.js';
import { controllerRows } from './controller-rows.js';
import { make } from './dom.js';
import { bindKey, KEYS, restoreKeys } from '../core/input/keys.js';
import { layoutButton, padButtonFor } from '../core/input/map-pad.js';
import { keyName, padButtonName, padButtonTint } from '../core/input/pad-type.js';
import { CHOICES, DEFAULTS, HUD_PARTS, LIMITS, saveOptions } from '../core/input/options.js';

const chapters = {
  Game: { aimAssist: 'Aim assist', cameraDistance: 'Camera distance', hints: 'Control hints' },
  Controller: { localPlayers: 'Local players (next match)', menuNintendo: 'Nintendo menus', invertX: 'Invert look X',
    weaponWheel: 'Hold next weapon for wheel', quickWheels: 'Radio and ability wheels', lockOn: 'Soft target lock',
    aimStrength: 'Aim friction strength', aimSensitivity: 'Aiming sensitivity', cameraRecenter: 'Camera recenter',
    gyroAim: 'Native gyro aiming', gyroSensitivity: 'Gyro sensitivity', rumbleIntensity: 'Rumble intensity',
    triggerRumble: 'Trigger vibration', adaptiveTriggers: 'DualSense trigger resistance',
    controllerLED: 'Native controller lights', controllerSpeaker: 'Controller speaker cues',
    speakerVolume: 'Controller speaker volume', wheelFeedback: 'Wheel / HOTAS force feedback',
    wheelStrength: 'Force feedback intensity', wheelInvert: 'Invert wheel force direction' },
  Controls: { icons: 'Controller icons', deadzone: 'Stick deadzone', curve: 'Response curve',
    carSensitivity: 'Car sensitivity', robotSensitivity: 'Robot sensitivity', stickSwap: 'Swap sticks',
    southpaw: 'Southpaw triggers', invertY: 'Invert look', boostToggle: 'Toggle boost', aimToggle: 'Toggle aim',
    triggerPress: 'Trigger pressure', holdUltimate: 'Hold Super for Ultimate', rumble: 'Rumble' },
  Video: { quality: 'Quality', resolution: 'Resolution scale', cap: 'Frame cap', outline: 'Ink thickness',
    fov: 'Field of view' },
  Audio: { volume: 'Master', musicVolume: 'Music', album: 'Soundtrack', track: 'Track',
    station: 'Radio', radioVolume: 'Radio level', radioHosts: 'DJ & sponsors',
    effectVolume: 'Effects', voiceVolume: 'Speech' },
  Gore: { gore: 'Gore' },
  Accessibility: { motion: 'Reduced motion', highContrast: 'High contrast menus',
    impactFX: 'Impact effects', comicWords: 'Comic words', comicPanels: 'Finisher panels',
    shake: 'Screen shake', flashes: 'Impact flashes', blur: 'Boost motion blur',
    palette: 'Colorblind palette', textScale: 'Text size', holdMash: 'Hold instead of mash',
    manualStory: 'Manual story advance' },
  HUD: HUD_PARTS,
};
const sizes = [0, 0.75, 1, 1.25, 1.5];
const names = { system: 'Follow system', reduced: 'On', full: 'Off',
  xbox: 'Xbox', playstation: 'PlayStation', auto: 'Automatic' };
const groups = { both: 'Both forms', move: 'Movement', car: 'Car', robot: 'Robot' };

function valueOf(key, value) {
  if (typeof value === 'boolean') return value ? 'On' : 'Off';
  if (key === 'localPlayers') return String(value);
  if (key === 'cap') return value ? value + ' fps' : 'Uncapped';
  if (key === 'fov') return value + '°';
  if (typeof value === 'string') return names[value] ?? value[0].toUpperCase() + value.slice(1);
  return Math.round(value * 100) + '%';
}

export function settingsPages(input, act, nav, level) {
  const { options } = input;
  const display = displayRows(nav);
  const back = { label: 'Back', press: nav.back };
  const link = (label) => ({ label, press: () => nav.open(label) });
  const save = () => {
    saveOptions(options);
    nav.changed();
  };
  const reset = (fn) => ({ label: 'Reset this section', press() { fn(); save(); nav.say('Defaults restored.'); } });

  function control(key, label, hud) {
    const source = hud ? options.hud : options;
    const choices = hud ? sizes : CHOICES[key];
    const [lo, hi] = LIMITS[key] ?? [0, 1];
    const step = key === 'fov' ? 2 : key === 'deadzone' ? 0.02 : 0.05;
    return {
      label,
      slider: key === 'impactFX' ? (v) => { options.impactFX = v; save(); } : null,
      value() {
        if (key === 'station') {
          const s = DIAL.find(({ id }) => id === options.station);
          return s.index ? s.fm + '  ' + s.name : 'Off';
        }
        if (key === 'track') {
          const n = options.track;
          return n ? n + ' / ' + ALBUMS[options.album][n - 1][0] : 'Automatic';
        }
        return hud && !source[key] ? 'Hidden' : valueOf(key, source[key]);
      },
      note: key === 'localPlayers' ? 'Connect two controllers before a Quick Match. Player 2 replaces one bot.'
        : key === 'station' ? 'Hold the radio key to tune during play. Off restores the score.'
        : key === 'controllerSpeaker' ? 'Requires a selected native audio endpoint.'
        : key === 'wheelFeedback' ? 'Requires a calibrated wheel or HOTAS in the native app.'
        : key === 'radioHosts' ? 'Play recorded station links and fictional ads.'
        : key === 'motion' ? 'Reduces camera shake, speed effects and menu animation.'
        : key === 'manualStory' ? 'Keep story panels on screen until you advance them.'
        : key === 'holdUltimate' ? 'Hold Super for half a second to use an Ultimate. Tap for a Super.'
        : key === 'triggerPress' ? 'Lower values let a lighter trigger pull activate a button.'
        : key === 'impactFX' ? 'Adjust hit sparks, shock rings and stars. Zero hides them. Damage stays the same.'
        : key === 'comicPanels' ? 'Frame finishers as a comic strip. Reduce motion keeps the regular view.'
        : key === 'comicWords' ? 'Show sound effects as comic lettering when impact effects are enabled.'
        : key === 'track' ? 'Automatic follows the action. Choose a number to loop that song.'
        : key === 'voiceVolume' ? 'Adjusts Mister Till, radio and club dialogue. Captions stay enabled.' : '',
      adjust(dir) {
        const old = source[key];
        if (choices) source[key] = choices[(choices.indexOf(old) + dir + choices.length) % choices.length];
        else if (typeof old === 'boolean') source[key] = !old;
        else source[key] = Math.max(lo, Math.min(hi, Math.round((old + dir * step) * 100) / 100));
        if (options.activeCalibration) applyResponse(options.activeCalibration, options, key);
        save();
        if (key === 'voiceVolume') act.speak('Step right up!');
      },
    };
  }

  const pages = { settings: () => ({ title: 'SETTINGS', rows: [...Object.keys(chapters).map(link), back] }) };
  for (const [name, chapter] of Object.entries(chapters)) {
    const hud = name === 'HUD';
    pages[name] = () => {
      const rows = Object.entries(chapter).map(([key, label]) => control(key, label, hud));
      if (name === 'Game') rows.unshift(level);
      if (name === 'Video') rows.unshift(...display);
      if (name === 'Controls') rows.unshift(link('Keyboard and mouse'));
      if (name === 'Controller') rows.unshift(link('Controller buttons'), link('Controller calibration'));
      rows.push(reset(() => {
        if (name === 'Game') act.rounds.setLevel(1);
        for (const key in chapter) {
          if (hud) options.hud[key] = key === 'performance' ? 0 : 1;
          else options[key] = DEFAULTS[key];
          if (options.activeCalibration) applyResponse(options.activeCalibration, options, key);
        }
      }), back);
      return { title: name.toUpperCase(), rows };
    };
  }

  pages['Keyboard and mouse'] = () => {
    const rows = [];
    let last;
    for (const k of KEYS) {
      if (last !== k.group) rows.push({ heading: groups[k.group] });
      last = k.group;
      rows.push({ label: k.name, value: () => keyName(k.code()),
        note: 'Choose an action, then press its new key or mouse button.',
        press: () => nav.capture((code) => {
          const error = bindKey(k, code);
          if (error) nav.say(error);
          else save();
        }, k.name, true) });
    }
    return { title: 'KEYBOARD AND MOUSE', rows: [...rows, reset(() => restoreKeys()), back] };
  };
  pages['Controller calibration'] = () => ({
    title: 'CONTROLLER CALIBRATION', rows: [...controllerRows(input, nav.changed), back],
  });
  pages['Controller buttons'] = () => ({
    title: 'CONTROLLER BUTTONS', rows: [...layoutRows(input, nav.capture, nav.changed),
      reset(() => {
        options.pad = defaultPadBindings();
        options.motionLayouts = loadMotionLayouts(null);
        options.contexts = mergeContexts(null);
      }), back],
  });
  return pages;
}

const LAYOUT = [
  ['both', 'BOTH FORMS', ['transform', 'jump', 'shield', 'horn', 'taunt', 'board', 'pause',
    'super', 'weaponPrev', 'weaponNext']],
  ['car', 'CAR', ['throttle', 'brake', 'boost', 'lookBack', 'gun', 'fire']],
  ['robot', 'ROBOT', ['light', 'heavy', 'dash', 'aim', 'turnAround', 'gun']],
];

/** `capture(done)` waits for the next controller button and passes it to `done`. */
export function layoutRows(input, capture, changed) {
  const { options } = input;
  let preset = -1;
  const rows = [{
    label: 'Apply gameplay preset',
    value: () => preset < 0 ? 'Custom / current' : PRESETS[preset],
    adjust(by) {
      preset = (preset + by + PRESETS.length) % PRESETS.length;
      options.pad = presetBindings(PRESETS[preset]);
      saveOptions(options);
      changed();
    },
    note: 'Left/right replaces gameplay bindings with a preset. Garage and editor bindings are kept.',
  }];
  for (const [group, heading, actions] of LAYOUT) {
    rows.push({ heading });
    for (const action of actions) {
      rows.push({
        label: ACTION_LABELS[action],
        note: 'Press to choose a new button. A button already in use trades places.',
        value() {
          const button = padButtonFor(options, group === 'both' ? 'car' : group, action);
          const node = make('span', 'icon icon-wide', padButtonName(input.padType, button));
          node.style.setProperty('--tint', padButtonTint(input.padType, button));
          return node;
        },
        press: () => capture((button) => {
          if (button < 0) return;
          preset = -1;
          rebindPad(options.pad, group, action, layoutButton(options, button));
          saveOptions(options);
          changed();
        }, ACTION_LABELS[action]),
      });
    }
  }
  for (const name of MOTION_CONTEXTS) {
    rows.push({ heading: name.toUpperCase() });
    rows.push({ label: 'Separate ' + name + ' layout', value: () => options.motionLayouts[name] ? 'On' : 'Inherit',
      press() {
        options.motionLayouts[name] = options.motionLayouts[name] ? null : mergePadBindings(options.pad);
        saveOptions(options); changed();
      } });
    for (const [group, , actions] of LAYOUT) for (const action of actions) rows.push({
      label: group + ' · ' + ACTION_LABELS[action],
      value: () => padButtonName(input.padType,
        layoutButton(options, (options.motionLayouts[name] ?? options.pad)[group][action])),
      press: () => capture(button => {
        const layout = options.motionLayouts[name] ??= mergePadBindings(options.pad);
        rebindPad(layout, group, action, layoutButton(options, button));
        saveOptions(options); changed();
      }, name + ' ' + action),
    });
  }
  for (const [group, layout] of Object.entries(options.contexts)) {
    rows.push({ heading: group.toUpperCase() });
    for (const action of Object.keys(layout)) rows.push({
      label: CONTEXT_LABELS[action],
      value: () => padButtonName(input.padType, layout[action]),
      note: 'Navigation buttons and editor zoom triggers remain reserved.',
      press: () => capture((button) => {
        if (!rebindContext(options.contexts, group, action, button)) return;
        saveOptions(options);
        changed();
      }, CONTEXT_LABELS[action]),
    });
  }
  return rows;
}
