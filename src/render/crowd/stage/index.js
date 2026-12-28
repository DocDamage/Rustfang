// What every musician does, by their id: `stage(p, q)` in a show, and in the street `work(p, t)` and
// `walk(p, t, beat)` like anybody else.
import { AXLE_CHOIR } from './axle-choir.js';
import { BRIAR_COUNTY } from './briar-county.js';
import { CURB_VOLTAGE } from './curb-voltage.js';
import { GILT_SIGNAL } from './gilt-signal.js';
import { IRON_VESPER } from './iron-vesper.js';
import { LAST_RITES_FM } from './last-rites-fm.js';
import { PRISM_CRUSH } from './prism-crush.js';
import { SOL_DE_COBRE } from './sol-de-cobre.js';
import { SOLO_ACTS_1 } from './solo-acts-1.js';
import { SOLO_ACTS_2 } from './solo-acts-2.js';
import { SUGAR_CIRCUIT } from './sugar-circuit.js';
import { VELVET_VENOM } from './velvet-venom.js';
import { clearPose } from '../pose.js';

export const STAGE = { ...GILT_SIGNAL, ...AXLE_CHOIR, ...PRISM_CRUSH, ...BRIAR_COUNTY, ...SOL_DE_COBRE,
  ...LAST_RITES_FM, ...CURB_VOLTAGE, ...IRON_VESPER, ...SUGAR_CIRCUIT, ...VELVET_VENOM, ...SOLO_ACTS_1,
    ...SOLO_ACTS_2 };

/** Puts one of them in the middle of a show. `house` is there when the place has its own drums set up. */
export function actStage(p, id, q, house = false) {
  clearPose(p, 'work');
  STAGE[id].stage(p, q, house);
}