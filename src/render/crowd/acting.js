// Puts what somebody is up to into a pose.
import { charge, flail, panic, walk } from './gait.js';
import { jobOf } from './jobs/index.js';
import { clearPose, R } from './pose.js';
import { idle, sway } from './moves.js';
import { FOLK } from '../../config/folk.js';
import { gait117, usesFab } from './rf117-motion.js';
import { isGasReview, isSewerReview, reviewCast } from '../../sculpted/realism.js';
import { sewerHaul } from './jobs/sewer.js';
import { carryGasWrench, gasValve } from './jobs/gas.js';

// These hands already carry a prop. Use their free posture instead of
// reaching for the unrelated tool of a shared job.
const carried = new Set(['rf171d','rf175a','rf281d','rf320a','rf335a','rf360c']);
const occupied = who => carried.has(FOLK[who]) || /^rf21[4-8]/.test(FOLK[who]);

/** At work, for `t` seconds so far. Drawing can run a moment behind the simulation, so never before 0. */
export function actWork(p, who, t) {
  clearPose(p, 'work');
  if (occupied(who)) {
    t *= 1 + (who % 23) * .014;
    idle(p,t);
    p.nod = .08 * sway(t,3.7);
    p.look = .45 * sway(t,6.2);
    p.elbowL = .1 + .06 * sway(t,4.3);
    p.elbowR = .12;
    return;
  }
  const time = Math.max(0, t);
  if (isSewerReview(FOLK[who])) sewerHaul(p,time);
  else if (isGasReview(FOLK[who])) gasValve(p,time);
  else {
    jobOf(who).work(p,time);
    if(FOLK[who]==='rf001a'&&reviewCast.includes('rf001a')) {
      const wrist = p.hands[R];
      const call = Math.max(0,Math.min(1,(wrist.y-.98)/.4));
      // Bring the crossing hand to the side of this officer's actual shoulder mic.
      wrist.x -= .022 * call;
      wrist.y += .020 * call;
      wrist.z -= .039 * call;
    }
  }
}

/** On the move, `beat` radians through a pair of steps, with whatever they take along. */
export function actWalk(p, who, beat, speed, t, scared = false) {
  const job = jobOf(who);
  const keeps = !scared || job.flee;
  clearPose(p, keeps ? 'walk' : 'run');
  if (usesFab(FOLK[who])) {
    gait117(p, beat, speed);
    if (keeps && isGasReview(FOLK[who])) carryGasWrench(p);
    else if (keeps) job.walk?.(p, t, beat);
    return;
  }
  if (occupied(who)) {
    walk(p, beat, Math.min(speed,1.5));
    p.look = sway(t,5.8)*.24;
    p.out = .07;
    p.rise = 0;
    return;
  }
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
