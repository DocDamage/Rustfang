// What a finisher does to the shape of somebody who is still in it: how wide, tall and deep they are after each blow.
import { EXECUTIONS } from '../../config/finish.js';
import { damp } from '../../core/maths.js';

const FOLDS = {
  cube: [[1, 1, 1], [1, 1, 1], [1, 0.62, 1.05], [0.66, 0.62, 0.9], [0.6, 0.42, 0.8]],
  eaten: [[1, 1, 1], [0.9, 1.06, 0.9], [0.78, 0.8, 0.78], [0.6, 0.6, 0.6], [0.36, 0.42, 0.36]],
  buckshot: [[1, 1, 1], [1, 1, 1], [1.05, 0.86, 1.1], [1.03, 0.88, 1.01], [1, 0.96, 1]],
  inspected: [[1, 1, 1], [1, 1, 1], [1, 0.92, 1.1], [1.1, 0.53, 1.16], [1.16, 0.44, 1.24]],
  buried: [[1, 1, 1], [1.02, 0.9, 1.02], [1.04, 0.84, 1.04], [1.1, 0.5, 1.1], [1.18, 0.16, 1.18]],
  served: [[1, 1, 1], [0.95, 0.95, 0.95], [1.06, 0.7, 1.06], [1.12, 0.5, 1.12], [1.15, 0.4, 1.15]],
};

export function createFold(size) {
  return {
    /** Returns false while nobody is folding this fighter up. */
    update(f, dt, now) {
      if (f.shrunk > now) { // somebody has eaten them, for the moment
        size.set(0.3, 0.3, 0.3);
        return true;
      }
      const { kind, lead, with: by, step } = f.tie;
      const steps = kind === 'finish' && !lead ? FOLDS[EXECUTIONS[by.def.id].way] : null;
      if (!steps) {
        size.set(1, 1, 1);
        return false;
      }
      const [x, y, z] = steps[Math.min(step, steps.length - 1)];
      const k = damp(26, dt);
      size.set(size.x + (x - size.x) * k, size.y + (y - size.y) * k, size.z + (z - size.z) * k);
      return true;
    },
  };
}
