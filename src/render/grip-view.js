// Where something sits when a robot has hold of it, worked out from its fists.
import { Vector3 } from 'three';

const left = new Vector3();
const right = new Vector3();
const chest = new Vector3();
const x = new Vector3();
const y = new Vector3();
const z = new Vector3();
const middle = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Fills x, y and z with the grip's own directions, y pointing away from the holder, and `middle` between the fists. */
function readFists(view, hold) {
  view.handAt('handL', left);
  view.handAt('handR', right);
  middle.addVectors(left, right).multiplyScalar(0.5);
  if (hold === 'club') {
    y.subVectors(right, left).normalize();
    x.crossVectors(UP, y);
    if (x.lengthSq() < 1e-4) x.set(1, 0, 0);
    x.normalize();
  } else {
    view.handAt('chest', chest);
    y.subVectors(middle, chest).normalize();
    x.subVectors(left, right).normalize();
    x.addScaledVector(y, -x.dot(y)).normalize();
  }
  z.crossVectors(x, y);
}

/** For something held by its foot, or `grip` metres up from it. Long things are carried sideways: `across`. */
export function heldMatrix(out, view, { hold, grip, solid: across }) {
  readFists(view, hold);
  middle.addScaledVector(y, hold === 'club' ? -grip : 0.18);
  return (across ? out.makeBasis(z.negate(), y, x) : out.makeBasis(x, y, z)).setPosition(middle);
}

const side = new Vector3();
const roof = new Vector3();

/** For a car held by its back bumper: its nose points away from the holder. */
export function heldCarMatrix(out, view, long) {
  readFists(view, 'club');
  side.copy(x);
  roof.crossVectors(y, side);
  middle.addScaledVector(y, long).addScaledVector(roof, -0.55);
  return out.makeBasis(side, roof, y).setPosition(middle);
}
