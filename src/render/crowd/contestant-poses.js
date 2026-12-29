// Joint poses for the contestants. Timing follows the live move, so interruptions break the animation immediately.
import { equipped } from '../../contestants/weapons.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';

const BASE = {
  armL: 0, armR: 0, legL: 0, legR: 0, out: 0.15, apart: 0.07, lean: 0, nod: 0,
  elbow: 0.4, elbowL: null, elbowR: null, kneeL: 0.15, kneeR: 0.15,
};
const poised = (pose, mara, beat) => {
  Object.assign(pose, { armL: mara ? 0.64 : -0.28, armR: mara ? 0.44 : 0.38, out: mara ? 0.11 : 0.54,
    elbow: mara ? 1.42 : 0.47, legL: mara ? 0.22 : 0.28, legR: mara ? -0.14 : -0.27,
    kneeL: mara ? 0.19 : 0.35, kneeR: mara ? 0.22 : 0.42, lean: mara ? 0.17 : 0.3,
    nod: -0.13 + Math.sin(beat * 2) * 0.04 });
};

const beatWave = (f, wind, active, rest) => {
  if (f < wind) return -0.4 * Math.sin(Math.PI * f / (wind * 2));
  if (f < wind + active) return smooth(Math.min(1, (f - wind + 1) / Math.min(3, active)));
  return 1 - smooth(clamp01((f - wind - active) / Math.max(1, rest)));
};

function attack(h, pose, mara) {
  const { key, move, frame, start, active, recovery, pass, counterStep } = h.move;
  const counterAnswer = key === 'super' && mara && counterStep > 0;
  const strength = counterAnswer ? Math.sin(Math.max(0, frame - counterStep) * 0.52) * 0.65 + 0.35
    : beatWave(frame, start, active, recovery);
  if (move.type) {
    const gun = move.type === 'gun';
    pose.armR = gun ? 1.5 - 0.21 * Math.abs(strength) : 0.66 + 2.01 * strength;
    pose.elbowR = gun ? 0.34 + 0.24 * Math.abs(strength) : 0.78 - 0.52 * strength;
    pose.armL = gun ? 0.97 : 0.46 - 0.56 * strength;
    pose.elbowL = gun ? 0.69 : 0.73;
    pose.lean = gun ? 0.08 - Math.abs(strength) * 0.15 : strength * 0.42;
    pose.kneeL = 0.39;
    pose.kneeR = 0.42;
    return gun ? -0.07 * Math.abs(strength) : 0.28 * strength;
  }
  const alternating = key === 'light2' || key === 'back' || key === 'ultimate' && pass === 2;
  const side = alternating ? -1 : 1;
  if (mara) {
    const high = move.kind === 'hook' || move.kind === 'drop';
    const cover = key === 'super' && !counterAnswer;
    pose.lean += strength * (key === 'slide' ? 0.66 : high ? -0.22 : 0.31);
    pose.nod += strength * (move.kind === 'drop' ? 0.55 : -0.12);
    pose.out = high ? 0.34 + Math.abs(strength) * 0.36 : 0.11;
    if (side > 0) {
      pose.armL += strength * (high ? 1.88 : 0.96);
      pose.elbowL = cover ? 1.8 : lerp(1.46, high ? 0.66 : 0.08, clamp01(strength));
    } else {
      pose.armR += strength * 1.55;
      pose.elbowR = lerp(1.4, 0.11, clamp01(strength));
    }
    pose.kneeL += Math.abs(strength) * 0.46;
    if (move.kind === 'drop') {
      pose.armR = pose.armL;
      pose.elbow = 0.22;
      pose.kneeR = pose.kneeL = 0.85;
    }
    if (key === 'grab') {
      pose.armL = pose.armR = 1.1 + strength * 0.6;
      pose.elbow = 1.03;
    }
    return strength * (high ? 0.14 : 0.09);
  }
  const low = move.kind === 'sweep';
  const leg = low ? 0.8 : 1.82;
  pose.lean += strength * (low ? 0.71 : -0.36);
  pose.out = 0.46 + Math.max(strength, 0) * 0.7;
  pose.apart = 0.16 + Math.max(strength, 0) * (low ? 0.76 : 0.27);
  pose.armL = -strength * 1.12 * side;
  pose.armR = strength * 1.17 * side;
  pose.legL += strength * (side > 0 ? leg : -0.46);
  pose.legR += strength * (side < 0 ? leg : -0.5);
  pose.kneeL = side > 0 ? lerp(0.75, 0.19, clamp01(strength)) : 0.65;
  pose.kneeR = side < 0 ? lerp(0.75, 0.19, clamp01(strength)) : 0.65;
  if (key === 'grab') {
    pose.armL = 1.75;
    pose.armR = 0.7;
    pose.elbow = 1.18;
  }
  return strength * (low ? -0.44 : 0.36) * side;
}

