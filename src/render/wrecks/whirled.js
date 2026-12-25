// Sent spinning. With nothing left inside to say which way is up they go up, come down still turning, and end the way
// a dropped coin does.
import { Matrix4 } from 'three';
import { clamp01 } from '../../core/maths.js';

const FAST = 23; // radians a second, to begin with
const [OUT, UP, FALL] = [5.5, 15, 25]; // metres a second, and what that costs
const AIR = (2 * UP) / FALL; // seconds until they are down again
const WOBBLE = 1.5; // and until they stop pretending
const LIE = 7;
const [lift, lean, turn, back, piece] = Array.from({ length: 5 }, () => new Matrix4());

export function whirled({ bones, middle, killer, floor }) {
  const start = bones.map((bone) => bone.matrixWorld.clone());
  const away = Math.atan2(middle.x - killer.x, middle.z - killer.z) || 0;
  let spun = 0;
  return {
    update(dt, time) {
      const flown = Math.min(time, AIR);
      const k = clamp01((time - AIR) / WOBBLE);
      spun += FAST * (1 - k) * dt;
      const fallen = k * k * (3 - 2 * k);
      const shiver = k > 0 && k < 1 ? Math.sin(time * (16 + k * 30)) * 0.16 * (1 - k) : 0;
      const far = OUT * (flown + k * WOBBLE * 0.25);
      const high = Math.max(0, UP * flown - (FALL / 2) * flown * flown);
      const sink = Math.max(0, time - LIE) * 0.5;
      const flung = 1 + clamp01(time * 5) * (1 - k) * 0.42; // arms, wheels and anything loose
      lift.makeTranslation(middle.x + Math.sin(away) * far, floor + high + fallen * 0.75 - sink,
        middle.z + Math.cos(away) * far);
      lean.makeRotationX(Math.sin(clamp01(time * 2) * Math.PI) * 0.35 + fallen * 1.5 + shiver);
      lean.premultiply(turn.makeRotationY(away + spun * 0.13));
      turn.makeRotationY(spun);
      back.makeTranslation(-middle.x, -floor, -middle.z);
      lift.multiply(lean).multiply(turn).multiply(back);
      bones.forEach((bone, i) => {
        piece.copy(start[i]);
        piece.elements[12] = middle.x + (piece.elements[12] - middle.x) * flung;
        piece.elements[14] = middle.z + (piece.elements[14] - middle.z) * flung;
        bone.matrixWorld.copy(lift).multiply(piece);
      });
    },
    gone: (time) => time > LIE + 4,
  };
}
