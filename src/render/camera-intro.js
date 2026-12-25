// Carries the camera around the car, from the title screen's circle to the chase view.
import { clamp01, lerp, smooth, wrapAngle } from '../core/maths.js';

const SECONDS = 0.9;

export function createIntro(camera, focus) {
  const from = { angle: 0, distance: 0, height: 0 };
  let left = 0;

  const angleOf = (p) => Math.atan2(p.x - focus.x, p.z - focus.z);
  const distanceOf = (p) => Math.hypot(p.x - focus.x, p.z - focus.z);

  return {
    /** Remembers where the title camera is now. */
    hold() {
      from.angle = angleOf(camera.position);
      from.distance = distanceOf(camera.position);
      from.height = camera.position.y - focus.y;
      left = 1;
    },
    blend(dt) {
      if (left <= 0) return;
      left = Math.max(0, left - dt / SECONDS);
      const k = smooth(clamp01(1 - left));
      const p = camera.position;
      const angle = from.angle + wrapAngle(angleOf(p) - from.angle) * k;
      const distance = lerp(from.distance, distanceOf(p), k);
      const height = lerp(from.height, p.y - focus.y, k);
      p.set(focus.x + Math.sin(angle) * distance, focus.y + height, focus.z + Math.cos(angle) * distance);
    },
  };
}
