// One set of headbutts, shoulder charges and kicks for whoever has an arm missing. Each fighter throws them in their
// own way: how deep they bow, how far they twist, how high the foot goes, and whether they spin into it.
import { adaptPose } from './adapt.js';
import { AT, copyPose, createPose, pose } from './pose.js';
import { nightly } from '../config/nightmares.js';

const PLAIN = { bow: 1, twist: 1, high: 1, belly: 0, spin: 0 };
const MANNERS = {
  ...nightly((row) => ({ ...PLAIN, ...row.manner })),
  'punchline': { bow: 1.12, twist: 0.74, high: 1, belly: 0, spin: 1 },
  'highwire': { bow: 0.82, twist: 0.6, high: 1, belly: 0, spin: 1 },
  'till': { bow: 0.86, twist: 0.86, high: 1, belly: 0, spin: -1 },
  'earthmover': { bow: 1.48, twist: 0.86, high: 1, belly: 0, spin: -1 },
  'railreaper': { bow: 1.15, twist: 0.66, high: 1, belly: 0, spin: 1 },
  'frostbite': { bow: 1.17, twist: 0.72, high: 1, belly: 0, spin: -1 },
  'backdraft': { bow: 1.35, twist: 0.78, high: 1, belly: 0, spin: 1 },
  'skyhook': { bow: 1, twist: 0.66, high: 1, belly: 0, spin: -1 },
  'undertow': { bow: 1.06, twist: 0.64, high: 1, belly: 0, spin: 1 },
  'lowblow': { bow: 0.84, twist: 0.48, high: 1, belly: 0, spin: -1 },
  'graveworm': { bow: 1.44, twist: 0.82, high: 1, belly: 0, spin: 1 },
  'iron-tithe': { bow: 1.38, twist: 0.8, high: 1, belly: 0, spin: -1 },
  'prismwrit': { bow: 0.88, twist: 0.54, high: 1, belly: 0, spin: 1 },
  hellblock: PLAIN,
  sawtooth: { bow: 1.15, twist: 1.2, high: 1.3, belly: 0, spin: 1 }, // all speed, and he shows off
  pallbearer: { bow: 1.35, twist: 0.7, high: 0.9, belly: 0, spin: 0 }, // a very deep bow
  gallows: { bow: 0.9, twist: 1.3, high: 0.75, belly: 0, spin: 0 }, // stamps
  guttermaw: { bow: 0.8, twist: 0.8, high: 0.6, belly: 0.5, spin: 0 }, // already bent double
  greasetrap: { bow: 0.75, twist: 0.45, high: 0.55, belly: 1, spin: 0 }, // leads with the stomach
  machwraith: { bow: 0.8, twist: 1.6, high: 1.35, belly: 0, spin: 1 },
  warbringer: { bow: 0.64, twist: 0.91, high: 0.6, belly: 0.1, spin: 0 },
  tombhaul: { bow: 0.85, twist: 1.25, high: 0.7, belly: 0, spin: 0 }, // shoulders first
  skidrift: { bow: 1.05, twist: 1.3, high: 1.35, belly: 0, spin: 1 }, // heels first, and once round for the look of it
  skyreaver: { bow: 1.1, twist: 0.9, high: 1.45, belly: 0, spin: 1 }, // long legs, and would rather not touch anybody
  blacktop: { bow: 0.8, twist: 0.9, high: 1.1, belly: 0, spin: 1 }, // economical, even now
};

