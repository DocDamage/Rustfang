// Each route has five contacts. The third opens the chassis, the last determines the wreck.
// Victim offsets are forward, vertical and lateral in the attacker's frame.
import { nightly } from './nightmares.js';

const ROUTES = {
  hoist: [[2.2, 0], [1.6, 0.6], [1.5, 2.1], [1.6, 2.9], [2, 0]],
  twist: [[2.3, 0], [1.8, 0.3, -1], [1.6, 0.8, 1.1], [2, 1, -0.6], [2.5, 0]],
  kneel: [[2.4, 0], [2, 0, 0.4], [1.7, 0], [1.8, 0.18], [1.4, 0]],
  plough: [[3.5, 0], [3.3, 0.6], [2.8, 1.4], [2, 1.8], [2.6, 0]],
  sweep: [[3.6, 0], [3.1, 0, 1.4], [2.6, 0.5, 2.1], [3.3, 1, -1.6], [3.1, 0]],
  press: [[3.6, 0], [3.2, 0], [2.6, 0.3], [3.5, 0], [1.6, 0]],
};
const CLOCKS = {
  hoist: [0.24, 0.61, 0.93, 1.4, 1.84], twist: [0.28, 0.52, 0.83, 1.17, 1.62],
  kneel: [0.27, 0.63, 0.85, 1.26, 1.74], plough: [0.31, 0.6, 0.94, 1.32, 1.75],
  sweep: [0.26, 0.53, 0.88, 1.21, 1.6], press: [0.3, 0.69, 0.97, 1.39, 1.9],
};
function pair(name, route, wreck, carName, drive, crash, pace, reach) {
  function build(name, route, way) {
    const blows = CLOCKS[route].map((at) => at * pace);
    const place = ROUTES[route].map(([x, y, z = 0]) => [x, y * Math.abs(reach), z * reach]);
    return { name, route, way, blows, place, hand: Math.sign(reach) };
  }
  return { rear: build(name, route, wreck), crusher: build(carName, drive, crash) };
}

export const ENCORES = {
  ...nightly((row) => pair(...row.encore)),
  hellblock: pair('SOUTHPAW', 'twist', 'halves', 'BLOCK PARTY', 'press', 'cube', 1, -1),
  sawtooth: pair('RIP CUT', 'kneel', 'apart', 'CROSSCUT', 'sweep', 'halves', 0.94, 1.12),
  pallbearer: pair('LAST RITES', 'hoist', 'buried', 'FUNERAL TRAIN', 'plough', 'boxed', 1.08, -0.88),
  gallows: pair('DROP TRAP', 'hoist', 'grounded', 'HANG HIGH', 'plough', 'lawndart', 1.02, 1.17),
  guttermaw: pair('LOCKJAW', 'kneel', 'cube', 'ROADKILL', 'press', 'eaten', 1.07, -0.83),
  greasetrap: pair('SHORT ORDER', 'twist', 'whirled', 'DRIVE THROUGH', 'plough', 'served', 0.96, 0.83),
  tombhaul: pair('GRAVE SHIFT', 'kneel', 'boxed', 'FILL DIRT', 'press', 'buried', 1.13, 0.97),
  skidrift: pair('COUNTERSTEER', 'twist', 'apart', 'FULL LOCK', 'sweep', 'whirled', 0.87, -1.18),
  skyreaver: pair('TAILSPIN', 'hoist', 'lawndart', 'LOW PASS', 'sweep', 'grounded', 0.97, 1.25),
  blacktop: pair('COLD BORE', 'kneel', 'apart', 'GRAVEL SPRAY', 'sweep', 'buckshot', 1.01, -0.92),
  machwraith: pair('BLACKOUT', 'twist', 'grounded', 'AFTERBURN', 'plough', 'apart', 0.86, -1.26),
  warbringer: pair('DISMISSED', 'kneel', 'grounded', 'TREAD LIGHTLY', 'press', 'inspected', 1.1, 1.14),
  earthmover: pair('BREAK GROUND', 'hoist', 'apart', 'COMPACTOR', 'press', 'cube', 1.12, -1.08),
  railreaper: pair('SWITCHBACK', 'twist', 'halves', 'BUFFER STOP', 'plough', 'apart', 1.03, 1.03),
  frostbite: pair('SNAP FREEZE', 'kneel', 'halves', 'ICEBREAKER', 'plough', 'cube', 0.98, -1.07),
  backdraft: pair('FLASHOVER', 'hoist', 'buckshot', 'FIREBREAK', 'sweep', 'apart', 1.04, 0.89),
  skyhook: pair('SLACK LINE', 'hoist', 'whirled', 'TOW AWAY', 'sweep', 'lawndart', 1.06, -1.16),
  undertow: pair('KEELHAUL', 'twist', 'buried', 'RIP CURRENT', 'sweep', 'eaten', 0.92, 1.04),
  lowblow: pair('CHEAP SHOT', 'kneel', 'grounded', 'ANKLE BITER', 'plough', 'halves', 0.89, -0.86),
  graveworm: pair('DEEP BORE', 'twist', 'eaten', 'SINKHOLE', 'press', 'buried', 1.05, 0.95),
  'iron-tithe': pair('REPOSSESSED', 'hoist', 'cube', 'DEBT CRUSHER', 'press', 'apart', 1.09, -1.13),
  prismwrit: pair('FRACTURE', 'twist', 'whirled', 'SPLIT IMAGE', 'sweep', 'halves', 0.91, -1.23),
  till: pair('FINAL AUDIT', 'hoist', 'boxed', 'CASH OUT', 'press', 'buckshot', 1.11, 1.3),
  punchline: pair('SLAPSTICK', 'twist', 'boxed', 'PIE IN THE FACE', 'plough', 'cube', 1.07, 1.21),
  highwire: pair('TRAPDOOR', 'hoist', 'lawndart', 'CENTER RING', 'sweep', 'apart', 0.9, -1.2),
};

export function routeFor(f, t, steer) {
  const options = ENCORES[f.def.id];
  if (f.form === 'car') return options.crusher;
  const dx = f.body.x - t.body.x, dz = f.body.z - t.body.z;
  const behind = !t.isDummy && dx * Math.sin(t.yaw) + dz * Math.cos(t.yaw) < -0.45 * Math.hypot(dx, dz);
  return behind || Math.abs(steer) > 0.65 ? options.rear : null;
}
