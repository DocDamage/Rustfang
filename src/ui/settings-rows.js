// The rows of the settings and button layout pages.
import { ACTION_LABELS } from '../core/input/actions.js';
import { PRESETS, presetBindings, rebindPad } from '../core/input/bindings.js';
import { CONTEXT_LABELS, rebindContext } from '../core/input/context-bindings.js';
import { layoutButton, padButtonFor } from '../core/input/map-pad.js';
import { PAD_TYPES, padButtonName, padButtonTint } from '../core/input/pad-type.js';
import { GORE_CHOICES, resetOptions, saveOptions } from '../core/input/options.js';
import { MOTION_CONTEXTS } from '../core/input/motion-layout.js';
import { mergePadBindings } from '../core/input/bindings.js';
import { make } from './dom.js';

const ICON_NAMES = { auto: 'Automatic', xbox: 'Xbox', playstation: 'PlayStation', nintendo: 'Nintendo',
  generic: 'Numbered' };
const ICON_CHOICES = ['auto', ...PAD_TYPES];
const GORE_NAMES = { full: 'Full', reduced: 'Reduced', confetti: 'Confetti' };

// The actions that do something in this stage.
const LAYOUT = [
  ['both', 'BOTH FORMS', ['transform', 'jump', 'shield', 'horn', 'taunt', 'board', 'pause',
    'super', 'weaponPrev', 'weaponNext']],
  ['car', 'CAR', ['throttle', 'brake', 'boost', 'lookBack', 'gun', 'fire']],
  ['robot', 'ROBOT', ['light', 'heavy', 'dash', 'aim', 'turnAround', 'gun']],
];

export function settingsRows(options, changed) {
  const save = () => {
    saveOptions(options);
    changed();
  };
  const toggle = (key, label, on, off, note) => {
    const flip = () => {
      options[key] = !options[key];
      save();
    };
    return { label, note, value: () => (options[key] ? on : off), press: flip, adjust: flip };
  };
  const slider = (key, label, least = 0.4, most = 2) => ({
    label,
    value: () => `${Math.round(options[key] * 100)}%`,
    adjust(direction) {
      options[key] = Math.min(most, Math.max(least, Math.round((options[key] + direction * 0.1) * 10) / 10));
      save();
    },
  });
  const choice = (key, label, choices, names, note) => {
    const step = (direction) => {
      options[key] = choices[(choices.indexOf(options[key]) + direction + choices.length) % choices.length];
      save();
    };
    return { label, note, value: () => names[options[key]], press: () => step(1), adjust: step };
  };
  return [
    slider('volume', 'Volume', 0, 1),
    slider('musicVolume', 'Music', 0, 1),
    slider('effectVolume', 'Sound effects', 0, 1),
    choice('gore', 'Gore', GORE_CHOICES, GORE_NAMES, 'Confetti turns every drop into paper.'),
    toggle('flashes', 'Impact flashes', 'On', 'Off', 'Black, white and red frames on the biggest hits.'),
    choice('icons', 'Button icons', ICON_CHOICES, ICON_NAMES, 'Automatic matches the controller in your hands.'),
    toggle('stickSwap', 'Sticks', 'Swapped', 'Standard', 'Trades the left and right sticks.'),
    toggle('southpaw', 'Shoulders', 'Southpaw', 'Standard', 'Trades the left and right bumpers and triggers.'),
    toggle('invertX', 'Look left and right', 'Inverted', 'Standard'),
    toggle('menuNintendo', 'Nintendo menus', 'A confirms', 'Bottom confirms'),
    toggle('invertY', 'Look up and down', 'Inverted', 'Standard'),
    slider('carSensitivity', 'Car look speed'),
    slider('robotSensitivity', 'Robot look speed'),
    toggle('boostToggle', 'Boost', 'Press to toggle', 'Hold'),
    toggle('aimToggle', 'Aim', 'Press to toggle', 'Hold'),
    toggle('aimAssist', 'Aim assist', 'On', 'Off', 'Soft lock and a slower look over targets.'),
    toggle('lockOn', 'Soft target lock', 'On', 'Off'),
    slider('aimStrength', 'Aim friction strength', 0, 1),
    slider('aimSensitivity', 'Aiming sensitivity', 0.2, 2),
    toggle('cameraRecenter', 'Automatic camera recenter', 'On', 'Off'),
    toggle('weaponWheel', 'Hold next weapon for wheel', 'On', 'Off'),
    toggle('quickWheels', 'Radio and ability wheels', 'On', 'Off'),
    toggle('adaptiveTriggers', 'DualSense trigger resistance', 'On', 'Off'),
    toggle('controllerLED', 'Native controller lights', 'On', 'Off'),
    toggle('controllerSpeaker', 'Controller speaker cues', 'On', 'Off', 'Requires selected native audio endpoint.'),
    slider('speakerVolume', 'Controller speaker volume', 0, 1),
    toggle('wheelFeedback', 'Wheel / HOTAS force feedback', 'On', 'Off', 'Native SDL; calibrated wheel or HOTAS only.'),
    slider('wheelStrength', 'Force feedback intensity', 0, 1),
    toggle('wheelInvert', 'Invert wheel force direction', 'On', 'Off'),
    toggle('gyroAim', 'Native gyro aiming', 'On', 'Off'),
    slider('gyroSensitivity', 'Gyro sensitivity', 0.2, 2),
    { label: 'Local players (next match)', value: () => String(options.localPlayers),
      note: 'Two split-screen players require two connected controllers before starting a match.',
      press() { options.localPlayers = options.localPlayers === 2 ? 1 : 2; save(); },
      adjust() { options.localPlayers = options.localPlayers === 2 ? 1 : 2; save(); } },
    toggle('rumble', 'Rumble', 'On', 'Off'),
    slider('rumbleIntensity', 'Rumble intensity', 0, 1),
    toggle('triggerRumble', 'Trigger vibration', 'On', 'Off'),
    {
      label: 'Restore defaults',
      note: 'Puts every setting and button back.',
      press() {
        resetOptions(options);
        changed();
      },
    },
  ];
}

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
      value: () => padButtonName(input.padType, (options.motionLayouts[name] ?? options.pad)[group][action]),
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
