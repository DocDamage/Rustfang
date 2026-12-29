import {soundStarts} from './sound-roads.js';
import {eastStarts} from './east-haven.js';
import {reserved} from './clearance.js';
import {meriden,elevation} from './meriden.js';
import {createWorldPlan} from '../world/plan.js';
import {site,street,steel,stone,cream,gold,green} from '../elm-city/region/kit.js';
import {underworld,rooms} from './underworld.js';
import {traffic} from './traffic.js';
import {routes,bridge,tunnel,sample} from './routes.js';
import {addBlock} from '../../physics/colliders.js';
const east=Math.PI/2;
const junctions=[
 ['I-95 Milford',0,1100],['I-95 Branford',0,35000],['I-91 Meriden',1,31300],
 ['Merritt Parkway',2,32000],['Heroes Tunnel',2,tunnel],['Wilbur Cross Parkway',2,85500],
 ['Route 34 Derby',3,4200],['Boston Post Road',4,9700],['Route 10 Hamden',5,12100],
 ['Q Bridge',0,bridge-252],['Downtown New Haven',3,19950]
];
export const gates=[...junctions.map(([name,id,d])=>{
 const {x,z,yaw}=sample(routes[id],d);return [name,x,z,yaw];
}),['Undercliff Road',8178,-26938,-1.52],['Meriden Mall',8986,-26899,1.455],
 ['7-Eleven Chamberlain',8416,-26709,2.84],...eastStarts,...soundStarts,...rooms.map(([name,x,z])=>[name,x,z,east])];
