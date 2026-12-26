// What every signature part does, by its name. See signature.js for when each hook is called.
import { HELLBLOCK_ACTS } from './hellblock/acts.js';

import { DRIVES } from './drive.js';
import { FIELDS } from './fields.js';
import { INDUSTRY } from './industry.js';

import { TOUR_ACTS } from './tour.js';

export const SIGN_ACTS = { ...TOUR_ACTS, ...HELLBLOCK_ACTS, ...DRIVES, ...FIELDS, ...INDUSTRY };
