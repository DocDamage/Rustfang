import {shoreStarts} from './offshore.js';
import {createWorldPlan,openGround,nearestOpen} from '../world/plan.js';
import {createStream} from './stream.js';
import {destinations} from './destinations.js';
import {extension} from './extension.js';

const bounds={minX:-76000,maxX:18000,minZ:-26000,maxZ:20000};
export function tokyoWorld(name='Tokyo',load){
  const p=createWorldPlan(name,'tokyo','tokyo',bounds,{});
  p.region=destinations.find(d=>d[0]===name)?.[3]??'tama';
  p.island=p.region!=='tama';
  if(!p.island)p.colliders.bounds.cut={x:-20000,z:-17000};
  p.districts=destinations.filter(d=>(d[3]??'tama')===p.region).map(([name,x,z])=>({name,x,z}));
  const anchor=p.districts.find(d=>d.name===name)??p.districts[0];
  let loader=load;
  p.tokyo=createStream(p,key=>loader(key));
  p.streamTerrain=true;
  p.prepare=async()=>{
    loader??=await extension(p);
    await p.tokyo.prime([anchor]);
    const mode=destinations.find(d=>d[0]===name)?.[4];
    if(mode==='suites'){
      const hotels=[...p.tokyo.cells.values()].flatMap(c=>c.objects).filter(o=>o.rings&&o.h>22&&o.h<100&&
        o.shapes[0].hx>10&&o.shapes[0].hz>10&&o.rings[0].length<35);
      const distance=o=>Math.hypot(o.shapes[0].cx-anchor.x,o.shapes[0].cz-anchor.z);
      const host=hotels.sort((a,b)=>distance(a)-distance(b)).find(o=>p.tokyo.activate(o)&&!o.storeys.compact);
      if(!host)throw Error('High-rise unavailable');
      p.suites=host;
    }
    if(mode==='shore')return shoreStarts(p,anchor);
    if(mode&&!p.suites)return special(p,anchor,mode);
    // Sample real road tangents, avoiding bridge piers and overhead spans.
    const list=[];
    for(const c of p.tokyo.cells.values())for(const {a,b,type,width} of c.roads){
      if(type>1)continue;
      const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/6);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,x=a[0]+dx*t,z=a[1]+dz*t,d=Math.hypot(x-anchor.x,z-anchor.z);
        if(d<320)list.push({x,z,d,yaw:Math.atan2(dx,dz),width});
      }
    }
    list.sort((a,b)=>(a.d-Math.min(a.width,14)*1.8)-(b.d-Math.min(b.width,14)*1.8));
    const sites=[];
    for(const {x,z,yaw} of list){
      if(sites.some(s=>Math.hypot(x-s.x,z-s.z)<24)||!openGround(p,x,z,3))continue;
      sites.push({x,z,yaw});
      if(sites.length>=23)break;
    }
    if(sites.length<6)throw Error('Insufficient clear Tokyo starts near '+name);
    const origin=sites[0];
    if((anchor.x-origin.x)*Math.sin(origin.yaw)+(anchor.z-origin.z)*Math.cos(origin.yaw)<0)origin.yaw+=Math.PI;
    p.spawn={...origin,y:p.colliders.land.heightAt(origin.x,origin.z)};
    p.plan.starts=sites.slice(0,6).map(({x,z,yaw},i)=>[x,z,i?Math.atan2(origin.x-x,origin.z-z):yaw]);
    if(p.suites){
      const {lift:{x,z},levels}=p.suites.storeys;
      const index=Math.floor(levels.length/2),y=levels[index].y;
      p.spawn={x,y,z,yaw:0};p.plan.starts[0]=[x,z,0];
      p.colliders.land.startAt=(u,v)=>u===x&&v===z&&!p.suites.storeys.levels[index].slab.ruin?.down?y:undefined;
    }
    p.plan.startDistricts=[p.plan.starts];
    p.homes=sites.slice(1,4).map(s=>({...s,y:p.colliders.land.heightAt(s.x,s.z),spar:''}));
    p.pickups=sites.slice(6).map(s=>[s.x,s.z]);
    for(const [i,s] of sites.slice(6).entries()){
      const pos=nearestOpen(p,s.x+6*Math.cos(s.yaw),s.z-6*Math.sin(s.yaw),1,4);
      if(pos)p.props.push({x:pos[0],z:pos[1],yaw:s.yaw,y:p.colliders.land.heightAt(...pos),
        kind:['bench','crates','planter'][i%3]});
    }
    return p;
  };
  return p;
}

function special(p,anchor,mode){
  const sites=[];
  const land=p.colliders.land;
  for(const c of p.tokyo.cells.values())for(const o of c.objects){
    if(mode==='shop'){
      if(!o.room||o.room.d<16||o.room.w<11)continue;
      const {cx,cz,yaw,sin,cos,d}=o.room;
      const x=cx-sin*(d/2-2),z=cz-cos*(d/2-2);
      if(openGround(p,x,z,2.5))sites.push({x,z,y:land.heightAt(x,z),yaw});
    }else{
      const metro=mode.length===3;
      if(metro?o.line!==mode[0]:mode==='bridge'?!o.cable:!o.bore||o.line||!o.covered||o.width<7)continue;
      const {cx:x,cz:z,sin,cos,hz}=o.shapes[0];
      if(hz<4&&!o.entry)continue;
      sites.push({x,z,y:(o.y0+o.y1)/2,yaw:Math.atan2(sin,cos),id:o.id});
    }
  }
  const distance=a=>Math.hypot(a.x-anchor.x,a.z-anchor.z);
  const chosen=[];
  for(const s of sites.sort((a,b)=>distance(a)-distance(b))){
    if(chosen.some(v=>Math.hypot(v.x-s.x,v.z-s.z)<23))continue;
    chosen.push(s);
    if(chosen.length>=6)break;
  }
  if(chosen.length!==6)throw Error('Missing '+mode+' starts');
  land.startAt=(x,z)=>{
    const s=chosen.find(v=>v.x===x&&v.z===z);
    if(!s)return;
    if(mode==='shop')return land.heightAt(x,z);
    const span=p.tokyo.cells.get(Math.floor(x/250)+','+Math.floor(z/250))?.objects.find(o=>o.id===s.id);
    if(span&&!span.ruin?.down)return s.y;
  };
  const {x,y,z,yaw}=chosen[0];
  p.spawn={x,y,z,yaw};
  p.plan.starts=chosen.map(s=>[s.x,s.z,s.yaw]);
  p.plan.startDistricts=[p.plan.starts];
  p.homes=chosen.slice(1,4).map(({x,y,z,yaw})=>({x,y,z,yaw,spar:''}));
  return p;
}
