import { drive, finish, hiss, sheet, tone } from '../synth/kit.js';

// Separate pressure, pitch and decay for each mechanical voice.
function pulse(from, to, time, air, beats = 0) {
  return (rng) => {
    const out = sheet(time);
    tone(out, { from, to, time, gain: 1, rise: 0.004, wave: 'saw', curve: 1.7 });
    hiss(out, rng, { from: air, to: air / 5, time, gain: 1.3, width: 0.65, rise: 0.005, curve: 2, beats });
    return finish(drive(out, 2), 0.85);
  };
}

export const BLACKTOP = {
  coupePop: pulse(265, 68, 0.26, 2110, 21),
  bothBarrels: pulse(138, 35, 0.62, 4700, 16),
};
