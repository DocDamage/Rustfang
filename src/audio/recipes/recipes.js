// Every generated sound by name. Each recipe takes a random source and returns finished samples.
import { ARMS } from './arms.js';
import { CITY } from './city.js';
import { CUES } from './cues.js';
import { FIGHT } from './fight.js';
import { MACHINE } from './machine.js';
import { ROSTER } from './roster.js';
import { SPORTS } from './sports.js';
import { WATER } from './water.js';

export const RECIPES = { ...MACHINE, ...FIGHT, ...ARMS, ...CITY, ...CUES, ...ROSTER, ...WATER, ...SPORTS };