function traversal(h, pose, mara) {
  const { mode, stride: s } = h;
  switch (mode) {
    case 'run':
    case 'sprint': {
      const step = Math.sin(s) * (mode === 'sprint' ? 1.07 : 0.64);
      const rise = Math.cos(s);
      Object.assign(pose, { legL: step, legR: -step, lean: mara ? 0.27 : 0.48,
        armL: mara ? 0.55 - step * 0.46 : -step, armR: mara ? 0.48 + step * 0.45 : step,
        elbow: mara ? 1.03 : 0.61, kneeL: 0.11 + Math.max(0, rise) * 0.92,
        kneeR: 0.11 + Math.max(0, -rise) * 0.92 });
      return mara ? Math.abs(step) * 0.07 : step * 0.16;
    }
    case 'slide':
    case 'dash':
      Object.assign(pose, { lean: mode === 'slide' ? 0.82 : 0.55, legL: 0.93, legR: -0.65, armL: 1.08,
        armR: mara ? 1.1 : -0.69, elbow: mara ? 1.24 : 0.32, out: mara ? 0.16 : 0.84,
        kneeL: 0.78, kneeR: 1.52 });
      return mara ? 0.22 : -0.44;
    case 'climb':
    case 'wallRun':
    case 'mantle':
    case 'vault': {
      const step = Math.sin(s * 2.5);
      Object.assign(pose, { armL: 2.2 + step * 0.48, armR: 2.2 - step * 0.48, elbow: 0.67,
        legL: 0.57 + step * 0.45, legR: 0.57 - step * 0.45, kneeL: 1.2, kneeR: 0.94,
        lean: mode === 'vault' ? 0.82 : 0.32 });
      return mode === 'wallRun' ? -0.48 : 0.1;
    }
    case 'swing':
    case 'zipline':
    case 'grip':
      Object.assign(pose, { armL: 2.8, armR: mara ? 2.74 : 1.5, out: mara ? 0.15 : 0.35,
        elbow: 0.37, legL: 0.64, legR: 0.31, kneeL: 0.71, kneeR: 0.92, lean: -0.22 });
      return mara ? 0.08 : -0.27;
    case 'rail':
      Object.assign(pose, { armL: -0.35, armR: 0.55, out: 1.07, elbow: 0.34, legL: 0.34,
        legR: -0.27, kneeL: 0.38, kneeR: 0.44, lean: 0.25 });
      return -0.17;
    case 'dive':
    case 'swim':
      Object.assign(pose, { armL: 1.5 + Math.sin(s) * 1.0, armR: 1.5 - Math.sin(s) * 1.0,
        elbow: 0.27, out: 0.44, legL: 0.2, legR: -0.17, kneeL: 0.41, kneeR: 0.61 });
      return 0;
    case 'tumble':
    case 'hurt':
    case 'land':
    case 'jump':
      Object.assign(pose, { armL: 0.93, armR: mara ? 0.69 : -0.38, legL: 0.73, legR: -0.43,
        lean: mode === 'land' ? 0.65 : 0.25, kneeL: 0.64, kneeR: 1.29, out: mara ? 0.23 : 0.65 });
      return mode === 'tumble' ? -0.6 : 0.16;
    default: return 0;
  }
}

function sight(h,now){
  const run=h.move;
  if(run?.move.type!=='gun')return {};
  const ray=h.tracer,on=ray&&now<ray.until&&run.frame>=run.start;
  const blend=on?1:run.frame<run.start?smooth(clamp01(run.frame/run.start)):
    1-smooth(clamp01((run.frame-run.start-run.active)/run.recovery));
  const x=on?ray.x:h.body.x,y=on?ray.y:h.body.y+1.16,z=on?ray.z:h.body.z;
  const dx=on?ray.dx:Math.sin(h.yaw),dz=on?ray.dz:Math.cos(h.yaw);
  const reach=on?Math.max(2.5,ray.length):Math.max(2.5,run.move.reach);
  return {aim:[x+dx*reach,y,z+dz*reach],blend};
}

export function drawContestant(figures, pair, alpha, now) {
  const h = pair?.human;
  if (!h?.visible) return;
  const mara = h.spec.id === 'mara';
  const pose = { ...BASE };
  poised(pose, mara, now);
  let roll = h.move ? attack(h, pose, mara) : traversal(h, pose, mara);
  let pitch = h.mode === 'swim' || h.mode === 'dive' ? 1.13 : h.mode === 'tumble' ? 0.76 : 0;
  const handoff = pair.transition;
  if (handoff) {
    const t = Math.min(1, handoff.frame / handoff.latch);
    pose.armL = 1.55 - t * 0.61;
    pose.armR = mara ? 1.82 : 0.62;
    pose.elbow = 0.83;
    pose.legL = 1.03 - t * 0.47;
    pose.legR = -0.51;
    pose.kneeL = 1.03;
    pose.kneeR = 0.68;
    pitch = handoff.form === 'car' ? 0.32 + t * 0.28 : -0.2 + t * 0.65;
    roll = handoff.port.side * (mara ? 0.17 : 0.47) * (1 - t * 0.5);
  }
  const b = h.body, prev = h.prev;
  const y = lerp(prev.y, b.y, alpha) - (h.mode === 'slide' ? 0.24 : h.mode === 'land' ? 0.14 : 0);
  const key = h.move?.move.type ? h.move.key : equipped(h);
  const gear = key && !handoff && !h.perch ? { key, color: h.armory.items[key].color, ...sight(h,now) } : null;
  figures.at(h.spec.id, lerp(prev.x, b.x, alpha), y, lerp(prev.z, b.z, alpha), h.yaw, pitch, roll,
    pose, gear);
}
