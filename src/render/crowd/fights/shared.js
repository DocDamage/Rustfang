// What anybody in this city can do when it comes to it. `reach` is how near they have to be, in metres, `aim` where
// it is felt, and `time` how many seconds it takes.
import { L, R } from '../pose.js';
import { axeKick, backKick, backfist, dropKick, flurry, headbutt, hook, kick, knee, punch, roundhouse, shoulderThrow,
  shove, sweepKick, uppercut } from './unarmed.js';

export const move = (name, time, reach, aim, pose) => ({ name, time, reach, aim, pose });

export const BASIC = [
  move('Jab', 0.7, 0.86, 'head', punch(L)),
  move('Cross', 0.85, 0.86, 'head', punch(R, 1.5, 0.78)),
  move('Body Shot', 0.85, 0.8, 'body', punch(R, 1.08, 0.7)),
  move('Left Hook', 0.85, 0.7, 'head', hook(L)),
  move('Uppercut', 0.95, 0.66, 'chin', uppercut(R)),
  move('Elbow', 0.8, 0.5, 'head', hook(R, 1.52, true)),
  move('Knee', 0.85, 0.5, 'body', knee(R)),
  move('Front Kick', 0.95, 0.98, 'push', kick(R, 0.95)),
  move('Shin Kick', 0.8, 0.88, 'shin', roundhouse(R, 0.32)),
  move('Shove', 0.9, 0.78, 'push', shove()),
];

export const FANCY = [
  move('One-Two-Hook', 1.6, 0.8, 'head', flurry([punch(L), punch(R), hook(L)])),
  move('Roundhouse Kick', 1.05, 0.96, 'head', roundhouse(R, 1.32)),
  move('Spinning Back Kick', 1.2, 1, 'body', backKick()),
  move('Hurricane Kick', 1.45, 0.96, 'spin', roundhouse(R, 1.2, 2, 0.4)),
  move('Flying Knee', 1.05, 0.52, 'chin', knee(R, 0.45)),
  move('Drop Kick', 1.35, 1.02, 'push', dropKick),
  move('Leg Sweep', 1.2, 0.98, 'swept', sweepKick()),
  move('Spinning Backfist', 1.1, 0.78, 'spin', backfist),
  move('Headbutt', 0.95, 0.62, 'daze', headbutt),
  move('Axe Kick', 1.15, 0.86, 'crown', axeKick),
  move('Hundred Hands', 1.7, 0.76, 'body', flurry([punch(L, 1.3), punch(R, 1.2), punch(L, 1.4), punch(R, 1.1),
    punch(L, 1.3), uppercut(R)])),
  move('Shoulder Throw', 2.1, 0.5, 'thrown', shoulderThrow),
];
