import {tickWashington} from './washington.js';
import {deckAt} from './deck.js';
import {rememberPrevious} from '../../core/fighter.js';
import {elevation} from './meriden.js';
import {sample,bridge,tunnel,route} from './routes.js';
import {forceForm,formLock} from '../../modes/state.js';
import {wound} from '../../combat/victim.js';
import {roads,ramps} from './connections.js';

// Join ramp branches to the corresponding carriageway in traffic order.
function commute(direction,id){
 const main=roads.find(([n])=>n===direction)[2];
 const [,kind,spur]=ramps.find(([n])=>n===id);
 const path=direction==='691-E'?[...main].reverse():main;
 const [x,z]=kind==='ER'?spur.at(-1):spur[0];
 let index=0,gap=Infinity;
 for(const [i,[u,v]] of path.entries()){
  const d=Math.hypot(x-u,z-v);
  if(d<gap){gap=d;index=i;}
 }
 const drive=route(kind==='ER'?[...spur,...path.slice(index+1)]:[...path.slice(0,index),...spur],6);
 drive.name=id;return drive;
}
const drives=[commute('691-E','691-E-12'),commute('691-W','691-W-11'),
 commute('691-W','691-W-10'),commute('691-E','691-E-8')];
export function traffic(routes,plan){
 const cars=[];
 [...routes,...drives].forEach((r,road)=>{
  const len=r.len,count=Math.ceil(len/138);
  for(let i=0;i<count;i++){
   const dir=road>=6?1:i%2?1:-1;
   const a={plan,road,path:r,len,dir,d:len*(i+.38)/count,
    speed:23+i%5*3,tanker:road!==2&&i%9===4,police:road<6&&i%7===1,crash:0,chase:0,lane:road>=6?0:5*dir};
   position(a);cars.push(a);
  }
 });
 return cars;
}
function position(a){
 Object.assign(a,sample(a.path,a.d,a.lane));
 a.y=a.road===0?Math.min(9,Math.max(0,(181-Math.abs(a.d-bridge))*.15)):elevation(a.x,a.z);
 if(a.road>=6&&a.x>=9155&&a.x<=9262){
  const west=a.path.name.startsWith('691-W'),u=a.x-(west?9164:9155);
  if(Math.abs(a.z+(west?26541:26514)-u*.60)<8&&u>=0&&u<=(west?98:78))
   a.y=Math.max(a.y,west?4.1-.94*u/98:4.2-1.05*u/78);
 }
 if(a.plan){
  const p=a.plan,ground=p.colliders.land.heightAt(a.x,a.z);
  const deck=deckAt(p,a.x,a.z,a.dx,a.dz,a.lastY);
  a.y=Math.max(ground,deck?.y??ground);
  a.lastY=a.y;
 }
 if(a.dir<0)a.yaw+=Math.PI;
}
function crash(w,a,by){
 if(a.crash)return;
 a.crash=9;a.chase=0;
 if(a.tanker)w.fuel.lit.push({x:a.x,y:a.y,z:a.z,by,wait:.25});
}
export function tickTransit(w,dt){
 const t=w.place.transit,h=w.hero;
 if(!t||!h)return;
 t.clock+=dt;tickWashington(w,dt);
 const b=h.body;
 if(t.gates)for(const f of w.fighters){
  const q=f.body;
  for(const [i,[x,z]] of t.gates.entries()){
   if(Math.hypot(q.x-x,q.z-z)>4||Math.abs(q.y-w.colliders.land.heightAt(x,z))>4)continue;
   const [u,v]=t.gates[1-i];
   q.x=u;q.z=v+(i?-10:10);q.y=w.colliders.land.heightAt(q.x,q.z);
   q.vx=q.vy=0;q.vz=i?-10:10;f.yaw=i?Math.PI:0;rememberPrevious(f);break;
  }
 }
 for(const f of t.floods)if(f.gates.some(a=>a.ruin?.down))f.level=Math.min(4,f.level+dt*.85);
 for(const r of t.relics)if(!r.found&&Math.hypot(b.x-r.x,b.z-r.z)<4){
  r.found=true;h.armor=Math.min(h.def.armor,h.armor+65);
 }
 if(!w.bout?.setup){
  if(w.place.name==='Underground Fight Club'&&w.bout)for(const f of w.fighters)forceForm(f,'robot');
  if(w.place.name==='Prototype Lab'&&w.bout&&!t.boss&&w.fighters[1]){
   t.boss=w.fighters[1];t.boss.armor*=3;
  }
  if(t.boss?.alive&&w.bout?.rule==='hybrid')forceForm(t.boss,Math.floor(t.clock/6)%2?'car':'robot');
  if(!formLock(w,h)&&(!w.bout||w.bout.rule==='hybrid')&&Math.abs(b.x-(t.offset??0)+400)<6&&
   Math.abs(Math.abs(b.z-650)-43)<3){
   forceForm(h,'robot');b.vy=13;b.vz=Math.sign(650-b.z)*32;
  }
 }
 if(w.bout?.setup?.hazards===false)return;
 const active=[];
 for(const a of t.cars){
  if(a.road===4&&w.place.washington?.closed&&
    ((a.d<43&&a.dir<0)||(a.d>a.len-12&&a.dir>0)))continue;
  if(!w.fighters.some(f=>Math.abs(a.x-f.body.x)<800&&Math.abs(a.z-f.body.z)<800)){
   a.d=(a.d+dt*a.dir*a.speed+a.len)%a.len;
   if(w.tick%60===0)position(a);
   a.crash=Math.max(0,a.crash-dt);a.chase=0;continue;
  }
  active.push(a);
  if(a.crash){
   a.crash=Math.max(0,a.crash-dt);
   if(!a.crash){a.d=a.dir>0?0:a.len;position(a);}
   continue;
  }
  const along=(b.x-a.x)*a.dx+(b.z-a.z)*a.dz,across=(b.z-a.z)*a.dx-(b.x-a.x)*a.dz;
  if(a.police&&a.chase<=0&&Math.abs(across)<14&&along*a.dir>0&&along*a.dir<85&&Math.hypot(b.vx,b.vz)>19)a.chase=10;
  if(a.chase>0){
   a.chase-=dt;
   a.lane+=Math.max(-5*dt,Math.min(5*dt,Math.max(-6,Math.min(6,a.lane+across))-a.lane));
  }else if(a.road<6)a.lane+=(5*a.dir-a.lane)*dt*3;
  if(a.road===2&&Math.abs(a.d-tunnel)<210)a.lane=a.dir*5;
  a.d+=dt*a.dir*(a.chase>0?49:a.speed);
  if(a.d<0||a.d>a.len){a.d=(a.d+a.len)%a.len;a.chase=0;}
  position(a);
  if(a.road===0&&a.y===9&&t.decks.some(o=>o.ruin?.down&&Math.abs(o.at-a.d+bridge)<11&&o.side*a.lane>0)){
   a.y=0;crash(w,a,null);continue;
  }
  for(const f of w.fighters){
   const q=f.body;
   if(!f.alive||Math.abs(q.y-a.y)>3||Math.hypot(q.x-a.x,q.z-a.z)>(a.tanker?5:3))continue;
   crash(w,a,f);q.vx=q.vx*.35+a.dx*a.dir*12;q.vz=q.vz*.35+a.dz*a.dir*12;
   if(!a.tanker)wound(f,8,null,w);
   break;
  }
 }
 // Spatial buckets for impacts, including secondary collisions with stalled vehicles.
 const cells=new Map();
 for(const a of active){
  const x=Math.floor(a.x/12),z=Math.floor(a.z/12);
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   const row=cells.get(i*1024+j);if(!row)continue;
   for(const c of row)if(Math.abs(c.y-a.y)<3&&Math.hypot(c.x-a.x,c.z-a.z)<(a.tanker||c.tanker?6:4)){
    crash(w,a,null);crash(w,c,null);
   }
  }
  const k=x*1024+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(a);
 }
}

