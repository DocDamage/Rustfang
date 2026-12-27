// A bounded local fleet follows connected mapped carriageways in Practice and free roam.
import { addBlock, removeShape } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';

const usable=r=>!r.walk&&!r.layer&&r.name&&/^(primary|secondary|tertiary|residential|unclassified)$/.test(r.kind);
function roadsAt(p,x,z,r=0){
  if(!p.nyc)return p.vegas.streets.get(x,z);
  const key=Math.floor(x/250)*1000+Math.floor(z/250);
  if(!r)return p.nyc.streets.get(key)??[];
  const roads=new Set();
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
    for(const road of p.nyc.streets.get(key+i*1000+j)??[])roads.add(road);
  return roads;
}
function controlled(lights,s){
  const [x,z]=s.r.path[s.index+s.dir],k=Math.floor(x/10)*10000+Math.floor(z/10);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    if(lights.get(k+10000*i+j)?.some(([u,v])=>Math.hypot(u-x,v-z)<8))return true;
  return false;
}
function segment(r,index,dir){
  const [x,z]=r.path[index],next=r.path[index+dir];
  if(!next)return;
  const dx=next[0]-x,dz=next[1]-z,length=Math.hypot(dx,dz);
  return {r,index,dir,x,z,length,dx:dx/length,dz:dz/length};
}
function next(a,p){
  const {r,index,dir}=a;
  const more=segment(r,index+dir,dir);
  if(more)return more;
  const [x,z]=r.path[index+dir];
  let best,score=-.25;
  for(const road of roadsAt(p,x,z)){
    if(road===r||(p.nyc&&road.flag)||!usable(road))continue;
    for(const d of road.oneway?[1]:[1,-1]){
      const i=d===1?0:road.path.length-1;
      if(road.path[i][0]!==x||road.path[i][1]!==z)continue;
      const b=segment(road,i,d),dot=a.dx*b.dx+a.dz*b.dz;
      if(dot<-.25)continue;
      const weight=dot+(r.name===road.name?1:0);
      if(weight>score){score=weight;best=b;}
    }
  }
  return best;
}
function sample(s,t){
  const offset=s.r.oneway?0:Math.min(2,s.r.width*.24);
  return {x:s.x+t*s.dx-offset*s.dz,z:s.z+t*s.dz+offset*s.dx,yaw:Math.atan2(s.dx,s.dz)};
}
export function traffic(p){
  const cars=[],set=p.colliders;
  const fleet={cars,clock:0,relics:[],floods:[],tick};
  let refill=0,serial=0;
  function release(a){
    const s=a.shape;
    if(!s)return;
    if(set.list[s.index]===s)removeShape(set,s);
    fleet.detach(a);a.shape=null;
  }
  function place(a,b){
    const {x,z,yaw}=b,y=set.land.heightAt(x,z);
    const health=a.ruin?.health;
    release(a);
    Object.assign(a,b,{y});
    a.shape=addBlock(set,{x,z,yaw,hx:1.11,hz:2.45,y0:y,y1:y+1.93});
    a.shape.easy=true;
    fleet.attach(a);
    if(health!==undefined)a.ruin.health=health;
  }
  function seed(body){
    const pool=[];
    for(const r of roadsAt(p,body.x,body.z,1)){
      if((p.nyc&&r.flag)||!usable(r))continue;
      for(let i=1;i<r.path.length;i++){
        const s=segment(r,i-1,1);
        if(s.length<12)continue;
        const t=s.length*.5,b=sample(s,t),d=Math.hypot(b.x-body.x,b.z-body.z);
        if(d>280||d<65)continue;
        pool.push({s,t,b,d});
      }
    }
    for(const {s,t,b} of pool.sort((a,b)=>a.d-b.d)){
      if(cars.length>=(p.nyc?26:14))break;
      if(cars.some(a=>Math.hypot(a.x-b.x,a.z-b.z)<24)||!openGround(p,b.x,b.z,2))continue;
      const a={s,t,road:serial++%4,police:serial%13===0,tanker:false,crash:0,speed:7+serial%7};
      if(p.nyc)a.taxi=!a.police&&serial%3===0;
      place(a,b);cars.push(a);
    }
  }
  function tick(w,dt){
    const body=w.hero.body;
    fleet.clock+=dt;
    refill-=dt;
    if(refill<=0){refill=2;seed(body);}
    for(let i=cars.length-1;i>=0;i--){
      const a=cars[i],d=Math.hypot(a.x-body.x,a.z-body.z);
      if(a.ruin.down)a.crash+=dt;
      if(d>360||a.crash>7){release(a);cars.splice(i,1);continue;}
      if(a.crash)continue;
      let s=a.s,t=a.t+a.speed*dt;
      if(p.nyc){
        s.signal??=controlled(p.nyc.lights,s);
        const stop=Math.max(.1,Math.min(6,s.length*.45));
        a.red=s.signal&&t>=s.length-stop&&a.t<=s.length-stop&&
          (Math.abs(s.dx)>Math.abs(s.dz))===(fleet.clock%22<11);
        if(a.red)continue;
      }
      while(s&&t>=s.length){t-=s.length;s=next(s,p);}
      if(!s){
        if(d>65){release(a);cars.splice(i,1);}
        continue;
      }
      const b=sample(s,t);
      if([body,...cars].some(c=>c!==a&&Math.hypot(c.x-b.x,c.z-b.z)<7&&
        (c.x-a.x)*s.dx+(c.z-a.z)*s.dz>0))continue;
      if(!openGround(p,b.x+s.dx*4,b.z+s.dz*4,.85))continue;
      a.s=s;a.t=t;place(a,b);
    }
  }
  return fleet;
}