export function motorway(p,r){
 p.roads.push(r);
 for(let d=320;d<r.len;d+=900){
  const {x,z,yaw}=sample(r,d);
  if(p.isLegacy?.(x,z))continue;
  if(Math.abs(d-bridge)<280&&r.id===0||r.id===2&&Math.abs(d-tunnel)<220)continue;
  if(reserved(x,z,70,r.name))continue;
  const s=site(p,x,z,yaw);
  for(const k of [-1,1])s.box(k*(r.width/2+1),0,.55,.55,0,10,steel);
  s.box(0,0,r.width+3,.6,9,.7,steel);s.box(0,0,14,.6,7,2.5,green);
  s.sign(r.name+'  •  '+(d/1000).toFixed(1)+' km',0,.36,8.2);
  if(Math.floor(d/900)%5===1)for(let j=0;j<9;j++){
   const a=sample(r,d+j*6,-r.width/2+.55+Math.min(j,4)*.54);
   const b=site(p,a.x,a.z,a.yaw);
   b.box(0,0,1,4,0,1.3,0xf36524);b.paint(0,0,1.1,4.1,.65,.32,cream);
  }
 }
 for(let d=20;d<r.len;d+=29){
  const point=sample(r,d);
  const side=Math.sin(d*18)>0?1:-1;
  const {x,z}=sample(r,d,side*(30+26*Math.abs(Math.sin(d*.13))));
  if(p.sound&&x< -7500&&z>3500||p.isLegacy?.(x,z)||reserved(x,z,22))continue;
  // Do not put procedural shops or trees in the Housatonic river channel.
  if(p.colliders.land.waterAt?.(x,z)>p.colliders.land.heightAt(x,z))continue;
  // Mapped East Haven buildings and canopy replace generic roadside strips.
  if(p.isLegacy&&x>3350&&x<5500&&z>3080&&z<7500)continue;
  if(r.id===4){
   if(Math.floor(d/29)%4===0&&!reserved(x,z,29)&&!reserved(x,z,58,r.name))
    street(p,x,z,3,point.yaw+side*east,true);
  }else{
   const h=10+7*Math.sin(d),y=p.colliders.land.heightAt(x,z),shape=addBlock(p.colliders,
     {x,z,hx:.32,hz:.32,y0:y,y1:y+5});
   p.trees.push({x,z,y,h,w:h*.23,shape,kind:'pine'});
  }
 }
}
function frame(p,r,d,lane=0){
 const o=sample(r,d,lane),angle=o.yaw-east,c=Math.cos(angle),s=Math.sin(angle);
 return (x,z,yaw=0)=>site(p,o.x+x*c+z*s,o.z+z*c-x*s,angle+yaw);
}
function crossing(p){
 const local=frame(p,routes[0],bridge);
 for(const k of [-1,1]){
  local(k*151,0).box(0,0,36,60,0,9,steel,-k*east,true,true);
  const b=local(k*90,0);
  for(const s of [-1,1]){
   b.box(0,s*17,3,2,0,40,stone);
   for(let j=1;j<=7;j++)for(const dir of [-1,1]){
    // Stepped suspension fans, sampled along each stay.
    for(let i=0;i<25;i++)b.paint(dir*(i+.5)*j*.45,s*17,.34,.28,9+(24-i)*(31-j)/25,1.32,cream);
   }
  }
  b.paint(0,0,3,35,35,2,stone);
 }
 for(let i=-5;i<=5;i++){
  const x=i*22;
  for(const s of [-1,1]){
   const b=local(x,8.5*s);
   b.box(0,0,22,17,8,1,0x414652);
   b.paint(0,5*s,22,.3,9,.05,gold);b.paint(0,-1*s,9,.16,9,.05,cream);
   b.box(0,8.35*s,22,.3,9,1,stone);
   b.a.deck=true;b.a.at=i*22;b.a.side=s;
  }
  const a=local(x,0);
  a.paint(0,0,22,27,.02,.08,steel);
  for(const s of [-1,1]){
   a.box(0,s*12,1,1,0,8,gold);a.paint(0,s*10,22,.3,.11,.04,cream);
  }
 }
 local(0,19).sign('MAINTENANCE  •  LOWER LEVEL',0,0,4);
}
export function mountain(p){
 const local=frame(p,routes[2],tunnel,-9.59);
 for(let x=-160;x<=160;x+=40){
  const b=local(Math.abs(x)===160?x*1.018: x,0);
  const span=Math.abs(x)===160?45.76:40;
  b.box(0,0,span,42,13,4,stone);b.box(0,0,span,.6,0,13,steel);
  for(const k of [-1,1]){
   b.box(0,19*k,span,2,0,14,steel);
   for(let j=0;j<5;j++)b.box(0,k*(29+j*16),40,16,0,18+(5-j)*8+9*Math.cos(x/51),j>2?green:stone);
   for(let j=-15;j<=15;j+=10){
    b.paint(j,17.9*k,.45,.3,0,13,gold);b.paint(j,10*k,6,.45,12.7,.2,cream);
   }
  }
  b.box(0,0,40,40,17,40+9*Math.cos(x/51),stone);
 }
}
export function network(name){
 const below=rooms.some(([label])=>name===label),floods=[];
 const land={heightAt:below?()=>0:elevation,waterAt:(x,z)=>floods.find(f=>Math.abs(x-f.x)<65&&
   Math.abs(z-f.z)<65)?.level??-Infinity};
 const bounds=below?{minX:-900,maxX:900,minZ:230,maxZ:1160}:
  {minX:-69000,maxX:15400,minZ:-30700,maxZ:40000};
 const p=createWorldPlan(name,below?'lower-city':'crossroads','crossroads',bounds,land);
 p.coast=[];p.transit={floods,cars:below?[]:traffic(routes),relics:[],clock:0};
 const entries=below?gates.slice(-rooms.length):gates.slice(0,-rooms.length);
 p.districts=entries.map(([name,x,z])=>({name,x,z}));
 if(below)underworld(p);
 else{
  routes.forEach(r=>motorway(p,r));crossing(p);mountain(p);
  meriden(p);p.streamTerrain=true;
 }
 const [,x,z,r]=entries.find(g=>g[0]===name);
 const starts=[];
 for(const v of [-35,-21,-7,7,21,35]){
  const u=name==='Heroes Tunnel'?5:v<0?4:-4;
  starts.push([x+Math.sin(r)*v+Math.cos(r)*u,z+Math.cos(r)*v-Math.sin(r)*u,r+(v>0?Math.PI:0)]);
 }
 const poses=starts.map(([x,z,yaw])=>({x,z,y:land.heightAt(x,z),yaw,spar:''}));
 p.spawn=poses[0];p.homes=poses.slice(1,4);p.plan={starts,startDistricts:[starts]};
 for(const [,x,z,r] of entries)for(const s of [-1,1])p.pickups.push([x+s*48*Math.sin(r)+4*Math.cos(r),
   z+s*48*Math.cos(r)-4*Math.sin(r)]);
 p.transit.decks=p.coast.filter(a=>a.deck);return p;
}
