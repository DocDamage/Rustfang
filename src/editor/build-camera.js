// A free camera over the arena: slide it about, turn it, tilt it, zoom it.
import { Vector3 } from 'three';
import { BUILD } from '../config/build.js';
import { ARENA } from '../config/arena.js';
import { clamp, damp } from '../core/maths.js';

const near = new Vector3();
const far = new Vector3();

export function createBuildCamera(camera) {
  const goal = { x: 0, z: 0, yaw: 0, pitch: BUILD.pitch, distance: BUILD.distance };
  const now = { ...goal };
  const eye = { x: 0, y: 0, z: 0 };

  return {
    goal, now,
    lookAt(x, z, yaw) {
      Object.assign(goal, { x, z, yaw });
      Object.assign(now, goal);
    },
    /** Slides over the ground: `right` and `ahead` are as seen on screen, in metres. */
    slide(right, ahead) {
      const sin = Math.sin(goal.yaw);
      const cos = Math.cos(goal.yaw);
      goal.x = clamp(goal.x + sin * ahead - cos * right, -ARENA.reach, ARENA.reach);
      goal.z = clamp(goal.z + cos * ahead + sin * right, -ARENA.reach, ARENA.reach);
    },
    turn(yaw, pitch) {
      goal.yaw += yaw;
      goal.pitch = clamp(goal.pitch + pitch, BUILD.pitchMin, BUILD.pitchMax);
    },
    zoom(share) {
      goal.distance = clamp(goal.distance * share, BUILD.nearest, BUILD.farthest);
    },
    update(dt) {
      const k = damp(BUILD.follow, dt);
      for (const key of Object.keys(goal)) now[key] += (goal[key] - now[key]) * k;
      const flat = Math.cos(now.pitch) * now.distance;
      camera.up.set(0, 1, 0);
      camera.position.set(now.x - Math.sin(now.yaw) * flat, Math.sin(now.pitch) * now.distance + 1.5,
        now.z - Math.cos(now.yaw) * flat);
      camera.lookAt(now.x, 1.5, now.z);
      if (camera.fov !== BUILD.fov) {
        camera.fov = BUILD.fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      Object.assign(eye, { x: camera.position.x, y: camera.position.y, z: camera.position.z });
    },
    /** The line of sight through a point on screen (-1 to 1 each way), as { from, to }. */
    ray(sx, sy) {
      near.set(sx, sy, 0.5).unproject(camera).sub(camera.position).normalize();
      far.copy(camera.position).addScaledVector(near, BUILD.farthest * 3);
      return { from: eye, to: { x: far.x, y: far.y, z: far.z } };
    },
  };
}

/** Where a line of sight crosses a level height, or null when it never does. */
export function crossLevel({ from, to }, y) {
  const fall = to.y - from.y;
  const t = fall === 0 ? -1 : (y - from.y) / fall;
  return t > 0 && t <= 1 ? { x: from.x + (to.x - from.x) * t, y, z: from.z + (to.z - from.z) * t } : null;
}
