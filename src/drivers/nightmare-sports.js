// The Nightmares' own football, baseball and basketball moves: eleven to a driver, and the fallen have their own.
// Rows are in the terms of src/sports/signature/build.js, poses in those of src/sports/pose.js. Nothing of src/sports
// is imported, so it can read this without the two folders depending on each other.
import { drivers } from './nightmare-sports/drivers.js';
import { driversMore } from './nightmare-sports/drivers-more.js';
import { fallen } from './nightmare-sports/fallen.js';
import { fallenMore } from './nightmare-sports/fallen-more.js';
import { fallenLast } from './nightmare-sports/fallen-last.js';

export const nightSports = { ...drivers, ...driversMore, ...fallen, ...fallenMore, ...fallenLast };
