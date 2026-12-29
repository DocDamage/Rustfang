// Sample every free panel densely enough to catch single-step jumps through the car centreline.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';
import { createLoss } from '../../src/build/dress.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { createPlacer } from '../../src/render/rig/placer.js';
import { createSkeleton, solveSkeleton } from '../../src/render/rig/skeleton.js';
import { createCarMotion } from '../../src/vehicles/car-motion.js';
import { decodeMachine } from '../../src/vehicles/forged.js';
import { FORGED } from '../../src/vehicles/forged/index.js';
import { loadLook } from '../../src/vehicles/roster.js';

const steps = 240;
const identity = new Matrix4(), now = new Vector3();
let max = 0, count = 0;
for (const [key, special] of Object.entries(FORGED)) {
  const id = key.replace(/-alt$/, '');
  const raw = gunzipSync(readFileSync('assets/sculpted/' + (special.file ?? key) + '.rfm'));
  const machine = decodeMachine(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), key);
  const { parts } = machine;
  const style = special.style ?? (await loadLook(id)).style;
  const rig = special.style ? style.rig : { ...style.rig, ...machine.rig };
  const mesh = { bones: parts.map(() => ({ matrixWorld: new Matrix4() })), marks: { tint() {} } };
  const placer = createPlacer(parts, mesh, rig, MOUNTS[id].lostWheels);
  placer.wear({ pieces: [], hides: new Set(), rise: 0, lift: 0, still: false });
  const bones = createSkeleton(), drawn = style.base.GUARD;
  solveSkeleton(bones, drawn, rig, ...rig.stance.map(p => ({ ...p, y: 0, pitch: 0 })));
  const state = { car: createCarMotion(), loss: createLoss(), drawn, gear: 0, boosting: false, work: {} };
  const prev = parts.map(() => new Vector3());
  for (let j = 0; j <= steps; j++) {
    state.shown = j / steps;
    placer.place(identity, identity, bones, state);
    parts.forEach((part, i) => {
      if (placer.gone[i] || part.host !== undefined) return;
      now.setFromMatrixPosition(placer.local[i]);
      const dist = j ? now.distanceTo(prev[i]) : 0;
      if (!(dist < .08)) assert.fail(key + ' ' + part.name + ' at step ' + j + ' jumped ' + dist + 'm');
      max = Math.max(max, dist);
      prev[i].copy(now);
    });
  }
  count++;
}
console.log('Passed', count, 'sculpted machines,', steps, 'intervals each. Largest step', max.toFixed(4), 'm.');
