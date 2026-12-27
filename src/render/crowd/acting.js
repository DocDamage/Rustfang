// Puts what somebody is up to into a pose.
import { charge, flail, panic, walk } from './gait.js';
import { jobOf } from './jobs/index.js';
import { clearPose } from './pose.js';
import { sway } from './moves.js';

/** At work, for `t` seconds so far. Drawing can run a moment behind the simulation, so never before 0. */
export function actWork(p, who, t) {
  clearPose(p, 'work');
  jobOf(who).work(p, Math.max(0, t));
}

/** On the move, `beat` radians through a pair of steps, with whatever they take along. */
export function actWalk(p, who, beat, speed, t, scared = false) {
  const job = jobOf(who);
  const keeps = !scared || job.flee;
  clearPose(p, keeps ? 'walk' : 'run');
  if (!keeps) {
    if (job.gait === 'jog') walk(p, beat, speed, true);
    else panic(p, beat, speed, t);
    return;
  }
  walk(p, beat, speed, job.gait === 'jog');
  p.look = sway(t, 8.3) * 0.25;
  job.walk?.(p, t, beat);
}

/** Running at something rather than away from it. */
export function actCharge(p, beat, speed, t) {
  clearPose(p, 'run');
  charge(p, beat, speed, t);
}

export function actFlail(p, t, amount = 1) {
  clearPose(p, 'flail');
  flail(p, t, amount);
}

/** Flat out in the road. */
export function actDown(p) {
  Object.assign(clearPose(p, 'down'), { armL: 2.4, armR: 0.5, legL: 0.3, legR: -0.2, out: 0.7, apart: 0.3, nod: 0.2,
    elbowL: 0.4, elbowR: 0.7, kneeL: 0.1, kneeR: 0.5 });
}
