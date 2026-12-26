// Tombhaul goes up a wall the way he goes up a hill: he leans on it until it gives, and stamps his way up what is left.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -0.9;

const HANG = pose({
  hip: [0, -0.1, -0.5], hipRot: [0.05, 0, 0], chest: [0.1, 0, 0], head: [-0.4, 0],
  handL: [1.25, 1.0, 1.25], handR: [-1.25, 1.0, 1.25], elbowL: 0.9, elbowR: 0.9,
  footL: [0.8, 0.6, 0.7, TOES], footR: [-0.8, 0.6, 0.7, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.55, -0.75], hipRot: [0.3, 0, 0], chest: [0.25, 0, 0], head: [-0.6, 0], handL: [1.3, 1.2, 1.2],
  handR: [-1.3, 1.2, 1.2], footL: [0.85, 0.95, 0.7, TOES], footR: [-0.85, 0.95, 0.7, TOES],
}, HANG);

const REST = pose({ handL: [1.6, -0.9, -0.1], chest: [0.1, 0.5, 0.12], head: [-0.1, 0.7] }, HANG);

/** Both arms up together, then both boots: hop, hop, hop, and bricks down his neck. */
export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    copyPose(out, REST);
    out[AT.head + 1] += Math.sin(s.now * 1.1) * 0.4;
    out[AT.chest] -= Math.max(0, Math.sin(s.now * 8)) * 0.05; // he is laughing at whoever cannot
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const u = (phase * 2) % 1;
  const reach = u < 0.4 ? Math.sin((u / 0.4) * Math.PI * 0.5) : 1 - (u - 0.4) / 0.6; // up fast, hauled down slowly
  for (const [hand, foot, side] of [[AT.handL, AT.footL, 1], [AT.handR, AT.footR, -1]]) {
    out[hand] = side * 1.25 + dx * (reach - 0.5) * 1.1;
    out[hand + 1] = 0.5 + dy * (reach - 0.5) * 1.6 + 0.4;
    out[hand + 2] = 1.25 - Math.sin(Math.min(1, u / 0.4) * Math.PI) * 0.6;
    out[foot + 1] = 0.5 + (1 - reach) * 0.75 * Math.max(0.2, dy);
    out[foot] += dx * (0.5 - reach) * 0.6;
  }
  out[AT.hip + 1] += (reach - 0.5) * 0.3 * dy;
  out[AT.hipRot] = 0.05 + (1 - reach) * 0.25;
  out[AT.hipRot + 2] = -dx * 0.3;
  if (dy < -0.3) out[AT.head] = 0.5;
  return out;
}
