import { SHOW, VISITORS } from '../src/config/spectacle.js';
import { sendIn } from '../src/arena/venues/visitors.js';
import { createReport } from './harness.mjs';
import { exercise } from './visitors.mjs';

const { check, finish } = createReport('animals');
for (const [kind, spec] of Object.entries(VISITORS)) {
  if (spec.guard || ['race', 'lane'].includes(spec.trait)) continue;
  const { world } = exercise(kind, check);
  for (let i = 0; i < SHOW.cap * 2; i++) sendIn(world, world.show, kind, i);
  check('only pooled actors', world.targets.length <= world.dummies.length + SHOW.cap);
}
finish();
