import {schoolFrontage} from './schools.js';
import {site,stone,wood,cream,gold,brick,steel,green,glass} from '../elm-city/region/kit.js';
import {selectGate} from '../crossroads/join.js';
import {openGround,nearestOpen} from '../world/plan.js';
import {route,sample} from '../crossroads/routes.js';

export const valleyNames=['Cornwall · Dudleytown','Pomfret · Bara-Hack','CT 80 · North Branford',
 'CT 80 · Old Toll Road','CT 80 · Killingworth','CT 80 · Deep River','Connecticut River · Windsor Locks',
 'Connecticut River · Haddam','Connecticut River · Estates'];
const dir=[-1,1];
function district(p,name,x,z,yaw){
 const starts=[];
 for(let j=0;j<38&&starts.length<6;j++){
  const d=12*Math.ceil(j/2)*(j%2?1:-1);
  const q=nearestOpen(p,x+Math.sin(yaw)*d,z+Math.cos(yaw)*d,2.65,22);
  if(q&&!starts.some(([u,v])=>Math.hypot(q[0]-u,q[1]-v)<10))starts.push([...q,yaw]);
 }
 if(starts.length<6)throw Error('Inaccessible start '+name);
 p.transit.starts.set(name,starts);
 p.districts.push({x,z,name});
}
function trees(p,b,u,v,h){
 const [x,z]=b.at(u,v),land=p.colliders.land,y=land.heightAt(x,z);
 if(y>land.waterAt(x,z))p.trees.push({x,z,y,h,w:h*.29,kind:'broadleaf'});
}
function manor(p,[id,x,z,yaw]){
 const b=site(p,x,z,yaw),col=[stone,0xecd7ae,brick,0xeeeae0][id%4];
 b.a.estate=id;
 for(let j=0;j<84;j++){
  const a=j*2.4,r=25+Math.abs(Math.sin(j*23))*39;
  if(Math.cos(a)>.8)continue;
  trees(p,b,r*Math.sin(a),r*Math.cos(a),10+Math.abs(Math.cos(j))*12);
 }
 b.box(0,0,21,13,-3,12,col);
 for(let j=0;j<6;j++)b.paint(0,0,23-1.38*j,15-2*j,9+j*.61,.68,steel);
 for(const s of dir){
  b.box(12*s,0,6.5,10,-3,10,col);
  for(let j=0;j<5;j++)b.paint(12*s,0,7.6-j*1.38,11-j*.66,7+j*.55,.61,steel);
  b.box(7*s,-3,1.3,1.4,9,4,brick);
  b.paint(7*s,-3,1.52,1.66,13,.31,stone);
  for(const v of dir){
   for(const u of [3.85,6.47,8.89,12.2])for(const h of [1,4.87]){
    const z=v*(u>11?5.06:6.56);
    b.paint(s*u,z,1.65,.23,h,2.04,glass);
    b.paint(s*u,z,.1,.29,h,2.04,cream);
    b.paint(s*u,z,1.87,.37,h-.13,.15,cream);
    b.paint(s*u,z,1.87,.37,h+1,.11,cream);
   }
  }
  for(const u of [1.67,4.13])b.box(u*s,9.5,.45,.45,0,7.7,cream);
  for(let j=0;j<8;j++)trees(p,b,s*(17+Math.sin(j*2.5)*2),-14+j*4,11+(id+j)%9);
  for(let j=0;j<4;j++)b.paint(s*(3.6+j*1.55),6.5,1.21,1.15,8.8,.81,cream);
 }
 b.box(0,8,10,4.7,7.5,.67,cream);
 for(let i=0;i<5;i++)b.paint(0,8,10.6-1.88*i,5,8.16+i*.46,.48,steel);
 b.paint(0,6.57,2.51,.22,0,3.5,wood);
 b.paint(0,6.69,2.39,.12,3.6,2.33,glass);
 for(let j=0;j<3;j++)b.box(0,10.4-j,5.51,1,0,.23*(j+1),stone);
}
function parcel(p,[kind,x,z,yaw,r]){
 if(!openGround(p,x,z,6))return;
 const b=site(p,x,z,yaw),w=Math.min(46,r*.68);
 b.a.parcel=kind;
 if(kind==='residential'||kind==='construction'){
  for(const side of dir){
   const u=side*w*.53;
   b.box(u,0,7,9,-1,4,kind==='construction'?stone:cream);
   for(let j=-2;j<=2;j++)b.box(u+j*1.58,4.4,.16,.2,3,3,wood);
   for(let j=0;j<5;j++)b.paint(u,0,8-j*1.4,10,6+j*.46,.48,kind==='construction'?wood:steel);
   b.paint(u,4.53,2,.16,0,2.8,wood);
  }
  return;
 }
 // Sample terrain at each fence post and crop bed, including sloped river bluffs.
 const height=(u,v)=>p.colliders.land.heightAt(...b.at(u,v))-b.y;
 for(const s of dir){
  for(let j=-w;j<=w;j+=5){
   const u=w*s,h=height(u,j);
   b.box(u,j,.16,.16,h-.22,1.53,wood);
   if(j+5<=w)for(const l of [.48,1.1])b.paint(u,j+2.5,.11,5.05,height(u,j+2.5)+l,.13,cream);
  }
 }
 if(kind==='orchard'||kind==='vineyard'){
  for(let i=-w+4;i<w;i+=7)for(let j=-w+4;j<w;j+=7)trees(p,b,i,j,4.8);
 }else if(kind==='farmyard'||kind==='farmland'&&w>25){
  b.box(0,-6,11,12,-2,8,0xa5392a);
  for(let j=0;j<5;j++)b.paint(0,-6,12-2*j,13,6+j*.61,.64,steel);
  b.paint(0,.12,4,.18,0,4.2,wood);
  for(const t of dir)b.paint(t*2,.24,.22,.25,0,4.33,cream);
  for(let j=0;j<10;j++)b.box(9,-6,4,4,-1,11,stone,j*Math.PI/20);
  b.paint(9,-6,4.4,4.4,10,.62,steel);
 }
 if(kind==='farmland')for(let j=-w+2;j<w;j+=2.6)for(let v=3;v<w-2;v+=4)
  b.paint(j,v,1.4,4.1,height(j,v)-.5,1.22,j>0?0x75963d:0xbd9f4b);
}
function ruin(p,x,z,yaw,i){
 const b=site(p,x,z,yaw);
 for(const s of dir){
  for(let j=0;j<7;j++){
   b.box(s*5,j-3,1,1,-.4,.85+((j*7+i)%5)*.14,stone);
   if(j!==3)b.box((j-3)*1.4,s*3,1.4,.86,-.3,.95+(j+i)%2*.27,stone);
  }
 }
 if(i%2===0){
  for(let j=0;j<9;j++)b.box(-3.7,-2,2.5-j*.16,1.43,j*.57,.6,j%2?stone:0x705643);
  b.paint(-3.7,-1.23,.98,.14,.15,1.34,0x211e1d);
 }
}
function settlement(p,i,[goal,path]){
 const drive=route(path,-80-i),end=path.at(-1),[x,z]=goal;
 const angle=Math.atan2(x-end[0],z-end[1]),name=valleyNames[i];
 for(let d=170;d<drive.len-50;d+=52){
  const q=sample(drive,d,12+(Math.floor(d/52)%5)*3),side=sample(drive,d,-16);
  if(q.z> -53000||Math.abs(q.x-22400)<1900)continue;
  for(const {x,z} of [q,side]){
   const y=p.colliders.land.heightAt(x,z);
   if(y>p.colliders.land.waterAt(x,z))p.trees.push({x,z,y,h:10+d%11,w:4,kind:'broadleaf'});
  }
 }
 const title=name.split(' · ')[1];
 for(let d=drive.len-80;d>1000;d-=1600){
  const q=sample(drive,d,8.5);
  if(!openGround(p,q.x,q.z,.75))continue;
  const b=site(p,q.x,q.z,q.yaw+Math.PI);
  b.box(0,0,.18,.18,-.2,4,steel);
  b.box(0,0,6,.19,3.1,1.57,green);
  b.sign(title+'  '+Math.ceil((drive.len-d)/1000)+' km',0,.19,3.89);
 }
 const base=site(p,x,z,angle);
 base.a.ghost=title;
 for(let j=0;j<1050;j++){
  const a=j*2.4,r=22+Math.abs(Math.sin(j*7.13))*118;
  const u=Math.cos(a)*r,v=Math.sin(a)*r;
  if(Math.abs(u)<11||Math.abs(v)<70&&Math.abs(u)<30)continue;
  trees(p,base,u,v,12+Math.abs(Math.sin(j*4.54))*13);
 }
 for(let j=0;j<9;j++)ruin(p,...base.at((j%2?1:-1)*(14+j%3*3),j*14-60),angle+j*.46,j);
 for(let j=0;j<29;j++)for(const s of dir){
  const h=.55+(j*7%4)*.14;
  base.box(s*6,j*4-54,.81,3.9,-1,h+1,stone);
 }
 if(i)for(let j=0;j<17;j++){
  const u=27+j%5*2.4,v=Math.floor(j/5)*3;
  base.box(u,v,.83,.28,0,1+j%4*.08,stone);
  base.paint(u,v,.56,.32,1+j%4*.08,.16,stone);
 }
 const len=Math.hypot(x-end[0],z-end[1]);
 for(let j=-70;j<len;j+=6)for(const s of dir)for(let n=0;n<6;n++){
  const u=s*(8+n*8+Math.sin(j+n)*3);
  if(j<75&&Math.abs(u)<40)continue;
  trees(p,base,u,-j+Math.sin(j*7+n)*2,11+Math.abs(Math.sin(j+n))*11);
 }
 const notice=site(p,end[0]+Math.cos(angle)*10,end[1]-Math.sin(angle)*10,angle+Math.PI);
 notice.box(0,0,.19,.19,-.3,4.2,wood);
 notice.box(0,0,7,.27,2.84,1.51,green);
 notice.sign(title+'  •  '+Math.round(len)+' m',0,.2,3.6);
 district(p,name,...end,angle);
 p.districts.push({name:title+' • foundations',x,z});
 return drive;
}
export function installValley(p,entry){
 if(!p.river)return;
 const [estates,sites,schools,,spines]=p.river.land;
 p.historyRoutes=p.river.drives.map((r,i)=>settlement(p,i,r));
 for(const lot of estates)manor(p,lot);
 for(const lot of sites)parcel(p,lot);
 for(const [name,x,z] of schools){
  if(name==='East Haven High School')continue;
  p.districts.push({name,x,z});
  schoolFrontage(p,name,x,z);
 }
 const route80=spines.filter(([,t])=>t.highway).flatMap(([,t,a])=>a);
 for(const [i,[x,z]] of [[9500,-2400],[17000,-5000],[30000,-5900],[39900,-7000],
  [24100,-68700],[31600,-20500],[estates[0][1],estates[0][2]+31]].entries()){
  const points=i<4?route80:p.river.roads.filter(r=>!r[5]&&r[3]>=4&&Math.abs(x-r[2][0][0])<2500&&
    Math.abs(z-r[2][0][1])<2500).flatMap(r=>r[2]);
  const dist=([u,v])=>Math.hypot(x-u,z-v);
  const near=points.reduce((a,b)=>dist(a)<dist(b)?a:b,[x+3000,z]);
  district(p,valleyNames[i+2],...(i===6?[x,z]:near),Math.PI/2);
 }
 if(valleyNames.includes(entry))selectGate(p,entry);
}
