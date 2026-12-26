import { RIG_MACHWRAITH as RIG } from '../../config/rigs/machwraith.js';
import { AT } from '../pose.js';
import { ATTACKS } from '../machwraith/attack-poses.js';
import { climb } from '../machwraith/climb-poses.js';
import { finish } from '../machwraith/finish-poses.js';
import { GUARD, reaching } from '../machwraith/guard.js';
import { SUPER_POSES } from '../machwraith/super-poses.js';
import { createStyle } from './style.js';

const pose = (fields) => reaching(fields, GUARD);
const RUN = pose({ hip: [0, -0.44, 0.15], hipRot: [0.6, 0, 0], chest: [0.15, 0, 0], head: [-0.58, 0],
  left: [0.85, 2.2, 0.05], right: [-0.9, 2.4, -0.6], jetL: 0.5, jetR: 0.5 });
const HOVER = pose({ hip: [0, -0.3, 0], hipRot: [0.22, 0, 0], chest: [0.18, 0, 0], head: [-0.28, 0],
  left: [1.2, 2.7, 1.3], right: [-0.8, 2.3, 0.6], footL: [0.2, 1.4, 0.55, 0.2],
  footR: [-0.32, 0.42, -0.65, 0.8], jetL: 1.6, jetR: 1.6, plant: 0 });
const SHOW_OFF = pose({ hipRot: [0.05, 0.48, 0], head: [-0.21, -0.4],
  left: [1.25, 4.85, -0.22], right: [-0.65, 4.65, 0.33], jetL: 1, jetR: 1 });
const HARD_LANDING = pose({ hip: [0, -1.2, 0], hipRot: [0.5, -0.2, 0], chest: [0.35, 0, 0],
  left: [0.45, 0.8, 1.4], right: [-1.2, 1.7, -0.6], footL: [0.24, 0, 0.84, 0], footR: [-0.4, 0, -1.1, 0.35] });

function impatient(out, now, amount) {
  const tap = Math.max(0, Math.cos(now * 19)) * amount;
  out[AT.head + 1] += Math.sin(now * 5) * 0.22 * amount;
  out[AT.handL + 1] += tap * 0.28;
  out[AT.footL + 1] += tap * 0.12;
  out[AT.jetR] += tap * 0.4;
}

export const STYLE = createStyle('machwraith', RIG, {
  base: { GUARD, RUN, HOVER, SHOW_OFF, HARD_LANDING, DASH: ATTACKS.sonic_dash.hit, RISE: ATTACKS.skyhook.hit },
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  gait: { bounce: 0.24, lean: 0.48, twist: 0.46, lift: 0.9, arms: 1.08 },
  idle: { pace: 8.1, bob: 0.1, sway: 0.11, beat: impatient },
});
