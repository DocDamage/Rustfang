// Lives as a row of small marks, the spent ones dark.
import { BOUT } from '../config/bout.js';
import { make } from './dom.js';

export const lifeMarks = (lives) => Array.from({ length: BOUT.lives }, (_, i) => make('i', i < lives ? '' : 'out'));
