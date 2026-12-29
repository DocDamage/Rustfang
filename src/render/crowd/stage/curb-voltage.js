// Curb Voltage: plugged into a lamp post, and the lamp post has never been so happy.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, kneel, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, sings, slung, stays, swings } from './common.js';
import { seated } from './drums.js';

// Drumhead and cymbal contact centers in the curb-kit model's local coordinates.
export const BRICK_KIT = {
  snare: [.44, .861, -.12], tom: [.18, .951, .1], low: [-.18, .951, .1],
  floor: [-.5, .836, -.08], hat: [.78, .96, -.22], crash: [-.62, 1.33, .12],
};
const KIT_FORWARD = .62;
const STICK_TIP = .365;

function samplerHit(p, q, rig, make) {
  const stroke = hit(q, .5);
  const column = Math.round(q.beat * 2) % 2;
  const tap = [.02 + column * .066, 1.035 + .18 * (1 - stroke), .046];
  const c = Math.cos(p.turn), s = Math.sin(p.turn);
  const x = rig.x + tap[0] * c - tap[2] * s;
  const y = rig.y + tap[1];
  const z = rig.z + tap[0] * s + tap[2] * c;
  const from = p.hands[L];
  hand(p, L, mix(from.x, x - .039, make), mix(from.y, y + .097, make),
    mix(from.z, z - .103, make), .27, -.28);
  if (make > .9) {
    rig.pick = tap;
    rig.pickBy = L;
  }
}

function jinxGuitar(p, placement) {
  const size = .81;
  neck(p, 'curb-guitar', { ...placement, size, along: -.03, fretGrip: true });
  const guitar = p.tools[p.count - 1];
  guitar.left /= size;
  guitar.ry = -.22;
  // Pick across the six strings near the bridge. Lead with the wrist to clear the guitar's raised side.
  guitar.pick = [placement.pick / size, -.032, .044];
  const { x, y, z } = p.hands[R];
  hand(p, R, x - .054, y + .060, z - .034, .62, 3);
  return guitar;
}

function jinxPedal(p, q) {
  const pedal = stays(p, 'curb-pedal', -.20, .435);
  const beat = (q.beat + 4) % 8 - 4;
  const approach = during({ beat: beat + 4 }, 2.8, 4.9, 8);
  if (approach <= 0) return;
  const toeLift = .075 * Math.min(1, Math.abs(beat) * 2.6);
  const { x, y, z } = p.feet[R];
  step(p, R, mix(x, pedal.x + .136, approach),
    mix(y, pedal.y + .079 + toeLift, approach), mix(z, pedal.z - .096, approach));
  p.ankleR = .1 * Math.min(1, Math.abs(beat) * 3) * approach;
}

