// Plays sports moves on a driver: the running underneath, the move on top, the face, and whatever is being held.
//
// `f.athlete` tells it what to draw, and nothing here writes to it:
//   sport      one of those in balls.js                    stance  a pose from pose.js to wait and run in
//   move, at   the name of a move and when it began        rate    how fast it plays, 1 by default
//   way        which way of doing it to show, if not that  free    his legs run underneath, whatever the move says
//   place      where the ball is when no move says, as in carry.js, or '' without it
//   beat       bounces of the dribble so far               lefty   everything mirrored
//   racquet    'racquet', 'paddle' or nothing
//   bat, mitt  whether they are held                       alone   nobody else is there, so balls fly by themselves
//   until      how many seconds of the move to play before waiting there, a loaded swing for one
import { Matrix4, Quaternion, Vector3 } from 'three';
import { secondary } from '../drivers/secondary.js';
import { applyPose, measure } from './body.js';
import { clipOf, hitOf } from './book.js';
import { BALLS } from './balls.js';
import { ballAt, batAt } from './carry.js';
import { drawClip } from './frames.js';
import { dropGear, gear } from './gear.js';
import { gait, handOnBall, strideOf, styleOf } from './gait.js';
import { isMeeting, meetAt, racquetAt, sweetOf } from './meet.js';
import { AT, blendPose, LEGS, LOWER, mirror, otherPlace, sampleClip, SIZE, unwind } from './pose.js';
import { clamp01, damp, smooth, wrapAngle } from '../core/maths.js';

const under = new Float32Array(SIZE), over = new Float32Array(SIZE), goal = new Float32Array(SIZE);
const MOMENT = 1 / 120, TURNING = 24; // how fast somebody comes round after an instant turn
const QUICKEST = 7; // strides a second, for legs so short that they would blur
const holding = { bat: false, radius: 0.12, top: 0 };

