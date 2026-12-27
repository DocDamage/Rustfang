// Hellblock as his turnaround sheet draws him: long shins, short heavy arms, and a car's nose for a chest.
import { arm, makeRig } from '../../config/rigs/make-rig.js';
import { lathe, rod, tube } from '../../parts/pieces.js';
import { adaptPose } from '../../robots/adapt.js';
import { brandish, SIGN_POSES, TWO_HANDED, TWO_HANDED_SHOW, wieldClub,
} from '../../robots/hellblock/signature-poses.js';
import { createStyle } from '../../robots/styles/style.js';

const rig = makeRig({
  hipHeight: 2.54, hipJoint: [0.48, -0.04, 0], waist: 0.24, chestRise: 0.44, neck: [0, 0.99, 0.1],
  thigh: 1, calf: 1.25, ankle: 0.4, centre: 2.35,
  arms: { L: arm([0.99, 0.38, 0], 0.72, 0.84), R: arm([-0.99, 0.38, 0], 0.72, 0.84) },
});
/** Poses written for the older body, fitted to this one. */
const refit = (write) => (out, s, f) => {
  const rate = write(out, s, f);
  adaptPose(out, rig, out);
  return rate;
};

export const style = createStyle('hellblock', rig, {
  base: { GUARD: adaptPose(TWO_HANDED, rig), SHOW_OFF: adaptPose(TWO_HANDED_SHOW, rig) },
  idle: { pace: 4.2, beat: brandish },
  signs: Object.fromEntries(Object.entries(SIGN_POSES).map(([name, write]) => [name, refit(write)])), wields: wieldClub,
});

export const colors = {
  body: { hex: 0xfa6f1c, shine: 0.25, wear: 0.55, skin: 'scuffs' },
  shade: { hex: 0xc14b14, shine: 0.2, wear: 0.65, skin: 'scuffs' },
  steel: { hex: 0x94897f, shine: 0.35, wear: 0.7, skin: 'machined' },
  iron: { hex: 0x5b5450, shine: 0.25, wear: 0.7, skin: 'cast' },
  dark: { hex: 0x2d282b, shine: 0.1, wear: 0.4, skin: 'works' },
  chrome: { hex: 0xc3b9ad, shine: 0.7, wear: 0.5, skin: 'polish' },
  lamp: { hex: 0xfff3d6 }, tail: { hex: 0xff3a1e },
};

const OUT = Math.PI / 2;
/** One length of the slim horns his helmet has on the sheet. */
const horn = (to, thick, thin) => [0, 1, 2].map((i) => {
  const at = (k) => to.map((v) => (v * k) / 3);
  return tube('body', [at(i), at(i + 1.08)], thick + ((thin - thick) * (i + 0.5)) / 3, { sides: 7 });
});
const EAR = lathe('iron', [[0, 0.05], [0.07, 0.045], [0.09, 0.01], [0.09, -0.04], [0, -0.04]], 'x', [0, 0, 0],
  { sides: 14 });

/** What the garage bolts on, and where. `signs` changes signature pieces to suit this body: `extra` adds to their shape
    and null leaves one off. */
