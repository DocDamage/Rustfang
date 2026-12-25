// Fills in one robot's proportions from the shared defaults.
import { FLIP_LOOK, RIG } from '../rig.js';

/** An arm: where the shoulder sits on the chest, then the upper and lower lengths, in metres. */
export const arm = (shoulder, upper, fore) => ({ shoulder, upper, fore });

export function makeRig({ flip = {}, ...own }) {
  const [x, y, z] = RIG.shoulder;
  return {
    ...RIG,
    arms: { L: arm([x, y, z], RIG.upperArm, RIG.foreArm), R: arm([-x, y, z], RIG.upperArm, RIG.foreArm) },
    hunch: [0, 0], // extra forward lean at the hips and at the waist
    handFloor: 0.12, // lowest a wrist may go
    stance: [{ x: 0.56, z: 0.42, yaw: 0.12 }, { x: -0.6, z: -0.42, yaw: -0.5 }], // left and right foot at rest
    runWidth: 0.36, // how far apart the feet land when running
    carLean: 1, // how much the vehicle rolls in corners; negative leans into the turn like a bike
    ...own,
    // tip: how far the machine rears up on its tail mid-change. somersault: whole turns. split: metres each half parts.
    flip: { ...FLIP_LOOK, tip: 0, somersault: 0, split: 0, ...flip },
  };
}