export const CURB_VOLTAGE = {
  // Gets higher off the ground as the evening goes on.
  'mu-curb-rush': {
    stage(p, q) {
      groove(p, q, 1, 0.5);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      const [jump, make] = [during(q, 4, 11), during(q, 12, 16)];
      p.aside *= 1 - make;
      p.turn = mix(p.turn, 0.34, make);
      const up = Math.abs(Math.sin(q.beat * Math.PI));
      p.rise += up * 0.16 * jump;
      p.drop = 0.05 + (1 - up) * 0.1 * jump;
      const rig = stays(p, 'curb-rig', .36, .395);
      hand(p, R, -.046, 1.46 - p.drop, .198 + .06 * make, .05);
      tool(p, 'curb-mic', R, -.45);
      const pump = hit(q);
      hand(p, L, .36, mix(1.24 + pump * .16, 1.68 + pump * .2, jump) - p.drop,
        mix(.5, .2, jump), .35);
      if (make > 0) samplerHit(p, q, rig, make);
      Object.assign(p, { nod: 0.08 + pump * 0.18, look: mix(p.look, 0.4, make), lean: 0.12 });
      if (make < 0.3) salutes(p, q);
    },
    work(p, t) {
      // The drums are on the pavement, and are played with whichever foot is not busy.
      const q = busk(t, 104, ['cross', 'kick', 'cross', 'snap']);
      const beat = q.beat % 4;
      const stamp = Math.max(0, 1 - Math.abs(beat - 3) * 2.4);
      groove(p, q, 1, 0.4);
      p.aside = 0;
      p.turn *= 0.4;
      tool(p, 'curb-sampler', BODY, 0, 0, 0, -0.12, 0.02, 0.56);
      const shuffle = swings(q, 2);
      step(p, L, 0.05 + shuffle * 0.07, Math.max(0, shuffle) * 0.07, shuffle * 0.14);
      step(p, R, mix(-shuffle * 0.07, 0.0, stamp), mix(Math.max(0, -shuffle) * 0.07, 0.09 + 0.1 * Math.abs(beat - 3),
        stamp), mix(-shuffle * 0.14, 0.52, stamp));
      sings(p, 'curb-mic', { tilt: -0.3 });
      hand(p, L, 0.38 + shuffle * 0.1, 1.26 + hit(q) * 0.14, 0.42, 0.4);
      Object.assign(p, { nod: 0.1 + hit(q) * 0.14, lean: 0.12 - stamp * 0.2, look: swings(q, 8) * 0.3 });
    },
    walk(p, t, beat) {
      // From one hand to the other and back, without looking.
      const u = round(t, 1.3) * 2;
      const [k, way] = [Math.min(1, (u % 1) / 0.7), u < 1 ? 1 : -1];
      hand(p, L, 0.25, 1.1, 0.28, 0.2);
      hand(p, R, -0.25, 1.1, 0.28, 0.2);
      tool(p, 'curb-mic', BODY, 0, 0, way * k * TAU, way * mix(-0.25, 0.25, k), 1.12 + Math.sin(k * Math.PI) * 0.34,
        0.3);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.05, sway: Math.cos(beat) * 0.1, nod: -0.04 });
    },
  },
  // One foot on the ground, one on the pedal, and the ponytail a danger to shipping.
  'mu-curb-jinx': {
    stage(p, q) {
      groove(p, q, -1, 0.4);
      if (Math.abs(p.turn) > 1) p.turn *= 0.4;
      const [thrash, solo] = [during(q, 2, 8), during(q, 9, 15)];
      p.aside *= 0.4;
      jinxPedal(p, q);
      p.drop += .06 + thrash * hit(q) * .065;
      jinxGuitar(p, { at: [-.096, 1.22, .221], up: .38 + solo * .40 + swings(q, 4) * .055,
        far: .51 - solo * swings(q, 1, 0, .13), pick: swings(q, .5) * .027 });
      Object.assign(p, { nod: mix(.08 + hit(q) * .42 * thrash, -.18, solo), lean: mix(.11, -.17, solo),
        tilt: swings(q, 2) * .16 * thrash, sway: p.sway + swings(q, 2) * .053 });
    },
    work(p, t) {
      const q = busk(t, 120, ['snap', 'snap', 'snap', 'snap']);
      const tune = LATER(round(t, 15));
      brace(p, 0.07, 0.1, 0.08);
      tool(p, 'curb-pedal', BODY, 0, 0.2, 0, -0.2, 0, 0.56);
      if (tune > 0.02) kneel(p, tune);
      const guitar = jinxGuitar(p, { at: [-.096, 1.22, .221], up: .43,
        far: .51 - swings(q, 4, 0, .13) * (1 - tune), pick: swings(q, .5) * .027 });
      // It does not sound broken enough yet.
      if (tune > .02) between3(p, tune, [-.2, .16, .52]);
      if (tune > .10) guitar.pick = null;
      Object.assign(p, { nod: mix(0.1 + hit(q) * 0.3, 0.4, tune), lean: 0.12 + 0.3 * tune, tilt: swings(q, 2) * 0.12
        * (1 - tune), look: -0.1 * tune });
    },
    walk(p, t, beat) {
      slung(p, 'curb-guitar', .81);
      hand(p, R, -0.24, 1.0, 0.2, 0.2);
      tool(p, 'curb-pedal', R, -1.2, -.1, .3, -.069, -.017, .014).size = .8;
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.04, sway: Math.cos(beat) * 0.08, tilt: sway(t,
        1.8) * 0.1 });
    },
  },
  // Big hands, small pads, no complaints from either.
  'mu-curb-brick': {
    stage(p, q, house) {
      if (house) {
        seated(p, q, true, 'curb-kit', 'curb-stick', 2, true);
        return;
      }
      brace(p, .11, .16, .02);
      tool(p, 'curb-kit', BODY, 0, 0, 0, 0, 0, KIT_FORWARD);
      const fill = during(q, 5.45, 7.99, 8);
      const snare = Math.min(1, Math.max(0, -1.10 * Math.cos(q.beat * Math.PI) + .08));
      const crash = Math.min(1, 3.3 * during(q, .0, 2.0, 8));
      const left = blendHit(blendHit(BRICK_KIT.hat, BRICK_KIT.snare, snare), BRICK_KIT.tom, fill);
      const right = blendHit(blendHit(BRICK_KIT.floor, BRICK_KIT.crash, crash), BRICK_KIT.low, fill);
      brickDrumStroke(p, L, hit(q, .5), left);
      brickDrumStroke(p, R, mix(hit(q, 1, .25), hit(q, .5, .25), fill), right);
      p.nod = .13 + hit(q) * .24;
      p.lean = .12 + hit(q, 2, 1) * .05;
      p.twist = swings(q, 4) * .11;
      p.sway = swings(q, 2) * .041;
    },
    work(p, t) {
      const q = busk(t, 96, ['snap', 'snap', 'snap', 'snap']);
      const roll = during(q, 12, 16);
      brace(p, 0.06, 0.12, 0.04);
      tool(p, 'curb-pad', BODY, 0.12, 0, 0, 0, 1.0 - p.drop, 0.42);
      const at = (side) => [side * (0.125 + swings(q, 3) * 0.018), 1.051 - p.drop, 0.40 + swings(q, 2) * 0.024];
      brickPadStroke(p, L, hit(q, roll > 0.3 ? 0.25 : 1, 0.5), at(1));
      brickPadStroke(p, R, hit(q, roll > 0.3 ? 0.25 : 0.5, roll > 0.3 ? 0.125 : 0), at(-1));
      Object.assign(p, { nod: 0.24 + hit(q) * 0.16 - roll * 0.14, sway: swings(q, 4) * 0.08, look: swings(q,
        16) * 0.3 });
    },
    walk(p, t, beat) {
      // Marches to it. There is no other way to walk to it.
      tool(p, 'curb-pad', BODY, 0.12, 0, 0, 0, 1.0, 0.42);
      const at = (side) => Math.max(0, Math.sin(beat * 2 + (side > 0 ? 0 : Math.PI))) ** 2;
      brickPadStroke(p, L, at(1), [0.125, 1.051, 0.4]);
      brickPadStroke(p, R, at(-1), [-0.125, 1.051, 0.4]);
      Object.assign(p, { sway: Math.cos(beat) * 0.08, nod: 0.1 });
    },
  },
};

