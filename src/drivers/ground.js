import { Matrix4, Quaternion, Vector3 } from 'three';

const transform = new Matrix4(), point = new Vector3();

// Cache real soles in ankle space, including the extended toes on creature boots.
// Each frame only needs the height row of the two local transforms.
function supportPoints({ bodyMesh, skeleton }, bone, sole) {
  const { position, skinIndex, skinWeight } = bodyMesh.geometry.attributes;
  const id = skeleton.bones.indexOf(bone);
  const points = [];
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== id || skinWeight.getX(i) < .5 || (!sole && position.getY(i) > .26)) continue;
    point.fromBufferAttribute(position, i).applyMatrix4(skeleton.boneInverses[id]);
    points.push(point.x, point.y, point.z);
  }
  return new Float32Array(points);
}

function lowest(rig, bone, points) {
  transform.identity();
  for (; bone && bone !== rig.root; bone = bone.parent) {
    bone.updateMatrix();
    transform.premultiply(bone.matrix);
  }
  const m = transform.elements;
  let height = Infinity;
  for (let j = 0; j < points.length; j += 3) {
    const y = points[j]*m[1] + points[j+1]*m[5] + points[j+2]*m[9] + m[13];
    if (y < height) height = y;
  }
  return height;
}

export function groundFeet(rig, enabled, dt, run) {
  if (!rig.bodyMesh || !rig.bones.foot0 || !rig.bones.foot1) return;
  let height = Infinity;
  if (enabled) {
    rig.soles ??= [rig.bones.foot0, rig.bones.foot1].map(ankle => {
      const points = supportPoints(rig, ankle, true);
      let toe = 0;
      for (let i = 2; i < points.length; i += 3) toe = Math.max(toe, points[i]);
      return { ankle, points, long: Math.min(1, Math.max(0, (toe - .23) * 4)) };
    });
    for (const { ankle, points } of rig.soles) height = Math.min(height, lowest(rig, ankle, points));
  }
  // Allow flight between running steps. Ease the release after foot strike
  // without feeding the offset back into the controls or the collision body.
  const target = height < Infinity ? Math.max(-.035, Math.min(.2, .004 - height)) : 0;
  const previous = rig.soleOffset ?? target;
  const smooth = target + (previous - target) * Math.exp(-dt * (24 - run * 8));
  rig.soleOffset = enabled ? Math.max(smooth, target - .004) : smooth;
  rig.bones.hips.position.y += rig.soleOffset;
}

const axis = new Vector3(), q = new Quaternion();

// Let long wings trail back on contact. Rotate at the shoulder
// after the spring solve so the links cannot stretch or gain bounce energy.
export function clearTrain(rig) {
  if (!rig.bodyMesh || !rig.chains) return;
  for (const chain of rig.chains) {
    if (!chain.bones[0].startsWith('wing')) continue;
    const base = rig.bones[chain.bones[0]], tip = rig.bones[chain.bones.at(-1)];
    const points = chain.support ??= supportPoints(rig, tip, false);
    if (!points.length) continue;
    const gap = .015;
    let y = lowest(rig, tip, points);
    if (y >= gap) continue;
    axis.set(1, 0, 0);
    q.identity();
    for (let node = base.parent; node && node !== rig.root; node = node.parent) {
      q.premultiply(node.quaternion);
    }
    axis.applyQuaternion(q.invert());
    for (let j = 0; j < 7 && y < gap; j++) {
      base.quaternion.premultiply(q.setFromAxisAngle(axis, Math.min(.12, (gap-y)*1.8)));
      y = lowest(rig, tip, points);
    }
    base.updateWorldMatrix(false, true);
  }
}
