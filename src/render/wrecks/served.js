// Served. The pieces go under the bun; the plate is drawn with the rest of the menu.
import { Matrix4 } from 'three';

const PLATED = 0.1;
const none = new Matrix4().makeScale(0, 0, 0);

export function served({ bones }) {
  return {
    update(dt, time) {
      if (time > PLATED * 0.5) for (const bone of bones) bone.matrixWorld.copy(none);
    },
    gone: (time) => time > PLATED,
  };
}
