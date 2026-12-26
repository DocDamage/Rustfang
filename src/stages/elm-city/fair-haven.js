// Street joins stay in projected metres. Poplar runs north, including the short bend south of River Street.
import { addBlock } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';

export const FAIR_ENTRY='Fair Haven - Poplar St';
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function joined(ways,ids){
  const path=[];
  for(const id of ids){
    const way=ways.find(w=>w.id===id);
    if(!way||path.length&&!same(path.at(-1),way.geometry[0]))throw Error('Check Fair Haven way '+id);
    path.push(...way.geometry.slice(path.length?1:0));
  }
  return path;
}
function angle(path,i){
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  return Math.atan2(b[1]-a[1],b[0]-a[0]);
}
function along(path,origin,d){
  let i=path.findIndex(pt=>same(pt,origin)),left=Math.abs(d);
  while(i>=0&&i<path.length){
    const [x,z]=path[i];i+=Math.sign(d);
    const dx=path[i][0]-x,dz=path[i][1]-z,l=Math.hypot(dx,dz);
    if(left<=l)return [x+dx*left/l,z+dz*left/l];
    left-=l;
  }
  throw Error('Fair Haven route too short');
}
function corner(plan,cross,side){
  const {x,z,axis,crossAxis,name}=cross,land=plan.colliders.land;
  const main=name==='Grand Avenue';
  for(const hand of [side,-side])for(const back of [1,-1]){
    for(let v=main?7:5;v<12;v+=.5)for(let u=4.8;u<=9;u+=.4){
      const X=x+hand*u*Math.cos(crossAxis)+back*v*Math.cos(axis);
      const Z=z+hand*u*Math.sin(crossAxis)+back*v*Math.sin(axis);
      if(land.coverAt(X,Z)!==8||!openGround(plan,X,Z,1))continue;
      const y=land.heightAt(X,Z);
      const shape=addBlock(plan.colliders,{x:X,z:Z,y0:y,y1:y+3.25,hx:.07,hz:.07}),sign={...cross,x:X,z:Z,y};
      (plan.destructibleFixtures??=[]).push({object:sign,shapes:[shape]});return sign;
    }
  }
}
export function mapFairHaven(plan){
  const ways=plan.geo.osm.features.filter(f=>f.tags.highway&&f.tags.name&&f.geometry);
  const poplar=joined(ways,[17228069,37346272,39275666]);
  const grand=joined(ways,[37114480,658267233,45260795,658267236,1382713115,1383687272,37114481]).reverse();
  houses(plan,poplar);
  const index=new Map();
  for(const f of ways)if(f.tags.name!=='Poplar Street'){
    for(let j=0;j<f.geometry.length;j++)index.set(f.geometry[j].join(),{way:f,j});
  }
  const crossings=[],signs=[];
  for(const [i,point] of poplar.entries()){
    const match=index.get(point.join());
    if(!match)continue;
    const {way,j}=match,[x,z]=point,name=way.tags.name,ax=angle(way.geometry,j);
    const cross={x,z,name,axis:angle(poplar,i),crossAxis:Math.cos(ax)<0?ax+Math.PI:ax};
    crossings.push(cross);
    const sign=corner(plan,cross,1);
    if(sign)signs.push(sign);
    if(name==='Grand Avenue'){
      const second=corner(plan,cross,-1);
      if(second)signs.push(second);
    }
  }
  const ferry=ways.filter(f=>f.tags.name==='Ferry Street').flatMap(f=>f.geometry);
  const center=grand.find(p=>ferry.some(q=>same(p,q)));
  const junction=poplar.find(p=>grand.some(q=>same(p,q)));
  const poles=serviceRun(plan,poplar,crossings);
  plan.fairHaven={poplar,grand,crossings,signs,center,junction,poles};
}
export function fairStarts(plan,entry){
  const {poplar,grand,junction,center}=plan.fairHaven;
  const [cx,cz]=junction;
  plan.districts.push({name:'Fair Haven',x:center[0],z:center[1]},{name:'Poplar Street',x:cx,z:cz});
  const starts=[];
  for(const [path,d] of [[poplar,-45],[grand,57],[poplar,64],[grand,-59],[poplar,-88],[grand,108]]){
    for(const delta of [0,4,-4,8,-8,12,-12]){
      const [x,z]=along(path,junction,d+delta);
      if(!openGround(plan,x,z,2.5))continue;
      starts.push([x,z,Math.atan2(cx-x,cz-z)]);
      break;
    }
  }
  if(starts.length!==6)throw Error('Obstructed Poplar Street start');
  plan.plan.startDistricts.push(starts);
  for(const [path,d] of [[poplar,-112],[poplar,-24],[poplar,31],[poplar,113],[grand,81],[grand,-94]]){
    const pt=along(path,junction,d);
    if(openGround(plan,...pt))plan.pickups.push(pt);
  }
  if(entry!==FAIR_ENTRY)return;
  plan.name=FAIR_ENTRY;
  plan.plan={starts,startDistricts:[starts]};
  const positions=starts.map(([x,z,yaw])=>({x,z,yaw,y:plan.colliders.land.heightAt(x,z)}));
  plan.spawn=positions[0];
  plan.homes=positions.slice(1,4).map(p=>({...p,spar:''}));
}

