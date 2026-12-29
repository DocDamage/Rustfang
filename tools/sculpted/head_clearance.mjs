// Project the robot onto a small orthographic depth buffer, once with the head alone
// and once with the whole body. Report the parts that obscure the face.
import { Matrix4, Vector3 } from 'three';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createLoss } from '../../src/build/dress.js';
import { createCarMotion } from '../../src/vehicles/car-motion.js';
import { createPlacer } from '../../src/render/rig/placer.js';
import { createSkeleton, solveSkeleton } from '../../src/render/rig/skeleton.js';
import { FORGED } from '../../src/vehicles/forged/index.js';
import { loadLook } from '../../src/vehicles/roster.js';
import { decodeMachine } from '../../src/vehicles/forged.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { AT, createPose } from '../../src/robots/pose.js';

const N = 112;
function raster(shape, transform, flip, depth, owner, id) {
  for (const {positions, indices} of shape) {
    const v = new Vector3(), p = new Float32Array(positions.length);
    let top = 0;
    for (let i=0; i<p.length; i+=3) {
      v.fromArray(positions,i);
      if (flip) v.x *= -1;
      v.applyMatrix4(transform);
      p[i] = N*(.5 + v.x/1.15);
      p[i+1] = N*(.5 + (v.y-.18)/1.15);
      p[i+2] = v.z;
      top = Math.max(top,p[i+1]);
    }
    if (!top) continue;
    for (let i=0; i<indices.length; i+=3) {
      const a=3*indices[i], b=3*indices[i+1], c=3*indices[i+2];
      const x=p[a], y=p[a+1], u=p[b]-x, v=p[b+1]-y, s=p[c]-x, t=p[c+1]-y;
      const det=u*t-v*s;
      if (Math.abs(det)<1e-6) continue;
      const right=Math.min(N-1,x+Math.max(0,u,s)), top=Math.min(N-1,y+Math.max(0,v,t));
      const start=Math.max(0,Math.ceil(x+Math.min(0,u,s)));
      for (let j=Math.max(0,Math.ceil(y+Math.min(0,v,t))); j<=top; j++) {
        for (let k=start; k<=right; k++) {
          const r=((k-x)*t-(j-y)*s)/det, q=((j-y)*u-(k-x)*v)/det;
          if (r<0 || q<0 || r+q>1) continue;
          const z=p[a+2]*(1-r-q)+p[b+2]*r+p[c+2]*q, at=j*N+k;
          if (z>depth[at]) { depth[at]=z; owner[at]=id; }
        }
      }
    }
  }
}
function check(parts, mesh, bones, yaw) {
  const depth=new Float32Array(N*N).fill(-Infinity), owner=new Array(N*N);
  const cam=new Matrix4().makeRotationY(yaw).multiply(bones.head.clone().invert());
  function draw(head) {
    parts.forEach((part,i)=>{
      if ((part.bone==='head')!==head) return;
      const mat=cam.clone().multiply(mesh.bones[i].matrixWorld);
      raster(part.shape,mat,part.side<0,depth,owner,part.name);
    });
  }
  draw(true);
  const alone=depth.slice();
  draw(false);
  const blocks={};
  let samples=0, covered=0;
  for (let i=0;i<alone.length;i++) {
    if (!Number.isFinite(alone[i])) continue;
    samples++;
    if (depth[i]>alone[i]+.002) {
      covered++;
      blocks[owner[i]]=(blocks[owner[i]]??0)+1;
    }
  }
  if (!samples) throw Error("No projected head geometry");
  const order=Object.entries(blocks).sort((a,b)=>b[1]-a[1]);
  return [Math.round(100*covered/samples), ...order.slice(0,3).map(([k])=>k)];
}

const args=process.argv.slice(2);
const folder=args.includes('--sculpt')?'sculpted':'machines';
const keys=args.filter(k=>!k.startsWith('--'));
for (const key of keys.length ? keys : Object.keys(FORGED).filter(id=>(FORGED[id].file??id)===id)) {
  const id=key.replace(/-alt$/,''), special=FORGED[key];
  const raw=gunzipSync(readFileSync('assets/'+folder+'/'+(special.file??key)+'.rfm'));
  const machine=decodeMachine(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
  const {parts}=machine;
  const base=await loadLook(id), style=special.style??base.style;
  const rig=special.style?style.rig:{...style.rig,...machine.rig};
  const mesh={bones:parts.map(()=>({matrixWorld:new Matrix4()})),marks:{tint(){}}};
  const placer=createPlacer(parts,mesh,rig,MOUNTS[id].lostWheels);
  placer.wear({pieces:[],hides:new Set(),rise:0,lift:0,still:false});
  const bones=createSkeleton(), neutral=createPose(), I=new Matrix4(), car=createCarMotion(), loss=createLoss();
  const {L}=rig.arms;
  for (const [at,s] of [[AT.handL,1],[AT.handR,-1]]) {
    neutral.set([s*(L.shoulder[0]+.14),L.shoulder[1]-(L.upper+L.fore)*.985,.12],at);
  }
  neutral[AT.elbowL]=neutral[AT.elbowR]=-.5;
  const row=[];
  for (const drawn of [neutral,style.base.GUARD]) {
    solveSkeleton(bones,drawn,rig,...rig.stance.map(p=>({...p,y:0,pitch:0})));
    placer.place(I,I,bones,{car,shown:1,gear:0,loss,drawn,boosting:false,work:{}});
    for (const angle of [0,.6,-.6]) row.push(check(parts,mesh,bones,angle));
  }
  console.log(key,row.map(a=>a.join('/')).join(' '));
  if (args.includes('--check') && (row[0][0]>15 || row.slice(1,3).some(([n])=>n>20))) {
    console.error('Check helmet clearance for', key);
    process.exitCode=1;
  }
}
