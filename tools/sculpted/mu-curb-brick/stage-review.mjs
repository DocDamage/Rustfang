import { Matrix4, Raycaster, Vector3 } from 'three';

const relativeTorso = new Matrix4();
const transform = new Matrix4();
const ray = new Raycaster();
const up = new Vector3(0, 1, 0);

function locate(point, joint, palette, offset) {
  const i = offset + joint * 12;
  transform.set(...palette.subarray(i, i + 12), 0, 0, 0, 1);
  return new Vector3(...point).applyMatrix4(transform);
}

/** Verify the moving forearm envelope on Brick's rendered skeleton. */
export function auditBrickForearms(actor, palette, offset, kit, stats) {
  const { arms, joints } = actor.rest;
  const { hands } = actor.mesh.userData.rest;
  stats.forearmKitCrossings ??= 0;
  relativeTorso.set(...palette.subarray(offset + 12, offset + 24), 0, 0, 0, 1).invert();
  for (let side = 0; side < 2; side++) {
    const joint = 4 + side * 2;
    const elbow = locate(joints[joint], joint, palette, offset);
    const wrist = locate(hands[side], joint, palette, offset);
    const end = locate(arms[side].palm, joint, palette, offset);
    const forearm = wrist.clone().sub(elbow);
    const across = forearm.clone().cross(up).normalize();
    const vertical = across.clone().cross(forearm).normalize();
    const probe = elbow.clone();
    for (let i = 0; i < 8; i++) {
      const fraction = .12 + i * .104;
      const point = probe.copy(elbow).lerp(wrist, fraction).applyMatrix4(relativeTorso);
      // The rest core is an oval section at the bib and under the armhole.
      // Measure the inside of a conservative forearm envelope in torso space.
      const width = point.y > 1.43 ? .244 : .239;
      const depth = point.z < 0 ? .177 : .194;
      const dx = point.x / width;
      const dz = (point.z - .006) / depth;
      const distance = Math.hypot(dx,dz);
      const clearance = (distance - 1) * Math.min(width,depth) - (.054 - .014 * fraction);
      stats.forearmTorsoClearanceMin = Math.min(stats.forearmTorsoClearanceMin ?? Infinity, clearance);
    }
    // Probe a central segment and parallel segments around the outer forearm.
    const line = end.clone().sub(elbow);
    ray.far = line.length();
    line.normalize();
    let crosses = false;
    for (const axis of [null, across, vertical]) {
      for (const sign of axis ? [-1,1] : [0]) {
        probe.copy(elbow);
        if (axis) probe.addScaledVector(axis, .035 * sign);
        ray.set(probe, line);
        if (ray.intersectObject(kit, false).length) crosses = true;
      }
    }
    if (crosses) stats.forearmKitCrossings += 1;
    stats.forearmsChecked = (stats.forearmsChecked ?? 0) + 1;
  }
}

