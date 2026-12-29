// Auxiliary skin bones never sit on the IK chain. Upper limbs shed some axial
// twist near the torso. Distal limbs pick up rotation toward wrist and boot.
import { Bone, Quaternion, Vector3 } from 'three';

const cache = new WeakMap();
const identity = new Quaternion(), twist = new Quaternion();
const shapes = [
  ['shoulderRoll','arm','hand',true],
  ['forearmRoll','hand','wrist',false],
  ['thighRoll','leg','shin',true],
  ['ankleRoll','shin','foot',false],
];

function paint(geometry, rest, order) {
  const { position, skinIndex, skinWeight } = geometry.attributes;
  const plans = [], point = new Vector3();
  const ids = skinIndex.array, weights = skinWeight.array;
  for (const i of [0,1]) for (const [label, start, end, proximal] of shapes) {
    const parent = start+i, target = end+i, name = label+i;
    const id = order.findIndex(b=>b.name===parent), next = order.length + plans.length;
    if (id<0 || !rest[target] || rest[name] || next>=256) continue;
    const axis = rest[target].clone().sub(rest[parent]), length = axis.length();
    if (length < .01) continue;
    axis.normalize();
    let used = false;
    for (let v=0; v<position.count; v++) {
      const base = 4*v;
      if (ids[base]!==id || weights[base]<128 || weights[base+3]) continue;
      const t = point.fromBufferAttribute(position,v).sub(rest[parent]).dot(axis)/length;
      if (t<-.1 || t>1.08) continue;
      const d = proximal ? 1-t : t;
      const startAt = label==='ankleRoll' ? .72 : .18;
      const u = Math.min(1,Math.max(0,(d-startAt)/(1-startAt)));
      const influence = Math.round(weights[base]*u*u*(3-2*u)*.84);
      if (!influence) continue;
      let slot=base+1;
      while(weights[slot]) slot++;
      weights[base]-=influence;
      ids[slot]=next;
      weights[slot]=influence;
      used = true;
    }
    if (used) plans.push({parent,target,name,axis,proximal,ankle:label==='ankleRoll'});
  }
  cache.set(geometry,plans);
  return plans;
}

export function bindCorrectives(geometry,bones,rest,order) {
  const plans = cache.get(geometry) ?? paint(geometry,rest,order);
  for (const plan of plans) {
    const {name,parent,target,proximal} = plan;
    const bone = bones[name] = new Bone();
    bone.name = name;
    rest[name] = rest[proximal?parent:target].clone();
    bone.position.subVectors(rest[name],rest[parent]);
    bones[parent].add(bone);
    order.push(bone);
  }
  Object.defineProperty(bones,'correctives',{value:plans});
}

export function poseCorrectives({bones}) {
  if (!bones?.correctives) return;
  for (const {name,parent,target,axis,proximal,ankle} of bones.correctives) {
    const q = bones[proximal?parent:target].quaternion;
    const out = bones[name].quaternion;
    if (ankle) {
      out.copy(identity).slerp(q,.38);
      continue;
    }
    const projection = axis.x*q.x + axis.y*q.y + axis.z*q.z;
    twist.set(axis.x*projection,axis.y*projection,axis.z*projection,q.w).normalize();
    if (proximal) twist.invert();
    out.copy(identity).slerp(twist,proximal ? .52 : .82);
    if (!proximal) out.slerp(q,.16);
  }
}
