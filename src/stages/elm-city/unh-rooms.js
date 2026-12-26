// Frontages follow CT polygon edges in reverse order. Left/right are as seen from the quad.
import { addBlock,addPrism } from '../../physics/colliders.js';
import { hazell } from './rooms/unh-hazell.js';
import { winchester } from './rooms/unh-winchester.js';
import { westside,common } from './rooms/unh-westside.js';

const specs=[
  [1194467,'Jeffery P. Hazell Athletics Center',15,45.33,10.1,2.86,4.76,
    'hazell',hazell,-17.5,17.5,47.27,-1],
  [1201087,'Winchester Hall',14,32.93,2.86,1.43,2.52,
    'winchester',winchester,-11.19,52.94,12.5,0],
  [1215657,'Westside Hall',16,34.54,3.69,2.18,2.99,
    'westside',westside,-64.71,18.45,25.94,3],
];

function install(plan,s,[,,edge,y,H,throat,clear,id,furnish,L,R,D,finish]){
  const [A,B]=s.polygons[0][0].slice(edge,edge+2),length=Math.hypot(A[0]-B[0],A[1]-B[1]);
  const c=(A[0]-B[0])/length,t=(A[1]-B[1])/length,x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;
  const set=plan.colliders,group=s.group;
  const facadeBottom=Math.min(y-2,s.base-2,...s.polygons[0][0].map(p=>set.land.heightAt(...p)-1.4));
  const rooms=[];
  function room(id,furnish,L,R,D,x,z,c,t){
    const yaw=-Math.atan2(t,c);
    const point=(u,h,v)=>[x+c*u+t*v,y+h,z+t*u-c*v];
    const local=(a,b)=>[(a-x)*c+(b-z)*t,(a-x)*t-(b-z)*c];
    const [cx,,cz]=point((L+R)/2,0,D/2);
    const light={x0:cx-(R-L)/2,x1:cx+(R-L)/2,z0:cz-D/2,z1:cz+D/2,y0:y-.17,y1:y+H+.18,yaw};
    const r={id,furnish,point,local,L,R,D,H,x,y,z,c,t,yaw,light,signum:-1,customShell:true,door:0,
      throat,clear,finish,lights:[],edge,facadeBottom};
    function solid(u,v,w,d,b,h,rot=0){
      const [x,,z]=point(u,0,v);
      addBlock(set,{x,z,hx:w/2,hz:d/2,y0:y+b,y1:y+h,yaw:yaw+rot,group});
    }
    const skip=()=>{};
    const box=(u,v,w,d,b,h,color,hit,rot)=>{if(hit)solid(u,v,w,d,b,h,rot);};
    // Bake the lamp coordinates alongside the contact hulls, without duplicating lights during LOD changes.
    furnish({...r,solid,box,sign:skip,quad:skip,post:skip,illuminate:(u,v)=>r.lights.push([u,v])});
    rooms.push(r);
    return r;
  }
  const r=room(id,furnish,L,R,D,x,z,c,t);
  if(id==='hazell')r.occupies=(u,v)=>v>=9.47||Math.abs(u)<10.25;
  if(id==='winchester')r.occupies=(u,v)=>v>=9.3||u<2.68&&(u> -1.5||v>1.6);
  if(id==='westside'){
    r.occupies=(u,v)=>u< -27?v>9.66:u< -15||v<17.72;
    // This wing bends 90 degrees at the elbow. Start its own light map on the shared seam.
    const [x,,z]=r.point(12.8,0,0);
    room('westside-common',common,-5.65,5.02,43.87,x,z,-c,-t);
  }
  for(const shape of s.shapes){
    delete shape.roofProfile;
    shape.minY=y+H;
    shape.maxY=s.roof;
    // Flat, continuous playing surface including where lidar drops towards the lower service level.
    addPrism(set,shape.rings,facadeBottom,y,group);
    for(const ring of shape.rings)for(let i=1;i<ring.length;i++){
      const [a,b]=ring[i-1],[e,f]=ring[i],dx=e-a,dz=f-b,len=Math.hypot(dx,dz);
      const add=(u,w,base)=>{
        if(w<.001)return;
        addBlock(set,{x:a+u*dx,z:b+u*dz,hx:w/2,hz:.061,y0:base,y1:y+H,yaw:-Math.atan2(dz,dx),group});
      };
      if(i===edge+1&&ring===shape.rings[0]){
        const half=len/2-throat;
        add(half/(2*len),half,y-.25);
        add(1-half/(2*len),half,y-.25);
        add(.5,throat*2,y+clear);
      }else add(.5,len,y-.25);
    }
  }
  s.unhRooms=rooms;
  plan.unhRooms.push(...rooms);
}

export function mapUnhRooms(plan){
  plan.unhRooms=[];
  for(const spec of specs){
    const s=plan.structures.find(s=>s.id===spec[0]);
    if(!s)continue;
    s.arch.name=spec[1];
    install(plan,s,spec);
  }
}
