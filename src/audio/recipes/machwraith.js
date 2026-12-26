import { drive, finish, hiss, sheet, tone } from '../synth/kit.js';

function twin(from, to, time, air, rise = 0.08) {
  return (rng) => {
    const out = sheet(time);
    for (const k of [1, 1.05]) {
      tone(out, { from: from * k, to: to * k, time, gain: 0.42, wave: 'saw', rise, wobble: [54, 0.025] });
      hiss(out, rng, { from: from * 5, to: to * 5, time, width: 0.55, gain: air, rise });
    }
    return finish(drive(out, 1.65), 0.75);
  };
}

export const MACHWRAITH = {
  machSpool: twin(88, 550, 0.7, 0.55, 0.23),
  machPass: twin(730, 56, 0.52, 1.2),
  machWash: twin(120, 280, 0.63, 2.2),
  machLance: twin(1070, 154, 0.36, 0.24),
  machHorn: twin(315, 340, 0.8, 0.12),
  machHeat() {
    const out = sheet(0.6);
    for (const at of [0, 0.16, 0.32]) tone(out, { from: 710, to: 580, at, time: 0.12, gain: 1, wave: 'tri' });
    return finish(out, 0.7);
  },
};
