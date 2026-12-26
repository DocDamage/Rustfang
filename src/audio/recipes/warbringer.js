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

export const WARBRINGER = {
  breech: pulse(490, 100, 0.24, 3700, 13),
  siegeGun: pulse(125, 23, 0.95, 2450),
  incoming: pulse(1750, 510, 0.56, 4300),
  treads: pulse(84, 61, 0.32, 1150, 23),
  coax1: pulse(247, 52, 0.16, 2800),
  coax2: pulse(214, 68, 0.14, 3300),
  plating: pulse(640, 235, 0.27, 5600),
  orders: pulse(210, 350, 0.49, 920, 9),
};
