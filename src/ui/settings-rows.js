// Each chapter owns its reset and writes changes as the player makes them.
import { DIAL } from '../config/radio.js';
import { ALBUMS } from '../config/albums.js';
import { ACTION_LABELS } from '../core/input/actions.js';
import { defaultPadBindings, PAD_BINDINGS, rebindPad } from '../core/input/bindings.js';
import { bindKey, KEYS, restoreKeys } from '../core/input/keys.js';
import { layoutButton, padButtonFor } from '../core/input/map-pad.js';
import { keyName, padButtonName } from '../core/input/pad-type.js';
import { CHOICES, DEFAULTS, HUD_PARTS, LIMITS, saveOptions } from '../core/input/options.js';

const chapters = {
  Game: { aimAssist: 'Aim assist', cameraDistance: 'Camera distance', hints: 'Control hints' },
  Controls: { icons: 'Controller icons', deadzone: 'Stick deadzone', curve: 'Response curve',
    carSensitivity: 'Car sensitivity', robotSensitivity: 'Robot sensitivity', stickSwap: 'Swap sticks',
    southpaw: 'Southpaw triggers', invertY: 'Invert look', boostToggle: 'Toggle boost', aimToggle: 'Toggle aim',
    triggerPress: 'Trigger pressure', holdUltimate: 'Hold Super for Ultimate', rumble: 'Rumble' },
  Video: { quality: 'Quality', resolution: 'Resolution scale', cap: 'Frame cap', outline: 'Ink thickness',
    fov: 'Field of view' },
  Audio: { volume: 'Master', musicVolume: 'Music', album: 'Soundtrack', track: 'Track',
    station: 'Radio', radioVolume: 'Radio level', radioHosts: 'DJ & sponsors',
    effectVolume: 'Effects', voiceVolume: 'Mister Till' },
  Gore: { gore: 'Gore' },
  Comfort: { reducedMotion: 'Reduce motion',
    impactFX: 'Impact effects', comicWords: 'Comic words', comicPanels: 'Finisher panels',
    shake: 'Finisher shake', flashes: 'Finisher flash', blur: 'Boost motion blur',
    palette: 'Colorblind palette', textScale: 'Text size', holdMash: 'Hold instead of mash' },
  HUD: HUD_PARTS,
};
const sizes = [0, 0.75, 1, 1.25, 1.5];
const names = { xbox: 'Xbox', playstation: 'PlayStation', auto: 'Automatic' };
const groups = { both: 'Both forms', move: 'Movement', car: 'Car', robot: 'Robot' };

function valueOf(key, value) {
  if (typeof value === 'boolean') return value ? 'On' : 'Off';
  if (key === 'cap') return value ? value + ' fps' : 'Uncapped';
  if (key === 'fov') return value + '°';
  if (typeof value === 'string') return names[value] ?? value[0].toUpperCase() + value.slice(1);
  return Math.round(value * 100) + '%';
}

export function settingsPages(input, act, nav, level) {
  const { options } = input;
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
      note: key === 'station' ? 'Hold the radio key or the taunt button to tune during play. Off restores the score.'
        : key === 'radioHosts' ? 'Station links and fictional ads use a local English voice when available.'
        : key === 'holdUltimate' ? 'Hold Super for half a second to use an Ultimate. Tap for a Super.'
        : key === 'triggerPress' ? 'Lower values let a lighter trigger pull activate a button.'
        : key === 'impactFX' ? 'Adjust hit sparks, shock rings and stars. Zero hides them. Damage stays the same.'
        : key === 'comicPanels' ? 'Frame finishers as a comic strip. Reduce motion keeps the regular view.'
        : key === 'comicWords' ? 'Show sound effects as comic lettering when impact effects are enabled.'
        : key === 'reducedMotion' ? 'Stops camera shake, speed zoom, boost blur, speed lines and impact flashes.'
        : key === 'track' ? 'Automatic follows the action. Choose a number to loop that song.'
        : key === 'voiceVolume' ? 'Uses a local English voice when available. Captions always stay on.' : '',
      adjust(dir) {
        const old = source[key];
        if (choices) source[key] = choices[(choices.indexOf(old) + dir + choices.length) % choices.length];
        else if (typeof old === 'boolean') source[key] = !old;
        else source[key] = Math.max(lo, Math.min(hi, Math.round((old + dir * step) * 100) / 100));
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
      if (name === 'Controls') rows.unshift(link('Keyboard and mouse'), link('Controller buttons'));
      rows.push(reset(() => {
        if (name === 'Game') act.rounds.setLevel(1);
        for (const key in chapter) {
          if (hud) options.hud[key] = key === 'performance' ? 0 : 1;
          else options[key] = DEFAULTS[key];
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
  pages['Controller buttons'] = () => {
    const rows = [];
    for (const [group, actions] of Object.entries(PAD_BINDINGS)) {
      rows.push({ heading: groups[group] });
      for (const id of Object.keys(actions)) {
        const label = ACTION_LABELS[id];
        rows.push({ label, value: () => padButtonName(input.padType, padButtonFor(options, group, id)),
          note: 'Press a new button to swap it with this one. Combination moves follow their buttons.',
          press: () => nav.capture((button) => {
            rebindPad(options.pad, group, id, layoutButton(options, button));
            save();
          }, label) });
      }
    }
    rows.push(reset(() => { options.pad = defaultPadBindings(); }), back);
    return { title: 'CONTROLLER BUTTONS', rows };
  };
  return pages;
}
