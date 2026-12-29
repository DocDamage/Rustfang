import {Color,InstancedBufferAttribute,InstancedMesh,Matrix4} from 'three';
import {createRng} from '../../core/rng.js';
import {field} from '../field.js';
import {createMeshBuilder} from '../arena/mesh-builder.js';
import {crown,crownDepth} from './conifer-finish.js';

const templates=[],tau=2*Math.PI;
let forest;
const wood={uv:[-1,-1,-1,-1]};

function trunk(q,rng){
  const rings=[[-.09,.102],[.006,.092],[.071,.078],[.32,.056],[.56,.039],[.92,.012]];
  const p=(i,[y,r])=>{
    const a=i*tau/9,d=r*(1+.12*Math.sin(4*a+y*31));
    return [Math.cos(a)*d,y,Math.sin(a)*d];
  };
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j];
    for(let i=0;i<9;i++){
      q.quad([p(i,a),p(i,b),p(i+1,b),p(i+1,a)],j<2?0x523e30:0x765b49,wood);
    }
  }
  // Root buttresses and broken, bare lower branches.
  for(let i=0;i<18;i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),root=i<7;
    const t=root?.01:rng.range(.11,.35),w=root?.028:.012;
    const end=root?rng.range(.18,.32):rng.range(.17,.5);
    const tip=t+(root?-.032:rng.range(-.037,.05));
    const p=(r,u,y)=>[r*c-u*s,y,r*s+u*c];
    const a0=p(.043,-w,t),b=p(.043,w,t),d=p(.043,0,t+w);
    const e=p(end,0,tip),f=p(end,-w*.24,tip),g=p(end,0,tip+.31*w);
    q.quad([a0,d,g,f],0x684c38,wood);q.quad([d,b,e,g],0x765a44,wood);
  }
}

function branches(q,rng,step=1){
  for(let i=0;i<105;i+=step){
    const t=i/105,y=.247+t*.744+rng.range(-.018,.018)*(1-t);
    const a=i*2.399+rng.range(-.41,.41);
    const c=Math.cos(a),s=Math.sin(a);
    const radius=(.044+Math.pow(1-t,.8))*rng.range(.64,1.18);
    const w=radius*rng.range(.31,.52)*(step>1?1.34:1.),dy=(t*.054+rng.range(-.118,.027))*(1-t)+.016;
    const start=t>.93?.002:.042;
    const p=(r,u,h)=>[c*r-s*u,h,s*r+c*u];
    const grade=(.62+t*.52)*rng.range(.71,1.26);
    const uv=i%2?[.004,.505,.496,.995]:[.004,.005,.496,.495];
    const options={uv,shade:grade};
    const tint=i%7===0?0x627844:0x486447;
    const tilt=rng.range(-.114,.114);
    const edge=(r,h,side)=>p(r,side*w,h+side*w*tilt);
    q.quad([edge(start,y,-1),edge(start,y,1),edge(radius,y+dy,1),edge(radius,y+dy,-1)],tint,options);
    // A hanging fan makes the needles read at grazing angles and from below.
    const drop=w*.112+.006,arc=tilt*radius*1.9;
    const hanging=(r,h,u)=>p(r,u*arc,h+u*drop);
    const a0=hanging(start,y,-1),b=hanging(start,y,1);
    q.quad([a0,b,hanging(radius,y+dy,1),hanging(radius,y+dy,-1)],tint,options);
  }
  for(let j=0;j<3;j++){
    const a=j*tau/3,w=.154,c=Math.cos(a)*w,s=Math.sin(a)*w;
    q.quad([[-c,.878,-s],[c,.878,s],[c,1.014,s],[-c,1.014,-s]],0x5a8147,{uv:[0,.5,.5,1]});
  }
}

function distant(q){
  for(let k=0;k<3;k++){
    const a=k*tau/3,c=Math.cos(a)*1.17,s=Math.sin(a)*1.17;
    q.quad([[-c,-.017,-s],[c,-.017,s],[c,1,s],[-c,1,-s]],0x344d34,{uv:[.503,0,.997,1]});
  }
}

