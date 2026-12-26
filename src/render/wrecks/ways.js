// What a finisher leaves behind. Each takes over the pieces of the machine and moves them until they
// are gone.
import { lawndart } from './lawndart.js';
import { grounded } from './grounded.js';
import { boxed } from './boxed.js';
import { inspected } from './inspected.js';
import { buckshot } from './buckshot.js';
import { buried } from './buried.js';
import { cube } from './cube.js';
import { eaten } from './eaten.js';
import { served } from './served.js';
import { halves } from './halves.js';
import { whirled } from './whirled.js';

export const WAYS = { halves, boxed, cube, eaten, served, buried, whirled, grounded,
  buckshot,
  lawndart,
  inspected };
