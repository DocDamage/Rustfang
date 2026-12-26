// Buried. What is left goes down where it lies; the mound and the stone are drawn with Tombhaul's other things.
import { Matrix4, Quaternion, Vector3 } from 'three';

const TIME = 0.5;
const DEEP = 3.4; // metres
const matrix = new Matrix4();
const none = new Matrix4().makeScale(0, 0, 0);
const pos = new Vector3();
const size = new Vector3();
const quat = new Quaternion();

export function buried({ bones, floor }) {
  const from = bones.map((bone) => bone.matrixWorld.clone());
  return {
    update(dt, time) {
      const k = Math.min(1, time / TIME);
      bones.forEach((bone, i) => {
        if (k >= 1) {
          bone.matrixWorld.copy(none);
          return;
        }
        from[i].decompose(pos, quat, size);
        pos.y = floor + (pos.y - floor) * 0.6 - k * k * DEEP;
        bone.matrixWorld.copy(matrix.compose(pos, quat, size));
      });
    },
    gone: (time) => time > TIME,
  };
}
