// From the work root: node tools/test-rf117-motion.mjs
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { decodeSculpted } from '../src/sculpted/file.js';
import { restOf, bendBones } from '../src/render/crowd/folk-pose.js';
import { createPose } from '../src/render/crowd/pose.js';
import { FOLK } from '../src/config/folk.js';
import { WALK, RUN } from '../src/render/crowd/rf117-samples.js';

globalThis.location = { search:'?sculpt=rf117a' };
const { actWalk, actWork } = await import('../src/render/crowd/acting.js');
const { phase117, soles117, floor117, plant117 } = await import('../src/render/crowd/rf117-motion.js');
const dir = 'art/pedestrians/RF117A/game/';
for (const [label, clip] of [['walk', WALK], ['run', RUN]]) {
  const raw = JSON.parse(readFileSync(dir+label+'.json'));
  assert.equal(raw.source, clip.source);
  for (const [key, channel] of Object.entries(raw.channels)) {
    assert.deepEqual([...clip[key],clip[key][0]],channel);
  }
}
const file = existsSync(dir+'rf117a.rfs') ? dir+'rf117a.rfs' : 'assets/sculpted/rf117a.rfs';
const { info, parts } = decodeSculpted(gunzipSync(readFileSync(file)).buffer);
const soles = soles117(parts.body), rest = restOf(info.rest);
const palms = [new Vector3(), new Vector3()];
assert.deepEqual(info.rest.footBones,[43,44]);
const attr=parts.body.attributes;
for (let i=0;i<attr.position.count;i++) {
  if (attr.position.getY(i)>.12) continue;
  assert.equal(attr.skinIndex.getX(i),attr.position.getX(i)>0?43:44);
  assert.equal(attr.skinWeight.getX(i),1);
}
for (const [i,side] of ['L','R'].entries()) {
  const q=createPose();
  q['ankle'+side]=.3;
  const matrices=bendBones(rest,q,palms);
  const pivot=new Vector3(...rest.legs[i].ankle);
  assert.ok(pivot.clone().applyMatrix4(matrices[11+i]).distanceTo(pivot.clone().applyMatrix4(matrices[8+2*i]))<1e-7);
  assert.ok(!matrices[11+i].equals(matrices[8+2*i]));
  assert.ok(matrices[12-i].equals(matrices[10-2*i]));
}
const p = createPose(), who = FOLK.indexOf('rf117a');
assert.ok(who >= 0 && soles.every(v=>v.length>100));
const ball = [new Vector3(.15,0,.015),new Vector3(-.19,0,.015)];
const TAU = Math.PI*2;
function pose(t,speed) {
  actWalk(p,who,TAU*t,speed,t,speed>2);
  assert.ok(p.fab117 && p.fab117.frame>=0);
  plant117(p,rest);
  const bones = bendBones(rest,p,palms);
  const floor = floor117(bones,soles);
  const feet = ball.map((v,i)=>v.clone().applyMatrix4(bones[11+i]));
  return { joints:bones.flatMap(b=>b.elements), feet, y:p.rise-floor, floor };
}

for (let speed of [1.5,2,2.25,2.55,2.85,3.1,3.7]) {
  let first, previous, step = 0, bob = 0, swing = 0;
  const stride = TAU/phase117(1,speed);
  const contacts = [[],[]];
  const frames = 720;
  for (let i=0; i<=frames; i++) {
    const t = i/frames, q = pose(t,speed);
    if (i===0) first=q;
    assert.ok(q.joints.every(Number.isFinite));
    if (previous) {
      bob = Math.max(bob, Math.abs(q.y-previous.y));
      step = Math.max(step,...q.feet.map((v,j)=>v.distanceTo(previous.feet[j])));
    }
    for (let j=0; j<2; j++) {
      // Independently transform every exported shoe point, including the spike.
      const points = soles[j];
      const at = (11+j)*16;
      let min = Infinity;
      for (let k=0;k<points.length;k+=3) {
        const m=q.joints;
        min=Math.min(min,q.y+m[at+1]*points[k]+m[at+5]*points[k+1]+m[at+9]*points[k+2]+m[at+13]);
      }
      assert.ok(min>=-1e-6);
      swing = Math.max(swing,min);
      const phase=t-.5*j;
      if (phase>.055 && phase<(speed<=1.5?.455:.18) && (speed===1.5 || speed===3.7)) {
        assert.ok(min<.0001,'Expected stance contact '+[speed,j,phase,min]);
        contacts[j].push(q.feet[j].z+t*stride);
      }
    }
    previous=q;
  }
  assert.ok(first.joints.every((v,i)=>Math.abs(v-previous.joints[i])<1e-7));
  assert.ok(Math.abs(first.y-previous.y)<1e-7 && step<.012 && bob<.002 && swing>.01,
    JSON.stringify({speed,step,bob,swing}));
  const slide=contacts.filter(a=>a.length).map(a=>Math.max(...a)-Math.min(...a));
  assert.ok(slide.every(d=>d<.004),JSON.stringify({speed,slide}));
  console.log({speed, stride, maxStep:step, maxHeightDelta:bob, slide});
}
actWalk(p,who,.6,1.5,.7);
assert.equal(p.tools[0].name,'vase');
assert.ok(p.hands.every(h=>h.on));
actWork(p,who,.7);
assert.ok(!p.fab117 && p.tools[0].name==='gramophone');
actWalk(p,who+1,.6,1.5,.7);
assert.ok(!p.fab117);