export function createActor(rig, scene) {
  const style = styleOf(rig.d), props = {}, ball = { at: new Vector3(), q: new Quaternion(), start: new Vector3() };
  const bat = { at: new Vector3(), q: new Quaternion() };
  // What is drawn is the pose asked for plus what is left of the last one, which dies away with its own momentum.
  const shown = new Float32Array(SIZE), speed = new Float32Array(SIZE), left = new Float32Array(SIZE),
    pull = new Float32Array(SIZE), was = new Float32Array(SIZE), lean = [0, 0],
    slide = new Vector3(), last = new Vector3();
  let phase = style.seed, fresh = true, state = '', since = 0, quick = 40, place = '', placeAt = 0;
  let steadyX = 0, steadyZ = 0, facing = 0, yaw = 0, swing = 0, swinging = 0, pivot = 0, look = 0;
  rig.athlete ??= measure(rig);

  /** Something held or thrown. It is made the first time it is needed. */
  function show(kind, visible) {
    if (!props[kind]) {
      if (!visible) return null;
      props[kind] = gear(kind);
      scene.add(props[kind]);
    }
    props[kind].visible = visible;
    return visible ? props[kind] : null;
  }

  function face(now, dt, down) {
    const { expression: mesh, bones } = rig;
    if (!mesh?.morphTargetInfluences) return;
    const mix = mesh.morphTargetInfluences, map = mesh.morphTargetDictionary, k = damp(20, dt);
    const period = 2.6 + style.seed * 1.7, u = (now + style.seed * 3) % period;
    const blink = clamp01(1 - Math.abs(u - 0.12) / 0.09);
    const goals = { Shout: shown[AT.f], Focus: shown[AT.f + 1], Surprise: shown[AT.f + 2], Blink: blink, Look: 0 };
    for (const [name, value] of Object.entries(goals)) {
      const i = map[name];
      if (i !== undefined) mix[i] += (clamp01(value) * (down ? 0.6 : 1) - mix[i]) * k;
    }
    if (bones?.jaw) bones.jaw.rotation.x = (mix[map.Shout] ?? 0) * (rig.d.hat === 'beak' ? 0.1 : 0.21);
  }

  const actor = {
    style, ball, bat, pose: shown,
    /** Is the ball in this driver's hands right now, and so drawn by them? */
    seen: false,
    update(f, motion, now, dt) {
      const a = f.athlete, { root } = rig, spec = BALLS[a.sport];
      // Somebody put down in another place starts afresh there.
      if (Math.hypot(motion.x - root.position.x, motion.z - root.position.z) > 1.5 + 14 * dt) fresh = true;
      root.position.set(motion.x, motion.y, motion.z);
      // The rules face a man where they need him at once. What is seen of him swings round after them.
      const turned = fresh ? 0 : wrapAngle(motion.yaw - facing);
      if (Math.abs(turned) > 0.05 + 13 * dt) swing = wrapAngle(yaw - motion.yaw);
      else {
        const fall = Math.exp(-TURNING * dt), push = (swinging + TURNING * swing) * dt;
        swing = (swing + push) * fall;
        swinging = (swinging - TURNING * push) * fall;
      }
      if (fresh) swing = swinging = 0;
      facing = motion.yaw;
      const spun = fresh ? 0 : wrapAngle(motion.yaw + swing - yaw);
      yaw = motion.yaw + swing;
      root.rotation.set(0, yaw, 0);
      const sin = Math.sin(yaw), cos = Math.cos(yaw), k = damp(14, dt), lefty = Boolean(a.lefty);
      const sign = lefty ? -1 : 1, oldX = steadyX, oldZ = steadyZ;
      steadyX += (f.body.vx - steadyX) * k;
      steadyZ += (f.body.vz - steadyZ) * k;
      const run = { ahead: steadyX * sin + steadyZ * cos, left: (steadyX * cos - steadyZ * sin) * sign };
      run.speed = Math.hypot(run.ahead, run.left);
      if (dt > 0 && !fresh) {
        const x = (steadyX - oldX) / dt, z = (steadyZ - oldZ) / dt, slow = damp(9, dt);
        lean[0] += (x * sin + z * cos - lean[0]) * slow;
        lean[1] += ((x * cos - z * sin) * sign - lean[1]) * slow;
        pivot += ((spun * sign) / dt - pivot) * slow;
      }
      look += ((a.look ?? 0) * sign - look) * (fresh ? 1 : damp(9, dt));
      const aside = Math.abs(run.left) / Math.max(0.3, run.speed);
      const stride = Math.max(0.3, strideOf(run.speed, aside) * rig.athlete.leg);
      const pace = Math.min(QUICKEST, (run.speed * style.cadence) / stride)
        + (run.speed < 0.5 ? Math.min(2.2, Math.abs(pivot) * 0.3) : 0);
      phase += pace * dt;
      const clip = a.move ? clipOf(rig.d.id, a.way || a.move, rig.d.alt) : null;
      const t = clip ? Math.min(a.until ?? Infinity, (now - a.at) * (a.rate ?? 1)) : 0;
      const where = clip?.ball.length ? clip.placeAt(clip.loop ? t % clip.length : t) : a.place ?? '';
      const stance = a.stance ?? 'stand', beat = a.beatAt ? a.beat - (a.beatAt - now) * a.beatRate : a.beat;
      const busy = /^bounce/.test(a.place) ? 'dribble' : /^tuck/.test(a.place) ? 'tuck' : a.place === 'both' ? 'ball'
        : stance === 'guard' ? 'guard' : '';

      /** The pose for `ago` seconds before now. */
      const ask = (out, ago) => {
        const s = t - ago * (a.rate ?? 1), time = now - ago;
        gait(under, stance, run.ahead, run.left, phase - pace * ago, time, style, busy, lean, pivot);
        if (/^bounce/.test(where) && !clip) handOnBall(under, where.at(-1), (beat ?? 0) - ago * (a.beatRate ?? 0));
        if (clip) {
          drawClip(clip, s, over);
          if (clip.rim) over[AT.rise] *= rimLift(rig.athlete, clip);
          // Whoever ends up on the ground stays there until he gets up.
          const ending = clip.loop || clip.ends || a.hold ? 1 : smooth(clamp01((clip.length - s) / 0.16));
          if (/^bounce/.test(where)) handOnBall(over, where.at(-1), beat ?? s * 2.1);
          if (ending < 1 && !a.alone) unwind(over);
          const breath = Math.sin(time * 2.1 + style.seed * 6);
          over[AT.c] += breath * 0.7;
          over[AT.h + 1] += breath * 0.003;
          const legs = clip.upper ? LOWER : a.free && !clip.run ? LEGS : null;
          const free = legs ? smooth(clamp01((run.speed - 0.3) / 0.9)) : 0;
          for (let c = 0; c < SIZE; c++) {
            over[c] = under[c] + (over[c] - under[c]) * (a.alone ? 1 : ending) * (legs?.[c] ? 1 - free : 1);
          }
          out.set(over);
        } else {
          out.set(under);
          out[AT.n + 1] += Math.max(-60, Math.min(60, look));
        }
        return lefty ? mirror(out) : out;
      };
      ask(goal, 0);
      const key = `${a.move ? a.move + '@' + a.at : ''}|${stance}|${busy}|${/^bounce/.test(where) ? where : ''}`;
      if (key !== state) {
        // Carry on from here at the speed everything has, and let the difference die away.
        ask(was, MOMENT);
        for (let c = 0; c < SIZE; c++) {
          left[c] = fresh ? 0 : shown[c] + speed[c] * dt - goal[c];
          was[c] = goal[c] - was[c];
        }
        unwind(was);
        for (let c = 0; c < SIZE; c++) pull[c] = fresh ? 0 : speed[c] - was[c] / MOMENT;
        unwind(left);
        [state, since, quick] = [key, 0, 6.2 / Math.max(0.17, (clip?.blend ?? 0.14) * 1.6)];
      } else since += dt;
      const fade = Math.exp(-quick * since);
      for (let c = 0; c < SIZE; c++) {
        const next = goal[c] + (fade > 0.001 ? (left[c] + (pull[c] + quick * left[c]) * since) * fade : 0);
        if (dt > 0) speed[c] = fresh || Math.abs(next - shown[c]) > 180 ? speed[c] : (next - shown[c]) / dt;
        shown[c] = next;
      }
      shown[AT.w] = clamp01(shown[AT.w]);
      const firm = shown[AT.w];
      holding.bat = Boolean(a.bat || a.racquet);
      holding.radius = spec?.radius ?? 0.12;
      rig.athlete.main = lefty ? 1 : 0;
      holding.top = a.racquet ? 1 - rig.athlete.main : rig.athlete.main;
      applyPose(rig, shown, holding, fresh ? 0 : dt);
      root.updateMatrixWorld(true);
      carry(a, spec, lefty ? otherPlace(where) : where, clip, t, now, firm, beat, dt);
      fresh = false;
      face(now, dt, Math.abs(shown[AT.tip]) > 50);
      if (rig.bones) secondary(rig, dt, now);
      rig.ready = rig.performed = true;
    },
    /** Where a clip strikes the ball, in this driver's own space. */
    spotOf: (clip, lefty, sport) => sweetOf(rig, clip, lefty, BALLS[sport], () => {
      applyPose(rig, shown, holding, 0);
      rig.root.updateMatrixWorld(true);
    }, basis),
    hide() {
      for (const g of Object.values(props)) g.visible = false;
      actor.seen = false;
    },
    dispose() {
      for (const g of Object.values(props)) dropGear(g);
    },
  };

  function carry(a, spec, where, clip, t, now, firm, beat, dt) {
    const { root } = rig;
    const passed = where !== place, held = actor.seen;
    if (passed) {
      if (/^(fly|toss|pop)/.test(where)) ball.start.copy(ball.at);
      [place, placeAt] = [where, now];
    }
    let seen = false;
    if (where && spec) {
      if (where === 'tee') {
        ball.at.set(0.02, 0.05 + spec.long * 0.94, 2.2 - teeGone(clip, t));
        ball.q.setFromUnitVectors(Z, Y);
        seen = Boolean(a.alone);
      } else {
        const age = clip && a.alone ? ageOf(clip, t, where, a.lefty) : now - placeAt;
        if (isMeeting(where)) {
          seen = meetAt(rig, where, age, spec, ball, { alone: Boolean(a.alone), gone: () => toGo(clip, t, a.lefty),
            spot: () => actor.spotOf(clip, Boolean(a.lefty), a.sport) });
        } else seen = ballAt(rig, where, age, beat ?? t * 2.1, spec, ball, Boolean(a.alone));
      }
    }
    // From one hand to the other the ball glides instead of being in the next place at once.
    if (passed) slide.copy(last).sub(ball.at);
    if (!held || !seen || fresh || /^(fly|come|drop|tee|snap|meet|rest|toss|pop)/.test(where)
      || slide.length() > 1.2) slide.set(0, 0, 0);
    slide.multiplyScalar(1 - damp(16, dt));
    last.copy(ball.at.add(slide));
    actor.seen = seen;
    // In a game there is one ball, and the field draws it (see view/ball-view.js).
    const mesh = spec && show(a.sport, seen && !a.shared);
    if (mesh) {
      root.localToWorld(mesh.position.copy(ball.at));
      mesh.quaternion.copy(root.quaternion).multiply(ball.q);
    }
    const stick = show('bat', Boolean(a.bat));
    if (stick) {
      batAt(rig, firm, bat);
      root.localToWorld(stick.position.copy(bat.at));
      stick.quaternion.copy(root.quaternion).multiply(bat.q);
    }
    for (const kind of ['racquet', 'paddle']) {
      const one = show(kind, a.racquet === kind);
      if (!one) continue;
      racquetAt(rig, shown, bat, basis);
      root.localToWorld(one.position.copy(bat.at));
      one.quaternion.copy(root.quaternion).multiply(bat.q);
    }
    const mitt = show('glove', Boolean(a.mitt)), hand = a.lefty ? 0 : 1;
    if (mitt) {
      const part = rig.athlete.sides[hand];
      root.localToWorld(mitt.position.copy(part.palm).addScaledVector(DOWN.set(0, 0.085,
        0).applyQuaternion(part.palmQ), 1));
      mitt.quaternion.copy(root.quaternion).multiply(part.palmQ);
      mitt.scale.set(hand ? 1 : -1, 1, 1);
    }
  }
  return actor;
}
/** Everybody jumps as high as they need to for a dunk. */
function rimLift({ reach, hop }, clip) {
  return (RIM + 0.06 - reach) / (hop * Math.max(...clip.poses.map((p) => p[AT.rise])));
}
export const RIM = 3.05;
const Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), DOWN = new Vector3(), basis = new Matrix4();

/** Seconds since the ball reached the place the clip has it in at `t`. */
function ageOf(clip, t, where, lefty) {
  const u = clip.loop ? t % clip.length : t;
  let at = 0;
  for (const [start, place] of clip.ball) if (u >= start && (lefty ? otherPlace(place) : place) === where) at = start;
  return u - at;
}

/** The tee stands still while the kicker, whose travel is drawn as movement of the whole driver, runs up to it. */
const teeGone = (clip, t) => (clip ? travelOf(clip, t).ahead : 0);

/** How far it still carries him before he strikes the ball. */
function toGo(clip, t, lefty) {
  const all = travelOf(clip, hitOf(clip)), done = travelOf(clip, t);
  return { ahead: all.ahead - done.ahead, left: (all.left - done.left) * (lefty ? -1 : 1) };
}

/** How far a clip has carried a driver by `t`, ahead and to the left. */
export function travelOf(clip, t) {
  const step = 1 / 60, out = { ahead: 0, left: 0 };
  for (let s = 0; s < Math.min(t, clip.length); s += step) {
    sampleClip(clip, s, over);
    out.ahead += over[AT.go] * step;
    out.left += over[AT.slip] * step;
  }
  return out;
}
