// Chase the car under the entrance canopy. Measure clearance at the eye, which follows
// the vehicle across the threshold several metres later on entry and earlier on exit.
import { Vector3 } from 'three';
import { clamp, clamp01, damp, lerp, smooth } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';

const offsets = [-1, 0, 1];
const insideCar = { distance: 5.1, height: 1.95, look: 1.45, side: 0, fov: 78 };

export function createVenueCamera(camera) {
  const anchor = new Vector3();
  let room = null;
  let depth = 0;
  let blend = 0;
  let arm = 1;

  function locate({ venues, indoorRooms }, { x, y, z }, look, car) {
    const last = room;
    room = null;
    blend = 0;
    for (const r of indoorRooms ?? venues ?? []) {
      const reach = Math.max(36, Math.hypot(r.D, Math.max(Math.abs(r.L), Math.abs(r.R))) + 2);
      if (Math.abs(x - r.x) > reach || Math.abs(z - r.z) > reach || y >= r.y + r.H - .2 || y < r.y - 1.2) continue;
      const [u, v] = r.local(x, z);
      if (r.occupies && v >= 0 && !r.occupies(u, v)) continue;
      if (u < r.L || u > r.R || v > r.D || v < -15) continue;
      // Crossing the entrance along the street should preserve the normal chase height.
      const yaw = look ? look.yaw + (look.back ? Math.PI : 0) : 0;
      const aim = look ? r.signum * (r.c * Math.cos(yaw) - r.t * Math.sin(yaw)) : -1;
      if ((v < 0 && !car) || (v < -12 && aim >= 0)) continue;
      const toward = smooth(clamp01((Math.abs(aim) - .26) / .55));
      const lateral = smooth(clamp01((4 - Math.abs(u - r.door)) / 2)) * toward;
      const approach = lerp(lateral, 1, smooth(clamp01((v + 2) / 2))) * smooth(clamp01((v + 8) / 6));
      if ((room && approach <= blend) || (v < -2 && !lateral)) continue;
      room = r;
      blend = approach;
      depth = v;
    }
    if (room !== last) arm = 1;
    return room;
  }

  function frame(goal, key) {
    return lerp(goal[key], insideCar[key], blend);
  }

  /** Sweep the camera arm against the actual door jambs, partitions and furniture.
   * Retract on the first obstructed frame and ease back out after the corner clears. */
  function clear(set, motion, target, car, dt) {
    if (!room) return;
    const p = camera.position;
    const { y, H, clear } = room;
    const [, eyeDepth] = room.local(p.x, p.z);
    const open = smooth(clamp01((Math.min(eyeDepth, depth) - .4) / 2.2));
    const upper = y + lerp(clear - .31, H - .4, open);
    // Looking back while leaving, the eye can still be inside when the car is across the street.
    const canopy = smooth(clamp01((eyeDepth + 6.3) / 3.5));
    const duck = eyeDepth > depth ? Math.max(blend, canopy) : blend;
    const high = Math.max(y + .65, Math.min(upper, motion.y + (car ? 1.75 : 2.8)));
    anchor.set(motion.x, high, motion.z);
    p.y = lerp(p.y, clamp(p.y, Math.min(high + .12, upper), upper), duck);
    const dx = p.x - anchor.x, dz = p.z - anchor.z;
    const span = Math.max(.001, Math.hypot(dx, dz));
    const pad = Math.min(.55, camera.near * camera.aspect * Math.tan(camera.fov * Math.PI / 360));
    let hit = 1;
    for (const side of offsets) {
      const x = dz / span * side * pad;
      const z = -dx / span * side * pad;
      hit = Math.min(hit, castSegment(set, anchor.x, high, anchor.z, p.x + x, p.y, p.z + z));
    }
    const limit = hit < 1 ? Math.max(0, hit - .32 / span) : 1;
    arm = Math.min(limit, lerp(arm, 1, damp(9, dt)));
    p.lerp(anchor, 1 - arm);
    // In a tight corner look forward over the hood instead of tilting into the roof.
    const lead = smooth(clamp01((3.4 - span * arm) / 2.5));
    target.x = lerp(target.x, anchor.x - dx / span * 3, lead);
    target.z = lerp(target.z, anchor.z - dz / span * 3, lead);
    target.y = lerp(lerp(target.y, Math.min(target.y, upper), duck), high, lead);
  }

  return { locate, frame, clear };
}
