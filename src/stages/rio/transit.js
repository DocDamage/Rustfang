import {unit} from '../world/grift-kit.js';
import {moveCabin,queryArea,covers} from '../../physics/colliders.js';
import {nearestOpen} from '../world/plan.js';
const steel=0x233640,cream=0xffefce,red=0xd32730,yellow=0xffc134;
const names=[['Cosme Velho','Corcovado'],['Praia Vermelha','Urca Sul'],['Urca Norte',
  'Pão de Açúcar'],['Providência Oeste','Providência Leste']];
export const terminals=[['Rio · Trem do Corcovado',25800,2295],['Rio · Bondinho',29029,3981],
  ['Rio · Morro da Urca',29375,3475],['Rio · Teleférico',26038,-2463]];

// Preserve every bend. Subdivide long tangents to sample clearance between mapped nodes.
export function samples(path,step){
  const out=[];
  let d=0;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const l=Math.hypot(dx,dz),n=Math.ceil(l/step);
    for(let j=0;j<n;j++)out.push({x:x+dx*j/n,z:z+dz*j/n,d:d+l*j/n});
    d+=l;
  }
  const [x,z]=path.at(-1);
  out.push({x,z,d});
  return out;
}
function profile(path,rail,set){
  const land=set.land.surfaceHeightAt,near=[];
  const points=samples(path,rail?8:9),end=points.at(-1);
  for(const a of points)a.ground=land(a.x,a.z);
  for(const a of points){
    const t=a.d/end.d;
    a.y=rail?Math.max(a.ground+.44,...points.filter(b=>Math.abs(a.d-b.d)<14).map(b=>b.ground-.8)):
      Math.max(a.ground+13,points[0].ground*(1-t)+end.ground*t+15-33*t*(1-t));
  }
  if(rail)for(const [i,a] of points.entries()){
    const b=points[Math.max(0,i-1)],c=points[Math.min(i+1,points.length-1)];
    const l=Math.hypot(c.x-b.x,c.z-b.z)||1;
    for(const k of [-1.9,1.9])a.y=Math.max(a.y,land(a.x+k*(c.z-b.z)/l,a.z-k*(c.x-b.x)/l)+.18);
  }
  if(!rail)for(const a of points){
    const {x,z}=a,n=queryArea(set,x-8,z-8,x+8,z+8,near);
    for(let j=0;j<n;j++){
      const s=near[j];
      if(s.group>=100000&&covers(s,x,z,8))a.y=Math.max(a.y,s.maxY+14);
    }
  }
  // Limit change of grade near ridges. The upper platform has an authored datum.
  if(rail)end.y=687.85;
  for(let pass=0;pass<2;pass++){
    points.reverse();
    for(let i=1;i<points.length;i++){
      const a=points[i],b=points[i-1];
      a.y=Math.max(a.y,b.y-Math.abs(a.d-b.d)*(rail?.29:.88));
    }
  }
  if(rail)for(const a of points)a.y=Math.min(a.y,687.85+.29*(end.d-a.d));
  return points;
}
function track(p,A,B,rail,i){
  const l=B.d-A.d,yaw=Math.atan2(B.x-A.x,B.z-A.z);
  const b=unit(p,(A.x+B.x)/2,(A.z+B.z)/2,rail?'Cremalheira':'Cabo',yaw);
  const y=(A.y+B.y)/2;
  if(rail){
    const pt=(u,a,v)=>{const [x,z]=b.at(u,v);return [x,a.y,z];};
    b.a.art.push(['panel',[pt(-1.62,A,-l/2),pt(1.62,A,-l/2),pt(1.62,B,l/2),pt(-1.62,B,l/2)],0x716958]);
    b.hit(0,0,3.2,l,Math.min(A.y,B.y)-.39,.4);
    const deck=b.a.collision[0],slope=(B.y-A.y)/l;
    Object.assign(deck,{minY:Math.min(A.y,B.y)-.4,maxY:Math.max(A.y,B.y),deckY:A.y,
      rise:slope,slopeX:deck.sin*slope,slopeZ:deck.cos*slope,merge:true});
    for(let j=0;j<l;j+=1.1)b.paint(0,j-l/2,2.7,.21,A.y+(B.y-A.y)*j/l,.085,0x5b3e2b);
    for(const u of [-.56,0,.56])b.pipe([u,A.y+.14,-l/2],[u,B.y+.14,l/2],u?.087:.12,0xb4b6b9,5);
    if(A.y-A.ground>1)b.box(0,-l/2,.81,.95,A.ground-1,A.y-A.ground+.96,0x968c7c);
  }else{
    for(const u of [-.48,.48])b.pipe([u,A.y,-l/2],[u,B.y,l/2],.087,steel);
    b.hit(0,0,1.2,l,y-.1,.2);
  }
  return b.a;
}
function vehicle(p,rail){
  const b=unit(p,0,0,rail?'Trem do Corcovado':'Bondinho');
  p.coast.pop();
  const l=rail?11:6,c=rail?red:yellow;
  b.box(0,0,3.5,l,-3.65,3.65,c);
  b.paint(0,0,3.67,l+.15,-.21,.21,cream);
  b.paint(0,0,3.6,l+.09,-2.76,.29,cream);
  for(const k of [-1,1]){
    for(let i=0;i<(rail?7:4);i++)b.paint(1.76*k,(i-(rail?3:1.5))*1.47,.05,1.29,-2.38,1.94,0x1c5265);
    b.paint(0,k*l/2,3.19,.08,-2.32,1.86,0x214c5d);
    for(const u of [-1,1])b.ball(u,-2.97,k*l/2,.17,cream);
    if(rail)for(const v of [-3,3])b.ball(k*.61,-3.77,v,.4,steel);
    else b.pipe([k*1.66,0,-2.4],[0,4.9,-.5],.12,steel);
  }
  if(!rail)b.paint(0,-.5,1.44,2,4.78,.25,steel);
  const car=b.a;car.shape=car.collision[0];
  p.destructibleFixtures.push({object:car,shapes:car.collision});
  return car;
}
function line(p,path,id){
  const rail=id===0,land=p.colliders.land.heightAt,points=profile(path,rail,p.colliders);
  const hosts=[],car=vehicle(p,rail),seat={car,shape:car.shape},end=points.at(-1);
  for(let i=1;i<points.length;i++)hosts.push(track(p,points[i-1],points[i],rail,i));
  const stops=[points[0],end].map((a,i)=>{
    const other=i?points.at(-2):points[1],yaw=Math.atan2(other.x-a.x,other.z-a.z);
    const b=unit(p,a.x,a.z,names[id][i],yaw),h=a.y+(rail?6:1);
    for(const k of [-1,1]){
      b.box(k*4,0,.48,.55,a.ground-1,h-a.ground+1,steel);
      b.paint(k*4,0,.58,.64,h-2,1.8,yellow);
    }
    b.banner(names[id][i].toUpperCase(),h,0,9,1.4,0x155054);
    hosts.push(b.a);
    const [x,z]=nearestOpen(p,...b.at(8,0),2.6,65)??b.at(8,0);
    const stop={x,z,y:land(x,z),label:names[id][1-i],hosts,seats:[seat],station:true,index:i};
    p.boarding.push(stop);
    return stop;
  });
  const duration=end.d/(rail?13:10)+4,leg=duration+12;
  function update(time){
    if(car.ruin?.down||hosts.some(a=>a.ruin?.down))return;
    const side=Math.floor(time/leg)%2,t=time%leg,u=Math.max(0,t-12);
    const distance=(u<4?u*u/8:u>duration-4?duration-4-(duration-u)**2/8:u-2)/(duration-4);
    const d=(side?1-distance:distance)*end.d;
    let i=1;
    while(i<points.length-1&&points[i].d<d)i++;
    const a=points[i-1],b=points[i],mix=(d-a.d)/(b.d-a.d);
    car.yaw=Math.atan2(b.x-a.x,b.z-a.z)+side*Math.PI;
    const y=a.y+(b.y-a.y)*mix+(rail?4.21:-4.9);
    moveCabin(p.colliders,car.shape,a.x+(b.x-a.x)*mix,y-1.825,a.z+(b.z-a.z)*mix,car.yaw);
    const q=car.shape;
    if(car.ruin)Object.assign(car.ruin.box,{x0:q.minX,x1:q.maxX,y0:q.minY,y1:q.maxY,z0:q.minZ,z1:q.maxZ});
    for(const s of stops){
      s.docked=s.index===side&&t<12;
      s.wait=s.docked?0:Math.ceil((s.index===side?2:1)*leg-t);
      s.arrived=side!==s.index&&t<12;
    }
  }
  return {car,stops,points,leg,update};
}
export function transit(p){
  p.boarding=[];p.destructibleFixtures=[];
  p.services=[p.rio.rail,...p.rio.cables].map((path,i)=>line(p,path,i));
  p.moveRides=t=>{for(const s of p.services)s.update(t);};
  p.moveRides(0);
}
