// Everything about how one robot carries itself. Moves come from Hellblock's set, refitted to each body; a style
// replaces whichever poses give that fighter away at a glance.
import { RIG } from '../../config/rig.js';
import { adaptSet, armScale, legScale } from '../adapt.js';
import { AIR_POSES } from '../hellblock/air-poses.js';
import * as BASE from '../hellblock/base-poses.js';
import * as GESTURES from '../hellblock/gesture-poses.js';
import { CLUB, HOLD_POSES, LIFT, STRAIN } from '../hellblock/hold-poses.js';
import * as MOVES from '../hellblock/move-poses.js';
import { PUNCH_POSES } from '../hellblock/punch-poses.js';
import { maimedPoses } from '../maimed-poses.js';
import { AT } from '../pose.js';

const PUNCHES = { ...PUNCH_POSES, ...AIR_POSES, ...HOLD_POSES };

export const GAIT = { bounce: 0.16, hips: 0, lean: 0.16, twist: 0.34, roll: 0, arms: 0.95, lift: 0.6, knuckles: false };

/** Knocks both hands together and apart. */
function clap(out, time, amount) {
  const beat = Math.abs(Math.sin(time * 9)) * 0.35 * amount;
  out[AT.handL] += beat;
  out[AT.handR] -= beat;
}

export const IDLE = { pace: 5.4, bob: 0.05, sway: 0.07, beat: clap };

/**
 * The rest may replace base poses, and tune `gait`, `idle` and how far the body hangs from a wall. `attacks` are this
 * fighter's own blows; `supers`, `climb` and `finish` write the poses for those. One that `vanishes` cannot be seen
 * while it dashes. One that `reels` goes up walls on a hook. `signs` are the poses for signature parts, by part, and
 * `wields` says how far one of them is unfolded while nothing is going on.
 */
export function createStyle(id, rig, { base = {}, gait = {}, idle = {}, climbBack = 0, attacks = {}, supers = {},
  climb = null, finish = null, signs = {}, wields = null, vanishes = false, reels = false } = {}) {
  rig.climbStep = RIG.climbStep * armScale(rig);
  const own = { ...adaptSet(BASE, rig), ...adaptSet(MOVES, rig), ...adaptSet({ CLUB, LIFT, STRAIN }, rig),
      ...adaptSet(GESTURES, rig), ...base };
  return {
    rig, climbBack, base: own, legs: legScale(rig), maimed: maimedPoses(id, rig, own.GUARD),
    attacks: { ...adaptSet(PUNCHES, rig), ...attacks },
    supers, climb, finish, signs, wields, vanishes, reels,
    gait: { ...GAIT, ...gait },
    idle: { ...IDLE, ...idle },
  };
}
