// What has happened to each part of a machine. The parts are the same in both forms, so their dents, scribbles and
// stains go with them. Four rows of numbers per part, read by the shaders:
//   row 0: scribbles, dents, goo, soot      row 1: the way it smears, in metres      row 2: lamps knocked out
//   row 3: the colour of whatever it was replaced with, and how much of it shows
import { DataTexture, FloatType, NearestFilter, RGBAFormat, Vector3 } from 'three';
import { SMEAR, WEAR } from '../../config/marks.js';
import { clamp01 } from '../../core/maths.js';

const way = new Vector3();

export function createPartMarks(bones) {
  const count = bones.length;
  const data = new Float32Array(count * 16);
  const map = new DataTexture(data, count, 4, RGBAFormat, FloatType);
  Object.assign(map, { minFilter: NearestFilter, magFilter: NearestFilter, needsUpdate: true });
  const last = Array.from({ length: count }, () => new Vector3());
  const order = bones.map((_, i) => i);
  const gaps = new Float32Array(count);
  let fresh = true;
  let stained = 0; // time until the texture has to be sent again for slow changes

  /** Runs `change(part, share)` on the parts nearest a point, the nearest one most. */
  function around(x, y, z, change) {
    bones.forEach(({ matrixWorld: { elements: e } }, i) => { gaps[i] = Math.hypot(e[12] - x, e[13] - y, e[14] - z); });
    order.sort((a, b) => gaps[a] - gaps[b]);
    for (let n = 0; n < Math.min(WEAR.near, count); n++) change(order[n], 1 - n / WEAR.near);
    map.needsUpdate = true;
  }

  const add = (i, by) => { data[i] = clamp01(data[i] + by); };

  return {
    map,
    /** A blow that took `share` of all the armor there is. */
    hurt(x, y, z, share) {
      around(x, y, z, (i, near) => {
        add(i * 4, share * WEAR.scribble * near);
        add(i * 4 + 1, share * WEAR.dent * near);
      });
    },
    splash(x, y, z, amount) {
      around(x, y, z, (i, near) => add(i * 4 + 2, amount * near));
    },
    /** Lamps are counted in powers of two, so that one number holds them all. */
    knockOut(part, lamp) {
      data[(count * 2 + part) * 4] += 2 ** lamp;
      map.needsUpdate = true;
    },
    /** Shows a part in somebody else's colour, or in its own with null. */
    tint(part, color) {
      const at = (count * 3 + part) * 4;
      if (color) color.toArray(data, at);
      data[at + 3] = color ? 1 : 0;
      map.needsUpdate = true;
    },
    isOut: (part, lamp) => Boolean((data[(count * 2 + part) * 4] >> lamp) & 1),
    /** Keeps the marks in step with the armor: they never show less than it says, and fade if it comes back. */
    settle(dt, share, burning, dry) {
      const least = (1 - share) * WEAR.worn;
      const most = 0.12 + (1 - share) * 1.1;
      const wash = WEAR.wash * (dry ? WEAR.dry : 1) * dt;
      for (let i = 0; i < count; i++) {
        const at = i * 4;
        for (const k of [0, 1]) {
          const goal = Math.min(most, Math.max(data[at + k], least * (k ? 0.7 : 1)));
          data[at + k] += (goal - data[at + k]) * Math.min(1, dt * 3);
        }
        data[at + 2] = Math.max(0, data[at + 2] - wash);
        data[at + 3] += ((burning ? 1 : 0) - data[at + 3]) * Math.min(1, dt * 1.5);
      }
      stained -= dt;
      if (stained > 0) return;
      stained = 0.2;
      map.needsUpdate = true;
    },
    /** `local` is where each part sits on the machine, and `base` where the machine stands. */
    smear(local, base, dt) {
      if (dt <= 0) return;
      let any = false;
      local.forEach(({ elements: e }, i) => {
        const at = (count + i) * 4;
        way.set(last[i].x - e[12], last[i].y - e[13], last[i].z - e[14]).divideScalar(dt);
        last[i].set(e[12], e[13], e[14]);
        const speed = way.length();
        const pull = fresh ? 0 : clamp01((speed - SMEAR.from) / (SMEAR.full - SMEAR.from));
        if (pull === 0 && data[at + 3] === 0) return;
        any = true;
        way.transformDirection(base).multiplyScalar(Math.min(SMEAR.most, speed * SMEAR.time) * pull);
        data[at] = way.x;
        data[at + 1] = way.y;
        data[at + 2] = way.z;
        data[at + 3] = pull;
      });
      fresh = false;
      if (any) map.needsUpdate = true;
    },
    clear() {
      data.fill(0, 0, count * 12);
      fresh = true;
      map.needsUpdate = true;
    },
  };
}
