import { reducedMotion } from '../core/input/accessibility.js';
// The camera: chase view for cars, over the shoulder for robots, further back on walls, one smooth blend between.
import { Quaternion, Vector3 } from 'three';
import { CAMERA } from '../config/camera.js';
import { CITY } from '../config/city.js';
import { HEAVY } from '../config/props.js';
import { CAR } from '../core/fighter.js';
import { clamp, clamp01, damp, lerp, smooth, wrapAngle } from '../core/maths.js';
import { isAloft } from '../ultimates/special.js';
import { createReading, nearCurve, readCurve } from '../physics/curves.js';
import { groundAt, castSegment } from '../physics/queries.js';
import { createIntro } from './camera-intro.js';
import { createCombatFrame } from './combat-frame.js';
import { createVenueCamera } from './venue-camera.js';
import { keepFacing } from './tilt.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };
const pivot = new Vector3();
const away = new Vector3();
const level = new Quaternion();
const goalTilt = new Quaternion();
const reading = createReading();
const shadow = new Vector3();
const KEYS = ['distance', 'height', 'look', 'side', 'fov'];

const staged = (f, now) => f.tie.kind === 'finish' || now - f.finish.doneAt < CAMERA.asideHold;

function framingFor(f, airTime, indoors, cinema) {
  if (cinema) return CAMERA.ring;
  if (f.grab.item?.spec.size >= HEAVY) return CAMERA.haul;
  if (f.climb.active) return CAMERA.climb;
  if (indoors) return f.form === CAR ? CAMERA.roomCar : CAMERA.roomRobot;
  if (f.form === CAR) return CAMERA.car;
  return airTime > 0.22 ? CAMERA.air : CAMERA.robot;
}

/** How far to swing round so that two fighters locked together are seen from the side. */
function sideOn(f, yaw, now) {
  if (!staged(f, now)) return 0;
  const turns = [1, -1].map((side) => wrapAngle(f.yaw + side * CAMERA.aside - yaw));
  const turn = Math.abs(turns[0]) < Math.abs(turns[1]) ? turns[0] : turns[1];
  return clamp(turn, -CAMERA.asideMost, CAMERA.asideMost);
}

