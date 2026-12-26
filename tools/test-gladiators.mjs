import { VISITORS } from '../src/config/spectacle.js';
import { createReport } from './harness.mjs';
import { exercise } from './visitors.mjs';

const { check, finish } = createReport('gladiators');
for (const [kind, spec] of Object.entries(VISITORS)) if (spec.guard) exercise(kind, check);
finish();
