// Counter-rotating cuts. Both arms stay loose between strokes.
import { RIG } from '../../config/rigs/undertow.js';
import { execution, plunge } from '../../vehicles/polar/kata.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.126, 0], hipRot: [0.037, -0.146, 0], chest: [0.067, 0.104, -0.022], head: [0.041, 0],
  handL: [1.428, -0.884, 0.477], handR: [-1.35, -0.994, 0.442], elbowL: 0.23, elbowR: 0.26,
  footL: [0.55, 0, 0.39, 0], footR: [-0.58, 0, -0.5, 0], plant: 1,
});

const wide = { handL: [2.26, 0.1, 0.09], handR: [-2.04, 0.145, 0.1] };
const cross = { handL: [-0.32, 0.59, 1.193], handR: [0.18, 0.131, 1.04] };
const high = { handL: [1.045, 1.938, 0.67], handR: [-1.196, 1.827, 0.54] };
const press = { handL: [0.528, 0.096, 1.69], handR: [-0.21, 0.422, 1.738] };
const low = { handL: [1.24, -0.666, 0.864], handR: [-1.311, -0.775, 1.066] };

const attacks = strikes(GUARD, {
  jab: [
    { ...wide, chest: [0.06, 0.48, 0.1] },
    { ...press, handR: [-1.54, 0.04, -0.03], chest: [0.2, -0.45, 0] },
    { ...cross, chest: [0.09, -0.75, 0] },
  ],
  straight: [{ ...wide, hip: [0, -0.4, -0.22] }, { ...press, hip: [0, -0.229, 0.56] }, cross],
  uppercut: [
    { ...cross, hip: [0, -0.6, 0], chest: [0.4, -0.52, 0.16] },
    { ...high, handL: [1.29, 0.38, 1.41], chest: [-0.16, 0.451, -0.173] }, wide,
  ],
  sweep: [
    { ...wide, chest: [0.46, -0.74, 0.073] },
    { ...low, handR: [-0.08, -0.639, 1.416], hip: [0.17, -0.438, 0.56], chest: [0.27, 0.566, -0.166] },
    { ...cross, chest: [0.31, 0.72, 0] },
  ],
  fallingSlam: plunge(GUARD, high, press, low),
});

function drift(out, t, n) {
  const wave = n * Math.sin(t * 2.4);
  out[AT.handL + 1] += wave * 0.153;
  out[AT.handR + 1] -= wave * 0.153;
  out[AT.hipRot + 2] -= wave * 0.031;
}

const SHOW_OFF = pose(wide, GUARD);
const HOVER = pose({ ...wide, footL: [0.31, 0.38, -0.195, 0.6], footR: [-0.4, 0.56, 0.279, 0.35], plant: 0 }, GUARD);
const BRACE = pose({ ...cross, hip: [0, -0.36, -0.12] }, GUARD);
export const STYLE = createStyle('undertow', RIG, {
  base: { GUARD, SHOW_OFF, BRACE, HOVER }, attacks, climbBack: 0.174,
  finish: execution([GUARD, BRACE, SHOW_OFF, attacks.uppercut.hit, attacks.straight.hit, attacks.sweep.hit], -0.57),
  gait: { bounce: 0.111, twist: 0.29, lift: 0.87, arms: 0.4, roll: 0.046 },
  idle: { pace: 2.51, bob: 0.049, sway: 0.06, beat: drift },
});