// Intermediate crowns keep an open silhouette without paying for the fine trunk and roots.
function middle(q,rng){
  for(let k=0;k<3;k++){
    const a=k*tau/3,b=a+tau/3;
    const p=(t,h,r)=>[Math.cos(t)*r,h,Math.sin(t)*r];
    q.quad([p(a,-.08,.09),p(a,.86,.018),p(b,.86,.018),p(b,-.08,.09)],0x664d3d,wood);
  }
  branches(q,rng,2);
}

function template(near){
  if(templates[+near])return templates[+near];
  const q=createMeshBuilder(),rng=createRng(4582);
  if(near===2)middle(q,rng);
  else if(near){trunk(q,rng);branches(q,rng);}
  else distant(q);
  return templates[+near]=q.build();
}

// Share both meshes and materials across chunks. Each instance keeps its own position,
// aspect ratio, azimuth and tint when changing detail or rebuilding a damaged chunk.
function batch(count,level){
  const group=new InstancedMesh(template(level),crown,count);
  group.name=['Conifer crowns','Conifer branches','Conifer boughs'][level];
  group.instanceColor=new InstancedBufferAttribute(new Float32Array(count*3),3);
  group.userData.sharedConifers=true;
  group.customDepthMaterial=crownDepth;
  return group;
}

export function conifers(trees,near=true){
  const group=batch(trees.length,+near);
  const matrix=new Matrix4(),color=new Color();
  const {noise}=forest??=field(972);
  trees.forEach(({x,y,z,w,h,age,kind},i)=>{
    const seed=age??noise(x*.817,z*.817);
    const soil=noise(x*.017,z*.017),growth=noise(x*.079,z*.079);
    const tint=.64+.39*soil+.26*seed+.17*growth;
    const angle=tau*(seed+growth);
    const a=w*(.82+.27*growth),b=w*(.89+.2*seed),c=Math.cos(angle),s=Math.sin(angle);
    matrix.set(a*c,0,b*s,x,0,h,0,y,-a*s,0,b*c,z,0,0,0,1);
    group.setMatrixAt(i,matrix);
    color.setRGB(.68+.61*soil+(kind==='pine'?.28:0),.98+.09*growth,1.21-.53*soil);
    group.setColorAt(i,color.multiplyScalar(tint));
  });
  group.computeBoundingSphere();
  group.boundingSphere.radius+=4;
  return group;
}

export const evergreen=t=>t.kind==='fir'||t.kind==='pine';

// Use per-tree distances in detailed chunks. A second camera can promote a tree for both players.
// Only repack instance buffers on a change, with a margin to prevent toggling at the boundary.
export function plantFirs(parent,trees,detail){
  const far=conifers(trees,false);
  parent.add(far);
  if(!detail)return;
  const near=batch(trees.length,1),mid=batch(trees.length,2);
  near.visible=mid.visible=false;
  parent.add(near,mid);
  const batches=[far,near,mid],levels=new Uint8Array(trees.length).fill(255);
  const matrices=far.instanceMatrix.array.slice(),colors=far.instanceColor.array.slice();
  const distance=(e,t)=>(e.x-t.x)**2+(e.z-t.z)**2;
  parent.userData.firs=(eye,other,low)=>{
    let changed=false;
    const limit=low?103:177;
    for(let i=0;i<trees.length;i++){
      const t=trees[i],last=levels[i];
      let d=distance(eye,t);
      if(other)d=Math.min(d,distance(other,t));
      const close=!low&&d<(last===1?90:76)**2;
      const level=close?1:d<(limit+(last===2?18:0))**2?2:0;
      changed||=level!==last;
      levels[i]=level;
    }
    if(!changed)return;
    for(const mesh of batches)mesh.count=0;
    for(let i=0;i<trees.length;i++){
      const mesh=batches[levels[i]],j=mesh.count++;
      mesh.instanceMatrix.array.set(matrices.subarray(16*i,16*i+16),16*j);
      mesh.instanceColor.array.set(colors.subarray(3*i,3*i+3),3*j);
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.castShadow=mesh!==far;
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=4;
    }
  };
}