// Select street-facing residential elevations by their nearest point on the measured way.
function houses(plan,path){
  for(const s of plan.structures){
    const {cx:x,cz:z,hx,hz}=s.shapes[0];
    if(x<1310||x>1600||z< -700||z>690||hx>17||hz>18||s.roof-s.base<4.7)continue;
    if(!['house','urban'].includes(s.arch.family)||s.roof-s.base>14)continue;
    let best=26;
    for(let i=2;i<path.length;i++){
      const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const streetX=a+dx*t,streetZ=b+dz*t,d=Math.hypot(x-streetX,z-streetZ);
      if(d<best){
        best=d;
        s.poplar={streetX,streetZ};
      }
    }
    if(s.poplar)stoop(plan,s);
  }
}

// Only the most exposed edge receives a stoop. Returns on recessed bays keep their ordinary windows.
function frontage(s){
  const {streetX:x,streetZ:z}=s.poplar;
  let score=0,front=null;
  for(const [ring] of s.polygons){
    const sign=Math.sign(ring.slice(1).reduce((sum,b,i)=>sum+ring[i][0]*b[1]-ring[i][1]*b[0],0));
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      if(l<2.25)continue;
      const u=x-(a[0]+b[0])/2,v=z-(a[1]+b[1])/2,d=Math.hypot(u,v);
      const facing=(u*dz-v*dx)*sign/(l*d);
      const weight=facing*Math.min(l,6)/(d+3);
      if(facing>.53&&weight>score){front=a;score=weight;}
    }
  }
  return front;
}

// Use one set of dimensions for the visible entrance, the solid landing and each riser.
function stoop(plan,s){
  const seed=Math.imul(s.id,2654435761)>>>0,front=frontage(s);
  const shape=s.shapes[0],span=(shape.roofProfile?.eave??s.roof)-s.base;
  const floors=Math.max(1,Math.min(4,Number(s.arch.tags['building:levels'])||Math.round((span-.6)/3.04)));
  const plinth=Math.max(0,Math.min(.62+seed%4*.12,span-floors*2.54));
  const ground=s.base+plinth,story=(span-plinth)/floors;
  Object.assign(s.poplar,{seed,front,floors,ground,story});
  if(!front||story<2.39)return;
  const ring=s.polygons.find(([r])=>r.includes(front))[0],end=ring[ring.indexOf(front)+1];
  const dx=end[0]-front[0],dz=end[1]-front[1],l=Math.hypot(dx,dz);
  const bays=Math.max(1,Math.round(l/2.72)),t=seed%2?.5/bays:1-.5/bays;
  const x=front[0]+t*dx,z=front[1]+t*dz,yaw=-Math.atan2(dz,dx);
  const sign=Math.sign((s.poplar.streetX-x)*dz-(s.poplar.streetZ-z)*dx);
  const steps=Math.max(2,Math.round(plinth/.185));
  for(let i=0;i<steps;i++){
    const hz=i?.1325:.4,d=(i?.8+(i-.5)*.265:.4)*sign/l;
    addBlock(plan.colliders,{x:x+dz*d,z:z-dx*d,hx:.79,hz,yaw,group:s.group,
      y0:s.base-.38,y1:ground-plinth*i/steps});
  }
}

// Place overhead service runs on unobstructed sidewalk samples outside intersection mouths.
function serviceRun(plan,path,crossings){
  const land=plan.colliders.land,poles=[];
  let gap=23;
  for(let i=2;i<path.length;i++){
    const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b,len=Math.hypot(dx,dz);
    for(;gap<len;gap+=1.5){
      const u=a+dx*gap/len,v=b+dz*gap/len;
      if(crossings.some(c=>Math.hypot(u-c.x,v-c.z)<12))continue;
      for(let offset=5.12;offset<6.65;offset+=.32){
        const x=u-dz*offset/len,z=v+dx*offset/len;
        if(land.coverAt(x,z)!==8||!openGround(plan,x,z,1.56))continue;
        const y=land.heightAt(x,z),last=poles.at(-1);
        const pole={x,z,y,yaw:-Math.atan2(dz,dx),index:poles.length};
        if(last&&Math.hypot(last.x-x,last.z-z)<64)last.next=pole;
        const shape=addBlock(plan.colliders,{x,z,hx:.152,hz:.152,y0:y,y1:y+10.25});
        (plan.destructibleFixtures??=[]).push({object:pole,shapes:[shape]});
        poles.push(pole);gap+=33;
        break;
      }
    }
    gap-=len;
  }
  return poles;
}
