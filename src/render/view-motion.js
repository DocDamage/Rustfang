// Smooth on-screen movement between simulation ticks, including across steps, corners and flips.
import { SIM } from '../config/sim.js';
import { damp, lerp, lerpAngle, wrapAngle } from '../core/maths.js';

const SETTLE = 17; // how fast sudden position changes are absorbed
const SETTLE_TURN = 15;

export function createMotion(f) {
  return {
    x: f.body.x, y: f.body.y, z: f.body.z, yaw: f.yaw, moved: 0, rise: 0, speed: 0,
    offX: 0, offY: 0, offZ: 0, offYaw: 0, rawX: f.body.x, rawY: f.body.y, rawZ: f.body.z, rawYaw: f.yaw,
    turned: f.body.ride.turned,
  };
}

/**
 * Updates the drawn position. Jumps the simulation makes in one tick are spread over a few frames.
 * Returns how far the meaning of "forward" turned since the last frame.
 */
export function updateMotion(m, f, alpha, dt) {
  const { prev, body } = f;
  const x = lerp(prev.x, body.x, alpha);
  const y = lerp(prev.y, body.y, alpha);
  const z = lerp(prev.z, body.z, alpha);
  const yaw = lerpAngle(prev.yaw, f.yaw, alpha);
  const turned = body.ride.turned - m.turned;
  m.turned += turned;
  m.rawYaw += turned;
  m.yaw += turned;
  const dx = x - m.rawX;
  const dy = y - m.rawY;
  const dz = z - m.rawZ;
  const step = Math.max(dt, SIM.tick);
  const speed = Math.hypot(body.vx, body.vz);
  const rising = body.ride.on ? speed : Math.abs(body.vy) + Math.abs(f.climb.up);
  const allowedFlat = speed * step * 1.7 + 0.28;
  const allowedUp = rising * step * 1.7 + 0.22;
  const flat = Math.hypot(dx, dz);
  const far = flat > 12 || Math.abs(dy) > 12;
  if (far) {
    m.offX = 0;
    m.offY = 0;
    m.offZ = 0;
  } else {
    if (flat > allowedFlat) {
      m.offX -= dx;
      m.offZ -= dz;
    }
    if (Math.abs(dy) > allowedUp) m.offY -= dy;
  }
  const turn = wrapAngle(yaw - m.rawYaw);
  if (Math.abs(turn) > 0.32) m.offYaw = wrapAngle(m.offYaw - turn);
  const k = 1 - damp(SETTLE, dt);
  m.offX *= k;
  m.offY *= k;
  m.offZ *= k;
  m.offYaw *= 1 - damp(SETTLE_TURN, dt);
  m.rawX = x;
  m.rawY = y;
  m.rawZ = z;
  m.rawYaw = yaw;
  const oldX = m.x;
  const oldY = m.y;
  const oldZ = m.z;
  m.x = x + m.offX;
  m.y = y + m.offY;
  m.z = z + m.offZ;
  m.yaw = yaw + m.offYaw;
  m.moved = far ? 0 : body.ride.on ? speed * dt : Math.hypot(m.x - oldX, m.z - oldZ);
  m.rise = far ? 0 : m.y - oldY;
  return turned;
}
