// Feet that stay where they were put down. Strides are driven by distance, never by time.
import { clamp01, lerp, lerpAngle, smooth } from '../../core/maths.js';
import { groundAt } from '../../physics/queries.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

const createFoot = () => ({
  x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fromX: 0, fromY: 0, fromZ: 0, fromYaw: 0, step: 1, swinging: false,
});

export function createFeet() {
  return { left: createFoot(), right: createFoot(), phase: 0, fresh: true };
}

function floorAt(world, x, z, y) {
  return groundAt(world.colliders, x, z, y, 0.95, 0.1, ground).y;
}

function lift(foot) {
  foot.fromX = foot.x;
  foot.fromY = foot.y;
  foot.fromZ = foot.z;
  foot.fromYaw = foot.yaw;
}

function swing(foot, u, x, y, z, yaw, height) {
  const k = smooth(clamp01(u));
  foot.x = lerp(foot.fromX, x, k);
  foot.z = lerp(foot.fromZ, z, k);
  foot.y = lerp(foot.fromY, y, k) + Math.sin(clamp01(u) * Math.PI) * height;
  foot.yaw = lerpAngle(foot.fromYaw, yaw, k);
  foot.pitch = Math.sin(clamp01(u) * Math.PI) * 0.75 * (1 - u) - Math.sin(clamp01(u) * Math.PI) * 0.45 * u;
}

/** Puts both feet under the body at once, after a landing or a flip. */
function reset(feet, at, world, rig) {
  [feet.left, feet.right].forEach((foot, i) => {
    const home = rig.stance[i];
    foot.x = at.x + Math.cos(at.yaw) * home.x + Math.sin(at.yaw) * home.z;
    foot.z = at.z - Math.sin(at.yaw) * home.x + Math.cos(at.yaw) * home.z;
    foot.y = floorAt(world, foot.x, foot.z, at.y);
    foot.yaw = at.yaw + home.yaw;
    foot.pitch = 0;
    foot.step = 1;
    foot.swinging = false;
  });
}

function stride(feet, at, speed, world, rig) {
  const pace = clamp01(speed / 18);
  const length = lerp(rig.strideSlow, rig.strideFast, pace);
  const stance = lerp(rig.stanceSlow, rig.stanceFast, pace);
  feet.phase = (feet.phase + at.moved / length) % 1;
  const dx = at.vx / speed;
  const dz = at.vz / speed;
  [feet.left, feet.right].forEach((foot, i) => {
    const phase = (feet.phase + i * 0.5) % 1;
    foot.step = 1;
    if (phase < stance) {
      if (foot.swinging) foot.y = floorAt(world, foot.x, foot.z, at.y);
      foot.swinging = false;
      foot.pitch = 0;
      return;
    }
    if (!foot.swinging) lift(foot);
    foot.swinging = true;
    const ahead = (1 - phase) * length + (stance * length) / 2;
    const side = i === 0 ? rig.runWidth : -rig.runWidth;
    const x = at.x + dx * ahead + Math.cos(at.yaw) * side;
    const z = at.z + dz * ahead - Math.sin(at.yaw) * side;
    const height = rig.stepLift * lerp(0.5, 1.15, pace);
    swing(foot, (phase - stance) / (1 - stance), x, floorAt(world, x, z, at.y), z, at.yaw, height);
  });
}

/** Standing still: one foot at a time shuffles back into the fighting stance. */
function shuffle(feet, at, dt, world, rig) {
  [feet.left, feet.right].forEach((foot, i) => {
    const other = i === 0 ? feet.right : feet.left;
    const home = rig.stance[i];
    const x = at.x + Math.cos(at.yaw) * home.x + Math.sin(at.yaw) * home.z;
    const z = at.z - Math.sin(at.yaw) * home.x + Math.cos(at.yaw) * home.z;
    if (foot.swinging && foot.step >= 1) {
      lift(foot);
      foot.step = 0;
    }
    if (foot.step >= 1) {
      const off = Math.hypot(foot.x - x, foot.z - z);
      if (off < rig.idleStep || other.step < 0.6) return;
      lift(foot);
      foot.step = 0;
    }
    foot.swinging = false;
    foot.step = Math.min(1, foot.step + dt / rig.idleStepTime);
    swing(foot, foot.step, x, floorAt(world, x, z, at.y), z, at.yaw + home.yaw, 0.28);
  });
}

/** `at` is { x, y, z, yaw, vx, vz, moved, grounded } for this frame. */
export function updateFeet(feet, at, dt, world, rig) {
  if (!at.grounded) {
    feet.fresh = true;
    return;
  }
  if (feet.fresh) reset(feet, at, world, rig);
  feet.fresh = false;
  const speed = Math.hypot(at.vx, at.vz);
  if (speed > 1.5) stride(feet, at, speed, world, rig);
  else shuffle(feet, at, dt, world, rig);
}