function blendHit(from, to, weight) {
  return from.map((axis, i) => mix(axis, to[i], weight));
}

function brickDrumStroke(p, side, stroke, [x, y, z]) {
  const rise = 1 - stroke;
  const forward = z + KIT_FORWARD;
  const inward = (side === L ? 1 : -1) * .055;
  const lift = y > 1.2 ? .096 : .173;
  const reach = Math.sqrt(STICK_TIP ** 2 - inward ** 2 - lift ** 2);
  hand(p, side, x - inward, y + .012 + lift + rise * .12, forward - reach + rise * .023, .34);
  const stick = along(p, 'curb-stick', 0, 0, 0, x, y + .012 + rise * .32, forward - rise * .085);
  stick.by = side;
}

/** Keep the marching pad strokes attached to the palms placed by arm IK. */
function brickPadStroke(p, side, stroke, target) {
  beats(p, 'curb-stick', side, stroke, target, 0.245);
  Object.assign(p.tools[p.count - 1], { by: side, x: 0, y: 0, z: 0, size: 0.76 });
}

/** The right hand off the strings and over to (`x`, `y`, `z`). */
function between3(p, k, [x, y, z]) {
  const from = p.hands[R];
  hand(p, R, mix(from.x, x, k), mix(from.y, y, k), mix(from.z, z, k), 0.2);
}