export function createCameraRig(camera, f, options = {}, scene) {
  const melee = scene && createCombatFrame(scene, f);
  const frame = { ...CAMERA.car };
  const focus = new Vector3(f.body.x, f.body.y, f.body.z);
  const intro = createIntro(camera, focus);
  const venue = createVenueCamera(camera);
  const seen = [new Vector3(), new Vector3(), new Vector3()];
  const tilt = new Quaternion();
  let { turned } = f.body.ride;
  let airTime = 0;
  let lift = 0;
  let back = 0;
  let around = 0;
  let rush = 0;
  let trauma = 0;
  let floor = 0;
  let close = 0;

  function follow(motion, dt) {
    if (isAloft(f)) { // nothing to see up there
      motion = shadow.copy(f.super);
    }
    const far = Math.hypot(motion.x - focus.x, motion.z - focus.z) > 30;
    const flat = far ? 1 : damp(CAMERA.follow, dt);
    const up = far ? 1 : damp(f.body.ride.on ? CAMERA.follow * 1.4 : CAMERA.followY, dt);
    focus.x += (motion.x - focus.x) * flat;
    focus.z += (motion.z - focus.z) * flat;
    focus.y += (motion.y - focus.y) * up;
  }

  /** Leans with the road on loops and walls, and levels off again in the air. */
  function lean(dt) {
    const { ride } = f.body;
    keepFacing(tilt, ride.turned - turned);
    turned = ride.turned;
    goalTilt.copy(ride.vert ? level : f.body.tilt);
    tilt.slerp(goalTilt, damp(ride.on ? CAMERA.leanRide : CAMERA.leanAir, dt));
    camera.up.set(0, 1, 0).applyQuaternion(tilt);
  }

  function place(look, distance, shift) {
    const yaw = look.yaw + back * Math.PI + around;
    const pitch = look.pitch + Math.atan2(frame.height - frame.look, frame.distance);
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    pivot.set(-cos * frame.side, frame.look, sin * frame.side).applyQuaternion(tilt).add(focus);
    if (shift) pivot.add(shift);
    const flat = Math.cos(pitch) * distance;
    camera.position.set(-sin * flat, Math.sin(pitch) * distance, -cos * flat).applyQuaternion(tilt).add(pivot);
  }

  /** Keeps the view on the open side of ramps, bowls and loops. */
  function clearCurves({ curves }) {
    const p = camera.position;
    for (const c of curves) {
      if (!nearCurve(c, p.x, p.y, p.z, 2)) continue;
      readCurve(c, p.x, p.y, p.z, reading, f.body.ride.curve === c ? f.body.ride.turn : -1);
      const push = CAMERA.minGround * 1.5 - reading.d;
      if (reading.inside && push > 0 && push < 7) p.addScaledVector(away.set(reading.nx, reading.ny, reading.nz), push);
    }
  }

  function clearGround(world, dt) {
    const p = camera.position;
    // On a steep curve the blocks behind it are not ground, and `clearCurves` keeps the view inside.
    const { ride } = f.body;
    const curving = ride.on && ride.ny < 0.8;
    floor = curving ? 0 : groundAt(world.colliders, p.x, p.z, Math.max(p.y, focus.y + 1.2), 0, 0.3, ground).y;
    floor = Math.max(floor, CITY.water);
    const needed = Math.max(0, floor + CAMERA.minGround - p.y);
    lift = needed > lift ? lerp(lift, needed, damp(22, dt)) : lerp(lift, needed, damp(7, dt));
    p.y += lift;
  }

  /** The last word on height: no blend or shake may push the camera into the ground. */
  function stayAbove() {
    camera.position.y = Math.max(camera.position.y, floor + CAMERA.minGround * 0.6);
  }

  function shake(now, dt, world, motion) {
    trauma = Math.max(0, trauma - trauma * damp(CAMERA.shakeDecay, dt) - dt * 0.02);
    if (reducedMotion(options)) trauma = 0;
    const power = trauma * trauma * CAMERA.shakeMax * (options.shake ?? 1);
    camera.position.x += Math.sin(now * 71) * power;
    camera.position.y += Math.sin(now * 83 + 1) * power;
    stayAbove();
    venue.clear(world.colliders, motion, pivot, f.form === CAR, dt);
    camera.lookAt(pivot);
    camera.rotateZ(Math.sin(now * 59) * power * 0.05);
  }

  return {
    focus,
    shake: (amount) => { trauma = Math.min(1, trauma + amount); },
    snap(motion) {
      melee?.reset();
      focus.set(motion.x, motion.y, motion.z);
    },
    /** Points on the fighter that buildings may not hide. */
    points(motion) {
      const x = -Math.cos(motion.yaw) * 0.5;
      const z = Math.sin(motion.yaw) * 0.5;
      seen[0].set(0, 0.9, 0);
      seen[1].set(x, 2.6, z);
      seen[2].set(-x, 1.8, -z);
      goalTilt.copy(f.body.tilt);
      for (const p of seen) p.applyQuaternion(goalTilt).add(motion);
      return seen;
    },
    update(motion, look, world, dt, now) {
      if(f.passenger){
        const yaw=motion.yaw+(look.back?Math.PI:0),s=Math.sin(yaw),c=Math.cos(yaw);
        const hall=f.passenger.walk;
        const d=hall?7.2:f.passenger.ride.bumper?8:12;
        focus.set(motion.x,motion.y+1.5,motion.z);
        camera.up.set(0,1,0);
        camera.position.set(motion.x-d*s,motion.y+(hall?2.92:5),motion.z-d*c);
        if(f.passenger.ride.service&&!hall&&!f.passenger.tunnel){
          // Keep the roof in view beneath short overpasses. Try a lower chase
          // angle before shortening the camera arm.
          const reach=()=>castSegment(world.colliders,focus.x,focus.y,focus.z,
            camera.position.x,camera.position.y,camera.position.z);
          if(reach()<1){
            camera.position.y=motion.y+2.65;
            const clear=reach();
            if(clear<1)camera.position.lerp(focus,1-Math.max(0,clear-.05));
          }
        }
        camera.lookAt(motion.x+4*s,motion.y+1,motion.z+4*c);
        return;
      }
      airTime = f.body.grounded || f.climb.active ? 0 : airTime + dt;
      const cinema = staged(f, world.time) && !options.reducedMotion;
      const room = venue.locate(world.colliders, motion, look, f.form === CAR);
      const inside = world.ruin?.hulls.roomAt(f.body.x, f.body.y, f.body.z);
      const goal = framingFor(f, airTime, inside || (room && f.form !== CAR), cinema);
      const k = damp(CAMERA.blend, dt);
      for (const key of KEYS) {
        const value = room && goal === CAMERA.car ? venue.frame(goal, key) : goal[key];
        frame[key] += (value - frame[key]) * k;
      }
      const speed = Math.hypot(f.body.vx, f.body.vz, Math.max(0, f.climb.up));
      rush += ((f.state === 'ok' ? smooth(clamp01((speed - 22) / 36)) : 0) - rush) * damp(6, dt);
      back = look.back ? 1 : 0;
      const angle = cinema ? sideOn(f, look.yaw, world.time) : 0;
      around += (angle - around) * damp(CAMERA.asideRate, dt);
      follow(motion, dt);
      const beat = cinema && f.tie.kind === 'finish' ? (f.tie.step ?? 0) / 5 : 0;
      close += (beat - close) * damp(CAMERA.slowZoomRate, dt);
      lean(dt);
      const calm = reducedMotion(options);
      if (calm) rush = close = around = 0;
      const distance = (frame.distance + rush * CAMERA.speedPull) * (1 - close * CAMERA.slowZoom);
      const shift = melee?.update(dt, cinema, calm);
      place(look, (distance + (shift?.distance ?? 0)) * (options.cameraDistance ?? 1), shift);
      if (world.colliders.curves.length) {
        clearCurves(world.colliders);
      }
      clearGround(world, dt);
      intro.blend(dt);
      shake(now, dt, world, motion);
      const fov = frame.fov + rush * CAMERA.speedFov + (options.fov ?? 68) - 68;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    },
    /** Circles somebody else's fight from further back, once the player is out. */
    circle(motion, world, dt, now) {
      venue.locate(world.colliders, motion, null, f.form === CAR);
      follow(motion, dt);
      const angle = now * 0.16;
      const { watchBack, watchUp } = CAMERA;
      camera.up.set(0, 1, 0);
      pivot.set(focus.x, focus.y + 2, focus.z);
      camera.position.set(focus.x + Math.sin(angle) * watchBack, focus.y + watchUp,
        focus.z + Math.cos(angle) * watchBack);
      clearGround(world, dt);
      shake(now, dt, world, motion);
    },
    /** Before a match: low and in front, looking up at the fighter while it shows off. */
    present(motion, look, dt) {
      follow(motion, dt);
      const angle = look.yaw + CAMERA.presentAngle;
      camera.up.set(0, 1, 0);
      pivot.set(focus.x, focus.y + 2.5, focus.z);
      camera.position.set(focus.x + Math.sin(angle) * CAMERA.presentBack, focus.y + 1.5,
        focus.z + Math.cos(angle) * CAMERA.presentBack);
      camera.lookAt(pivot);
      intro.hold();
    },
    /** A slow circle around the car for the title screen. */
    orbit(motion, dt, now) {
      follow(motion, dt);
      const angle = now * 0.22 + 0.6;
      camera.up.set(0, 1, 0);
      // Looks past the fighter, so it stands beside the title instead of behind it.
      const aside = CAMERA.titleAside * Math.min(1, camera.aspect / 1.78);
      pivot.set(focus.x - Math.cos(angle) * aside, focus.y + 2.3, focus.z + Math.sin(angle) * aside);
      camera.position.set(focus.x + Math.sin(angle) * CAMERA.titleBack, focus.y + 2.4,
        focus.z + Math.cos(angle) * CAMERA.titleBack);
      camera.lookAt(pivot);
      intro.hold();
    },
  };
}
