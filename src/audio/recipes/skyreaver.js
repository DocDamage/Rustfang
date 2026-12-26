import { drive, finish, hiss, sheet, tone } from '../synth/kit.js';

function engine(from, to, time, grit, rise = 0.04) {
  return (rng) => {
    const out = sheet(time + 0.08);
    for (const k of [1, 1.009, 2.03]) {
      tone(out, { from: from * k, to: to * k, gain: 0.38, time, rise, wave: 'tri', wobble: [26, 0.02] });
    }
    hiss(out, rng, { from: from * 4, to: to * 4, gain: grit, time, width: 0.32, rise });
    return finish(drive(out, 1.4), 0.75);
  };
}

export const SKYREAVER = {
  turbine: engine(440, 740, 0.78, 0.85, 0.16),
  plasma1: engine(990, 96, 0.21, 0.28),
  plasma2: engine(1160, 118, 0.24, 0.23),
  plasmaCharge: engine(130, 980, 0.33, 0.42, 0.16),
  wingCut: engine(1750, 540, 0.21, 1.6),
  skyDive: engine(1550, 75, 0.58, 1.1),
  skyMissile: engine(200, 955, 0.4, 1.5),
  skyBeam: engine(148, 95, 0.52, 0.8),
  skyThud: engine(125, 30, 0.7, 1.4),
  skyHorn: engine(280, 480, 0.8, 0.12),
  lockTone() {
    const out = sheet(0.37);
    for (const at of [0, 0.1, 0.2]) tone(out, { at, from: 1060, to: 1230, gain: 1, time: 0.075 });
    return finish(out, 0.7);
  },
};
