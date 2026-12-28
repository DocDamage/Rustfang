import {unit} from '../world/grift-kit.js';
import {samples} from './transit.js';
import {addBlock} from '../../physics/colliders.js';

function bores(roads){
  const ends=new Map(),used=new Set(),out=[];
  for(const r of roads)for(const pt of [r.path[0],r.path.at(-1)]){
    const key=pt.join();
    if(!ends.has(key))ends.set(key,[]);
    ends.get(key).push(r);
  }
  for(const road of roads){
    if(used.has(road))continue;
    used.add(road);
    const path=road.path.slice(),ways=[road];
    for(let pass=0;pass<2;pass++){
      path.reverse();
      for(;;){
        const key=path.at(-1).join(),list=ends.get(key);
        const r=list.length===2&&list.find(a=>!used.has(a));
        if(!r)break;
        used.add(r);ways.push(r);
        path.push(...(r.path[0].join()===key?r.path:r.path.slice().reverse()).slice(1));
      }
    }
    out.push({road,ways,points:samples(path,14)});
  }
  return out;
}
function lining(p,A,B,road,portal,joins){
  const l=B.d-A.d,r=road.width/2,h=(A.y+B.y)/2;
  const b=unit(p,(A.x+B.x)/2,(A.z+B.z)/2,road.name||'Túnel',Math.atan2(B.x-A.x,B.z-A.z));
  function point(u,y,t){
    const [x,z]=b.at(u,l*(t-.5));
    return [x,A.y+(B.y-A.y)*t+y,z];
  }
  const band=(u,y,v,Y,c,t=1)=>b.a.art.push(['panel',[point(u,y,0),point(v,Y,0),point(v,Y,t),point(u,y,t)],c]);
  band(-r,.03,r,.03,0x42454a);
  band(-r*.73,6.8,r*.73,6.8,0x505252);
  for(let k=1;k<road.lanes;k++){
    const x=r*(2*k/road.lanes-1);
    band(x-.075,.05,x+.075,.05,0xe9e6d4,.59);
  }
  for(const k of [-1,1]){
    const x=k*r;
    const [X,Z]=b.at(x,0);
    if(joins.some(j=>j.way!==road&&Math.hypot(j.x-X,j.z-Z)<l/2+j.radius))continue;
    band(x,-.25,x,4.85,0xbab7a9);
    band(x,4.85,x*.73,6.8,0x827f79);
    band(x*.98,1.18,x*.98,1.58,0x227576);
    band(x*.65,6.74,x*.59,6.74,0xffefbf,.68);
    band(x-k*.48,.05,x-k*.63,.05,0xffca51);
    b.hit(x,0,.32,l+.19,h-1,6.45);
    b.paint(x-k*.23,0,.4,l,h+.23,.28,0x76797a);
  }
  b.hit(0,0,r*2,l+.06,h+6.7,Math.max(.6,Math.max(A.ground,B.ground)-h-6.7));
  if(portal&&road.name)b.banner(road.name.toUpperCase(),h+6.2,0,Math.min(16,r*2),1.1,0x175d53);
}
export function tunnels(p){
  const land=p.colliders.land,base=land.heightAt,tiles=new Map();
  p.bores=bores(p.roads.filter(r=>r.flag===2));
  // Short service cross-passages join points inside a main bore. Anchor both
  // ends to the bore grade instead of the mountain surface above it.
  const cell=x=>Math.floor(x/40),nodes=new Map(),joins=[];
  p.bores.sort((a,b)=>b.points.at(-1).d-a.points.at(-1).d);
  for(const {road,points} of p.bores){
    const end=points.at(-1),start=points[0];
    for(const a of points)a.ground=base(a.x,a.z);
    for(const a of [start,end]){
      const main=nodes.get(a.x+','+a.z);
      a.anchor=main?.y??a.ground;
      if(main){
        joins.push({x:a.x,z:a.z,radius:road.width/2+1,way:road});
        a.junction=true;
      }
    }
    for(const a of points){
      a.y=start.anchor+(end.anchor-start.anchor)*a.d/end.d;
      nodes.set(a.x+','+a.z,a);
    }
  }
  for(const {road,points} of p.bores){
    const end=points.at(-1),start=points[0],r=road.width/2;
    for(let i=1;i<points.length;i++){
      const A=points[i-1],B=points[i],dx=B.x-A.x,dz=B.z-A.z;
      const entry={A,B,dx,dz,r,l2:dx*dx+dz*dz};
      for(let u=cell(Math.min(A.x,B.x)-r-7);u<=cell(Math.max(A.x,B.x)+r+7);u++)
        for(let v=cell(Math.min(A.z,B.z)-r-7);v<=cell(Math.max(A.z,B.z)+r+7);v++){
          const k=u*2000+v;
          if(!tiles.has(k))tiles.set(k,[]);
          tiles.get(k).push(entry);
        }
      lining(p,A,B,road,(i===1&&!start.junction)||(i===points.length-1&&!end.junction),joins);
    }
  }
  function grade(x,z,visual){
    const y=base(x,z),list=tiles.get(cell(x)*2000+cell(z));
    if(!list)return y;
    let best=Infinity,result=y;
    for(const {A,B,dx,dz,l2,r} of list){
      const t=Math.max(0,Math.min(1,((x-A.x)*dx+(z-A.z)*dz)/l2));
      const d=Math.hypot(x-A.x-t*dx,z-A.z-t*dz);
      if(d>=best||d>r+6)continue;
      best=d;
      const h=A.y+(B.y-A.y)*t;
      result=visual&&y>h+7.3?y:h+(visual?-.15:0);
      result+=(y-result)*Math.max(0,d-r)/6;
    }
    return result;
  }
  land.surfaceHeightAt=base;
  land.heightAt=(x,z)=>grade(x,z,false);
  land.visualHeightAt=(x,z)=>grade(x,z,true);
}
export function verge(p){
  const {land}=p.colliders;
  let id=0;
  function plant(x,z,h){
    if(x>23800&&x<26000&&z>2000&&z<3900&&
      p.services[0].points.some(a=>Math.hypot(a.x-x,a.z-z)<10))return;
    if(!land.inside(x,z)||Number.isFinite(land.waterAt(x,z)))return;
    for(const r of p.rio.streets.get(Math.floor(x/250)*1000+Math.floor(z/250))??[]){
      if(r.flag===2)continue;
      for(let i=1;i<r.path.length;i++){
        const [u,v]=r.path[i-1],dx=r.path[i][0]-u,dz=r.path[i][1]-v;
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(u+t*dx-x,v+t*dz-z)<r.width/2+2.6)return;
      }
    }
    const y=land.surfaceHeightAt(x,z);
    const shape=addBlock(p.colliders,{x,z,y0:y-.6,y1:y+h*.72,hx:.23,hz:.23});
    p.trees.push({x,y,z,h,w:h*.38,shape,evergreen:true,kind:y>65||id%4?'broadleaf':'palm'});
  }
  for(const r of p.roads){
    if(r.flag||!['motorway','trunk','motorway_link'].includes(r.kind))continue;
    for(let i=1;i<r.path.length;i++){
      const [x,z]=r.path[i-1],dx=r.path[i][0]-x,dz=r.path[i][1]-z,l=Math.hypot(dx,dz);
      for(let d=13;d<l;d+=32){
        const w=(++id%2?1:-1)*(r.width/2+4+id%6);
        plant(x+(dx*d+dz*w)/l,z+(dz*d-dx*w)/l,5+id%8);
      }
    }
  }
  for(const a of p.services[0].points){
    if(a.d<420||a.d>3650)continue;
    for(let k=0;k<3;k++){
      const t=++id*2.4,r=9+id%17;
      plant(a.x+r*Math.sin(t),a.z+r*Math.cos(t),7+id%9);
    }
  }
}

