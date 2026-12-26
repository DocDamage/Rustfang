// Everything a robot can pick up and hit people with.
import { PARTS } from './parts.js';
import { SIGN_PARTS } from './signature.js';

// `size` 1 to 4 is how heavy it is, `hold` how it is carried: over the shoulder like a bat, or overhead. `swing` and
// `toss` are damage, `swings` how many it lasts, `reach` and `wide` where a swing lands, `bulk` how big it is in
// flight, `grip` where the hands go on it, and `solid` its half width, height and half length when it stands.
const club = (size, swing, toss, swings, reach, more = {}) => ({ size, hold: 'club', swing, toss, swings, reach,
  wide: reach * 0.7, bulk: 1.4, grip: 0.9, ...more });
const lift = (size, swing, toss, swings, more = {}) => ({ size, hold: 'lift', swing, toss, swings, reach: 2.7,
  wide: 2.4, bulk: 1.5, grip: 0, ...more });

export const PROPS = {
  lamp: club(2, 14, 20, 4, 5, { grip: 1.6, label: 'lamppost' }),
  sign: club(1, 12, 16, 4, 4, { label: 'sign' }),
  meter: club(1, 10, 12, 4, 3, { grip: 0.35, label: 'parking meter' }),
  aerial: club(1, 10, 13, 3, 3.8, { grip: 0.6, label: 'aerial' }),
  dish: club(1, 11, 14, 3, 3, { grip: 0.5, label: 'dish' }),
  // Off somebody's machine. These mend whoever has lost an arm or a wheel.
  axle: club(2, 14, 20, 5, 3.4, { grip: 0.5, label: 'torn-off axle', spare: true }),
  engine: lift(2, 15, 22, 5, { label: 'engine block', spare: true }),
  door: lift(1, 11, 15, 4, { label: 'torn-off door', spare: true }),
  arm: club(1, 13, 18, 5, 3.6, { grip: 0.5, label: 'torn-off arm', spare: true }),
  wheel: lift(1, 12, 18, 4, { label: 'torn-off wheel', spare: true }),
  bin: lift(1, 10, 12, 3, { label: 'bin' }),
  hydrant: lift(1, 11, 14, 4, { label: 'hydrant' }),
  mailbox: lift(1, 11, 14, 4, { label: 'mailbox' }),
  papers: lift(1, 10, 12, 3, { label: 'paper box' }),
  cone: lift(1, 10, 12, 3, { label: 'cone' }),
  bench: lift(2, 12, 17, 3, { label: 'bench' }),
  crates: lift(2, 11, 15, 3, { label: 'crates' }),
  planter: lift(2, 13, 17, 3, { label: 'planter' }),
  vent: lift(1, 11, 14, 3, { label: 'vent' }),
  cooler: lift(2, 13, 18, 3, { label: 'cooler' }),
  skylight: lift(2, 12, 16, 2, { label: 'skylight' }),
  chunk: lift(3, 15, 25, 3, { reach: 3.2, wide: 3.2, bulk: 2.3, label: 'chunk of wall' }),
  dumpster: lift(3, 15, 25, 4, { reach: 3.2, wide: 3.4, bulk: 2.3, solid: [0.9, 1.5, 1.5], label: 'dumpster' }),
  bus: lift(4, 15, 25, 3, { reach: 3.8, wide: 5.2, bulk: 3.4, solid: [1.3, 3.1, 4.7], label: 'bus' }),
};

// Everything from the garage that can be knocked loose, by its own name.
const LOOSE = {
  front: lift(2, 15, 22, 5), engine: lift(2, 15, 22, 5), wheels: lift(1, 12, 18, 4), armor: lift(1, 12, 16, 4),
  guns: club(1, 13, 17, 5, 3.4, { grip: 0.6 }), junk: club(1, 11, 14, 4, 3, { grip: 0.4 }),
};
for (const [id, { slot, name }] of Object.entries(PARTS)) {
  PROPS[id] = { ...LOOSE[slot], label: name, spare: true, part: id };
}

// Broken off signature parts. They mend that part of their owner's, and anybody can throw them.
const BROKEN = { crest: club(1, 11, 14, 4, 3, { grip: 0.4 }), relic: club(2, 14, 19, 4, 4, { grip: 0.6 }),
  discipline: lift(1, 11, 15, 4) };
for (const [id, { socket, name }] of Object.entries(SIGN_PARTS)) {
  PROPS[id] = { ...BROKEN[socket], label: `broken ${name}`, spare: true, sign: id };
}

export const HEAVY = 3; // things this size and up are large: they burst when they land and break walls open

export const PROP = {
  reach: 3.6, // how far a robot can reach for something, measured to its edge
  high: 3, // and how far above or below its feet
  gravity: 34,
  bounce: 0.42,
  back: 16, // seconds until something knocked over stands up again, once nobody is near
  rebuilt: 34, // and until something broken does
  far: 42,
  spare: 26, // most loose lumps of wall and torn-off parts at once
  lasts: 45, // seconds a spare lies about
  slow: 0.1, // running speed lost for each size carried, less for heavy robots
  tossSpeed: 46,
  tossGravity: 26,
  tossRange: 46, // how far a throw looks for somebody to aim at
  tossKnock: [30, 9],
  bigKnock: [40, 12],
  swingKnock: [20, 7],
  bigSwingKnock: [32, 11],
  through: 0.55, // speed a large thing keeps after flattening somebody
  shunt: 14, // slowest crash that sends something solid flying
  shuntKeep: 0.8, // speed a car keeps after that
  kick: 34, // what a robot too small to lift something gives it instead
  damage: [7, 30], // to buildings, small and large
};

// Holding on to somebody's car.
export const GRAB = {
  reach: 4.4, // to its middle
  cone: 0.1, // how far round to the side still counts
  time: 1.4, // longest hold
  mash: 5, // presses of flip to break free
  daze: 0.75, // seconds the holder is left reeling
  safe: 5, // seconds before the same fighter can be grabbed again
  harm: 10, // to whoever is swung, and whoever they are swung into
  again: 3, // to whoever is swung, after the first time
  knock: [22, 8],
  throwKnock: [44, 9],
  burst: 15, // speed the two fly apart
};