// Use each CTDOT carriageway's direction. Ramps keep their own route ID.
export function soundTraffic(plan,lines){
 // Each CT carriageway runs west to east in the survey. New York ways
 // instead follow traffic, so reverse only the southbound geometry.
 const southbound=new Map(),northbound=new Map();
 for(const r of lines)if(r.name==='I 95'&&r.type==='M'){
  southbound.set(r.path[0].join(','),r);
  northbound.set(r.path.at(-1).join(','),r);
 }
 const paths=lines.filter(r=>r.name!=='95-N'&&r.name!=='95-S'&&r.name!=='I 95');
 for(const name of ['95-N','95-S']){
  const parts=lines.filter(r=>r.name===name).sort((a,b)=>a.path[0][0]-b.path[0][0]);
  const joined=[];
  for(const r of parts){
   if(joined.length){
    const [x,z]=joined.at(-1);
    if(x!==r.path[0][0]||z!==r.path[0][1])throw Error('Disconnected '+name+' at '+r.way.town);
    joined.pop();
   }
   joined.push(...r.path);
  }
  const ways=name==='95-S'?southbound:northbound;
  const extension=[];
  let point=joined[0];
  while(point&&ways.has(point.join(','))){
   const key=point.join(','),r=ways.get(key);ways.delete(key);
   const part=name==='95-S'?r.path:r.path.slice().reverse();
   extension.push(...part.slice(1));point=part.at(-1);
  }
  if(extension.length)joined.unshift(...extension.reverse());
  if(joined.length)paths.push({...route(joined,9),name,type:'M'});
 }
 for(const [i,path] of paths.entries()){
  if(path.type==='B'||path.len<120)continue;
  const len=path.len,dir=path.name.endsWith('-S')?-1:1;
  const count=Math.ceil(len/(path.type==='M'?165:370));
  for(let j=0;j<count;j++){
   const a={plan,road:100+i,path,len,dir,d:len*(j+.35)/count,lane:0,
    speed:path.type==='M'?25+(j%4)*2:15,tanker:j%13===5,police:false,crash:0,chase:0};
   position(a);plan.transit.cars.push(a);
  }
 }
}
