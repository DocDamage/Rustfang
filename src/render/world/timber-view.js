// Stream each industrial landmark once, at the same chunk boundary as its collision anchor.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { TILE } from '../arena/arena-atlas.js';
import { slab,rod } from './timber-kit.js';
import { timberShore } from './timber-shore.js';
import { timberLoading } from './timber-loading.js';
export { timberTrees,timberColor } from './timber-forest.js';
export { timberPiece } from './timber-mill.js';

const steel=0x37464d,rust=0x9f412e,primer=0xd56c3e,cream=0xe4ddbb,zinc=0x849790;
function bridge(q,{x,z,y},detail){
  // The stream surface continues below the deck while wheel contacts use the level road grade.
  slab(q,x,y-.77,z,21,.785,96,steel,0x51565b);
  const edge=x===20?9.45:x===750?7.45:6.95;
  for(const k of [-1,1]){
    slab(q,x+k*.19,y+.055,z,.17,.009,96,0xf6b149);
    slab(q,x+k*edge,y+.055,z,.19,.009,96,0xe7e1d5);
  }
  const top=i=>18-7*(i/4)**2;
  for(const s of [-1,1]){
    const sx=x+10*s;
    slab(q,sx,y,z,1.12,1.15,96,0x818279,0xb5b198);
    slab(q,sx,y+.57,z,1.18,.13,96,0xecac4f);
    slab(q,x,-1.3,z+41*s,22,3.55,3.5,0x737978);
    for(let i=-4;i<=4;i++){
      const v=z+i*10,h=top(i);
      slab(q,sx,y,v,.84,h-y,.82,rust);
      slab(q,sx,h-.52,v,1.16,1.04,1.12,primer);
      if(i%2===0&&s>0){
        slab(q,x,h-.36,v,20,.72,.72,rust);
        for(const side of [-1,1])
          rod(q,[x+side*9.95,h-1.78,v],[x+side*7.85,h,v],.25,primer);
      }
      if(i===4)continue;
      const H=top(i+1);
      rod(q,[sx,h,v],[sx,H,v+10],.43,rust);
      const a=[sx,y+1,v],b=[sx,H,v+10],c=[sx,h,v],d=[sx,y+1,v+10];
      rod(q,i<0?a:c,i<0?b:d,.26,primer);
      if(detail){
        rod(q,i<0?c:a,i<0?d:b,.14,rust);
        rod(q,[sx-s*.44,4.6,v],[sx-s*.44,4.6,v+10],.075,cream);
        for(let j=0;j<5;j++)slab(q,sx-s*.44,4,v+j*2,.13,.64,.13,steel);
        if(i%2===0)rod(q,[sx,h,v],[x-10*s,top(i+2),v+20],.13,steel);
      }
    }
    for(const k of [-1,1]){
      slab(q,sx,4.15,z+45*k,.24,4.9,.24,steel);
      slab(q,sx-.6*s,9,z+45*k,1.46,.21,.26,steel);
      slab(q,sx-s,8.8,z+45*k,.68,.2,.51,0xffd774);
    }
  }
}
function waterTower(q,{x,y,z,h},detail){
  const tank=y+15;
  for(const a of [-1,1])for(const b of [-1,1]){
    slab(q,x+a*3.2,y-.15,z+b*3.2,.7,15.15,.7,steel);
    for(const v of [0,7]){
      rod(q,[x+3.2*a,y+v,z+3.2*b],[x-3.2*a,y+v+7,z+3.2*b],.12,zinc);
      rod(q,[x+3.2*a,y+v,z+3.2*b],[x+3.2*a,y+v+7,z-3.2*b],.12,zinc);
    }
  }
  const cyl=(r,a,b,c,R=r)=>rod(q,[x,a,z],[x,b,z],r,c,detail?24:12,R);
  cyl(5.28,tank-.3,tank,steel);
  cyl(4.76,tank,y+h-2,0xae6d44);
  if(detail)for(let i=0;i<4;i++)cyl(4.83,tank+.39+i*2,tank+.55+i*2,steel);
  cyl(5.16,y+h-2,y+h,rust,.13);
  cyl(.17,y+h,y+h+.56,steel);
}
function cylinderWorks(q,{x,y,z,w,h,kind},detail){
  const kiln=kind==='kiln',r=w/2;
  const tube=(R,a,b,color,t=R)=>rod(q,[x,y+a,z],[x,y+b,z],R,color,detail?18:9,t);
  tube(r,0,kiln?h:h-2,kiln?0x8d4738:0x8f9d94,kiln?r*.65:r);
  if(!kiln)tube(r,h-2,h,zinc,.31);
  if(kiln){
    tube(r*.72,h-1,h,steel);tube(r*.59,h,h+.03,0x252a2b);
    for(const t of [.68,.82])tube(r*(1.04-.35*t),t*h,t*h+2.23,cream,r*(1.02-.35*t));
  }else{
    for(let i=0;i<h-2;i+=3)tube(r+.06,i,i+.18,steel);
    if(detail){
      for(const side of [-1,1])slab(q,x+side*.38,y,z+r+.13,.09,h-2,.09,steel);
      for(let i=0;i<h-2;i+=.55)slab(q,x,y+i,z+r+.13,.84,.09,.09,steel);
    }
  }
}
function logs(q,{x,y,z},detail){
  if(!detail){slab(q,x,y,z,8,3.15,16,0x775538,0x895f40,TILE.planks);return;}
  for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){
    const u=x+(i-3.5+j*.5)*.98,h=y+.52+j*.89,v=Math.sin(x+i*34+j)*.28;
    rod(q,[u,h,z-7.74+v],[u,h,z+7.74+v],.506,i%2?0x634034:0x865c3b,8,.506,0xd5a368);
  }
  for(const v of [-4.6,4.6]){
    rod(q,[x-3.83,y,z+v],[x-2.95,y+2.92,z+v],.092,steel);
    rod(q,[x+3.83,y,z+v],[x+2.95,y+2.92,z+v],.092,steel);
    slab(q,x,y+2.85,z+v,6,.17,.24,steel);
  }
}
export function timberDetail(group,plan,detail=true){
  let q=null;
  if(group.z<=570&&group.z+group.l>=123){
    q=createMeshBuilder();timberShore(q,group,plan.colliders.land,detail);
  }
  for(const w of plan.timberWorks){
    if(w.ruin?.down)continue;
    if(w.x<group.x||w.z<group.z||w.x>=group.x+group.w||w.z>=group.z+group.l)continue;
    q??=createMeshBuilder();
    if(w.kind==='span')bridge(q,w,detail);
    else if(w.kind==='loader')timberLoading(q,w,detail);
    else if(w.kind==='water')waterTower(q,w,detail);
    else if(w.kind==='logs')logs(q,w,detail);
    else cylinderWorks(q,w,detail);
  }
  if(!q)return null;
  const mesh=q.build();
  if(mesh.index.count)return mesh;
  mesh.dispose();return null;
}
