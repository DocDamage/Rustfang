// Device and raw-mapping calibration accessible from the pause menu with either input method.
import { cleanCalibration, RANGE, axisValue } from '../core/input/calibration.js';
import { mergePadBindings } from '../core/input/bindings.js';
import { padButtonName } from '../core/input/pad-type.js';
import { saveOptions } from '../core/input/options.js';

export function controllerRows(input, changed) {
  const { pad, options } = input;
  const profile = () => pad.calibration;
  const save = () => { saveOptions(options); changed(); };
  const row = (label, value, adjust, note) => ({ label, value, adjust, note });
  const number = (key, label, step = 0.01) => row(label,
    () => profile()[key].toFixed(2), (by) => {
      if (!pad.connected) return;
      const [lo, hi] = RANGE[key];
      const c = profile();
      c[key] = Math.max(lo, Math.min(hi, Math.round((c[key] + by * step) * 100) / 100));
      c.triggerRelease = Math.min(c.triggerRelease, c.triggerPress - 0.02);
      save();
    });
  const toggle = (key, label) => ({
    label, value: () => profile()[key] ? 'On' : 'Off',
    press() {
      if (!pad.connected) return;
      profile()[key] = !profile()[key];
      pad.neutral = true;
      save();
    },
  });
  const index = (name, i, label, count) => row(label, () => String(profile()[name][i]), (by) => {
    if (!pad.connected) return;
    const max = Math.min(32, count());
    if (!max) return;
    const values = profile()[name];
    const previous = values[i];
    const next = Math.max(-1, Math.min(max - 1, previous + by));
    if (next >= 0 && name !== 'triggerAxes') {
      const other = values.indexOf(next);
      if (other >= 0 && other !== i) values[other] = previous;
    }
    values[i] = next;
    pad.neutral = true;
    save();
  }, 'Raw hardware index. -1 disables this input.');
  return [
    { heading: 'DEVICE' },
    row('Active controller', () => pad.device?.id ?? 'Not connected', (by) => {
      if (!pad.devices.length || pad.locked) return;
      const at = pad.devices.findIndex((d) => d.index === pad.index);
      pad.preferred = pad.devices[(at + by + pad.devices.length) % pad.devices.length].index;
      changed();
    }, 'Select which connected device controls the player.'),
    { label: 'Raw buttons', live: true,
      value: () => pad.device?.buttons.map((b, i) => b.pressed ? i : null).filter((i) => i !== null).join(', ')
        || 'None' },
    { label: 'Raw axes', live: true,
      value: () => Array.from(pad.device?.axes ?? [], (v, i) => i + ':' + v.toFixed(2)).join(' ') || '—' },
    { label: 'Mapped sticks', live: true,
      value: () => [pad.left.x, pad.left.y, pad.right.x, pad.right.y].map((v) => v.toFixed(2)).join(' / ') },
    { label: 'Native speaker', value: () => pad.device?.speaker ? 'Endpoint ready' : 'Not selected / unavailable' },
    { label: 'Native force feedback', value: () => pad.device?.forceFeedback ? 'Haptic device found' : 'Unavailable' },
    { label: 'Mapping status', live: true, value: () => pad.mapped ? 'Ready' : 'Unmapped / disconnected',
      note: 'Configure raw axes/buttons with keyboard or mouse, then enable custom mapping.' },
    { label: 'Device-specific gameplay buttons',
      value: () => profile().layout ? 'Individual' : 'Shared',
      note: 'Use a separate gameplay layout for this controller. Edit it on Controller buttons.',
      press() {
        if (!pad.connected) return;
        const c = profile();
        if (c.layout) {
          c.layout = null;
          options.pad = options.globalPad;
        } else {
          c.layout = mergePadBindings(options.pad);
          options.pad = c.layout;
        }
        save();
      } },
    toggle('enabled', 'Custom physical mapping'),
    row('Device profile', () => profile().deviceMode, (by) => {
      if (!pad.connected) return;
      const modes = ['gamepad', 'wheel', 'hotas'];
      const c = profile();
      c.deviceMode = modes[(modes.indexOf(c.deviceMode) + by + modes.length) % modes.length];
      if (c.deviceMode !== 'gamepad') c.enabled = true;
      pad.neutral = true;
      save();
    }, 'Wheel: steering axis only; HOTAS: map stick, look, throttle and buttons manually.'),
    { label: 'Center sticks', note: 'Release both sticks and press to compensate for resting drift.',
      press() {
        if (!pad.device) return;
        const c = profile();
        for (const [i, key] of ['leftX', 'leftY', 'rightX', 'rightY'].entries()) {
          c[key] = Math.max(-0.4, Math.min(0.4, axisValue(pad.device.axes[c.enabled ? c.axes[i] : i])));
        }
        pad.neutral = true;
        save();
      } },
    { label: 'Reset device calibration', press() {
      if (!pad.connected) return;
      Object.assign(profile(), cleanCalibration());
      options.pad = options.globalPad;
      pad.neutral = true;
      save();
    } },
    { heading: 'STICK RESPONSE' },
    ...['left', 'right'].flatMap((side) => [
      number(side + 'Inner', side + ' inner deadzone'),
      number(side + 'Outer', side + ' outer deadzone'),
      number(side + 'Anti', side + ' anti-deadzone'),
      number(side + 'Curve', side + ' response exponent', 0.1),
      toggle('invert' + (side === 'left' ? 'Left' : 'Right') + 'X', side + ' horizontal inversion'),
      toggle('invert' + (side === 'left' ? 'Left' : 'Right') + 'Y', side + ' vertical inversion'),
    ]),
    { heading: 'TRIGGERS' },
    number('triggerDeadzone', 'Trigger deadzone'),
    number('triggerPress', 'Trigger press threshold'),
    number('triggerRelease', 'Trigger release threshold'),
    { heading: 'RAW AXES (CUSTOM MAPPING)' },
    ...['Left X', 'Left Y', 'Right X', 'Right Y'].map((label, i) =>
      index('axes', i, label, () => pad.device?.axes.length ?? 0)),
    ...['Left trigger', 'Right trigger'].flatMap((label, i) => [
      index('triggerAxes', i, label + ' axis', () => pad.device?.axes.length ?? 0),
      row(label + ' resting value', () => String(profile().triggerRest[i]), (by) => {
        if (!pad.connected) return;
        const c = profile();
        c.triggerRest[i] = Math.max(-1, Math.min(1, c.triggerRest[i] + by));
        save();
      }),
    ]),
    { heading: 'RAW BUTTONS (CUSTOM MAPPING)' },
    ...Array.from({ length: 32 }, (_, i) =>
      index('buttons', i, padButtonName(input.padType, i), () => pad.device?.buttons.length ?? 0)),
  ];
}
