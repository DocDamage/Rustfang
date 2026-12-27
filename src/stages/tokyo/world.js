import {createWorldPlan,openGround,nearestOpen} from '../world/plan.js';
import {createStream} from './stream.js';
import {starts} from './starts.js';

const bounds={minX:-20000,maxX:18000,minZ:-17000,maxZ:20000};
export function tokyoWorld(name='Tokyo',load){
  const p=createWorldPlan(name,'tokyo','tokyo',bounds,{});
  p.districts=starts.map(([name,x,z])=>({name,x,z}));
  const anchor=p.districts.find(d=>d.name===name)??p.districts[0];
  p.tokyo=createStream(p,load);
  p.streamTerrain=true;
  p.prepare=async()=>{
    await p.tokyo.prime([anchor]);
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