// What the body does. Hands stay where the fighter's own guard has them, except for `swing`, which moves both back.
const blows = ({ bow, twist, high, belly, spin }) => ({
  headbutt: {
    wind: [{ hip: [0, -0.3, -0.28], hipRot: [-0.16, 0, 0], chest: [-0.5 * bow, 0, 0], head: [-0.65 * bow, 0] }, 0.2],
    hit: [{ hip: [0, -0.4, 0.62], hipRot: [0.3 * bow, 0, 0], chest: [0.78 * bow, 0, 0], head: [0.5, 0] }, -0.6],
    follow: [{ hip: [0, -0.5, 0.5], hipRot: [0.26 * bow, 0, 0], chest: [0.92 * bow, 0, 0], head: [0.3, 0] }, -0.5],
  },
  shoulder: {
    wind: [{ hip: [0, -0.55, -0.35], hipRot: [0.12, 0.5 * twist, 0.06], chest: [0.3, 0.45 * twist, 0.1],
      head: [0, -0.4], jetL: 0.3, jetR: 0.5 }, 0.1],
    hit: [{ hip: [0, -0.35, 0.95], hipRot: [0.24 - belly * 0.35, -0.75 * twist, -0.1],
      chest: [0.32 - belly * 0.85, -0.65 * twist, -0.28 * (1 - belly)], head: [0.05, 0.75 * twist],
      jetL: 1.3, jetR: 1.3 }, -0.45],
    follow: [{ hip: [0, -0.45, 0.8], hipRot: [0.2 - belly * 0.2, -0.95 * twist, -0.08],
      chest: [0.35 - belly * 0.6, -0.75 * twist, -0.2], head: [0.1, 0.8 * twist] }, -0.3],
  },
  kick: {
    wind: [{ hip: [0.08, -0.12, -0.15], hipRot: [-0.1, -0.35 * twist, 0.06], chest: [0.16, 0.2, 0], head: [0.05, 0.1],
      footL: [0.42, 0, 0, 0], footR: [-0.36, 0.8 * high, 0.35, 0.9], plant: 0, spin: [0, spin * -1.4, 0] }, 0],
    hit: [{ hip: [0.08, -0.05, 0.3], hipRot: [-0.42, 0.25 * twist, 0.08], chest: [-0.2, -0.15, 0], head: [0.3, 0],
      footL: [0.42, 0, -0.1, 0], footR: [-0.16, 1.6 * high, 1.85, -0.9], plant: 0, spin: [0, 0, 0], jetR: 0.8 },
        -0.35],
    follow: [{ hip: [0.04, -0.3, 0.32], hipRot: [0.05, 0.2 * twist, 0.02], chest: [0.2, 0, 0], head: [0.1, 0],
      footL: [0.42, 0, -0.15, 0], footR: [-0.34, 0.15, 0.95, 0.1], plant: 0 }, -0.1],
  },
});

/** The three of them, thrown by this fighter from `guard`. */
export function maimedPoses(id, rig, guard) {
  const made = {};
  for (const [name, blow] of Object.entries(blows(MANNERS[id]))) {
    made[name] = {};
    for (const [when, [fields, swing]] of Object.entries(blow)) {
      const own = copyPose(createPose(), adaptPose(pose({ footL: [0.56, 0, 0.42, 0], footR: [-0.6, 0, -0.42, 0],
        plant: 1, ...fields }), rig));
      for (const at of [AT.handL, AT.handR]) {
        for (let i = 0; i < 3; i++) own[at + i] = guard[at + i];
        own[at + 2] += swing;
      }
      own[AT.elbowL] = guard[AT.elbowL];
      own[AT.elbowR] = guard[AT.elbowR] + 0.3;
      made[name][when] = own;
    }
  }
  return made;
}

/** Every other step falls short: the leg on the side of the missing wheel will not take the weight. */
export function limp(out, side, stride, pace, legs) {
  const down = Math.max(0, Math.sin((stride + (side > 0 ? 0 : 0.5)) * Math.PI * 2)) * pace;
  out[AT.hip] += side * 0.16 * down * legs;
  out[AT.hip + 1] -= (0.1 * pace + 0.3 * down) * legs;
  out[AT.hipRot + 2] -= side * 0.2 * down;
  out[AT.chest] += 0.1 * down;
  out[AT.chest + 2] += side * 0.24 * down;
  out[AT.head + 1] -= side * 0.1 * down;
}