export const mounts = {
  front: {
    k: 1,
    car: { inner: { p: [0.21, 0.46, 2.66], r: [0, 0.06, 0] }, outer: { p: [0.63, 0.46, 2.6], r: [0, 0.24, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.56, 0.1], r: [OUT, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.34, -0.2, 0], r: [0, OUT, 0] } },
    },
  },
  engine: {
    delay: 0.17, k: 1, car: { p: [0, 1.05, 1.3] }, bone: 'chest', bot: { p: [0, 0.1, -0.78], r: [-OUT, 0, 0] },
    hides: ['blower', 'intake', 'cylinders'],
  },
  wheels: { frontWheel: { w: 0.36 }, rearWheel: { w: 0.4 } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.7, 0.82, 0.2],
  guns: { car: { p: [0.72, 1.24, 1.15] }, bone: 'chest', bot: { p: [0.86, 1.17, -0.06], r: [0, 0, -0.2] } },
  junk: { car: { p: [0, 1.8, -0.35] }, bone: 'head', bot: { p: [0, 0.6, -0.02] } },
  panels: [
    { on: 'door', p: [0.085, -0.02, 0], r: [0, OUT, 0], w: 1.12, h: 0.52 },
    { on: 'fenderFront', p: [0.12, 0.66, 0], r: [-0.3, OUT, 0], w: 0.9, h: 0.22 },
    { on: 'quarter', p: [0.13, 0.67, 0], r: [-0.3, OUT, 0], w: 0.9, h: 0.24 },
    { on: 'hood', p: [0.16, 0.03, 0.06], r: [-OUT + 0.14, 0, 0], w: 0.36, h: 0.86 },
    { on: 'spoiler', p: [0, 0.35, -0.1], r: [-OUT + 0.27, 0, 0], w: 1.7, h: 0.36, single: true },
  ],
  skins: [
    { on: 'door', c: [-0.02, -0.02, 0], s: [0.07, 0.38, 0.63], flat: 0 },
    { on: 'fenderFront', c: [0.01, 0.5, 0], s: [0.07, 0.24, 0.62], flat: 0 },
    { on: 'quarter', c: [0.01, 0.52, 0], s: [0.07, 0.24, 0.62], flat: 0 },
    { on: 'hood', c: [0, -0.02, 0.03], s: [0.37, 0.06, 0.54], flat: 1 },
  ],
  decals: [
    { on: 'hood', p: [0.17, 0.045, 0.1], r: [-OUT + 0.14, 0, 0], w: 0.34, h: 0.5 },
    { on: 'door', p: [0.075, 0.02, 0.02], r: [0, OUT, 0], w: 0.44, h: 0.44 },
  ],
  signs: {
    sode: null, skirtPlate: null,
    hornRoot: { shape: [EAR, horn([0.05, 0.17, -0.035], 0.058, 0.05)],
      car: { p: [0.3, 0.72, 1.6], r: [1.42, 0, 0] },
      bot: { p: [0.265, 0.22, 0] },
      work: { car: { p: [0.34, 1.12, 2.3], r: [1.62, -0.12, 0] },
        bot: { p: [0.265, 0.24, 0.06], r: [1.15, -0.1, 0] } } },
    hornMiddle: { shape: horn([0.045, 0.19, -0.055], 0.05, 0.034), at: { p: [0.05, 0.165, -0.034] } },
    hornFork: { shape: horn([0.02, 0.24, -0.095], 0.034, 0.006), at: { p: [0.044, 0.185, -0.054] },
      work: { at: { p: [0.044, 0.185, -0.054], r: [0.3, 0, 0] } } },
    hornStump: { at: { p: [0.05, 0.17, -0.035], r: [0, 0, -0.25] } },
    clubHandle: { car: { p: [1.13, 0.31, 0.12], r: [-OUT, 0, 0] }, bot: { p: [0.12, 0.3, -0.98], r: [0, 0, 0.62] } },
    // The head slides half a metre up the handle, and this is what it slides on.
    clubHead: { extra: [rod('chrome', [0.042, 0.042, 0.56, 'y', 12], [0, -0.26, 0])] },
    clubClamp: { car: { p: [1.04, 0.33, 0.1] }, bot: { p: [0.1, 0.2, -0.88], r: [0, OUT, 0] } },
    hipLock: { car: { p: [0.6, 0.85, -1.85], r: [0, 0, 0.5] }, bot: { p: [0.72, 0.1, -0.08], r: [0, 0, 0.12] } },
    heelLock: { car: { p: [0.62, 0.6, -1.95] }, bot: { p: [0, 0.2, -0.5] } },
    dojoRope: { car: { p: [0, 0.74, -1.95], r: [0, Math.PI, 0] }, bot: { p: [0, 0.26, 0.24] } },
  },
};