// Keep structural supports out of every mapped surface lane and ramp below a deck.
export function viaducts(p){
  let last=null;
  for(const part of p.parts){
    if(part.kind!=='deck')continue;
    const {a,b,road,piece:{x,z},width}=part;
    if(width<6)continue;
    const ground=p.colliders.land.surfaceHeightAt(x,z),top=Math.min(a[1],b[1])-.68;
    if(top-ground<1.6)continue;
    part.parapet=true;
    if(p.nyc&&Number.isFinite(p.colliders.land.waterAt(x,z))&&top>22)continue;
    if(last&&Math.hypot(x-last.x,z-last.z)<29)continue;
    const below=(p.nyc??p.rio).streets.get(Math.floor(x/250)*1000+Math.floor(z/250))??[];
    if(below.some(r=>{
      if(r===road||r.wayId===road.wayId||r.flag===2)return false;
      for(let i=1;i<r.path.length;i++){
        const [u,v]=r.path[i-1],dx=r.path[i][0]-u,dz=r.path[i][1]-v;
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(u+t*dx-x,v+t*dz-z)<r.width/2+1.8)return true;
      }
      return false;
    }))continue;
    last=part.piece;
    part.pier={ground,top};
    addBlock(p.colliders,{x,z,y0:ground-.5,y1:top,hx:1.05,hz:1.05,group:part.group});
  }
}
