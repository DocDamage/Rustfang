// Each menu selection is a starting position in one continuous world. The first pair faces a landmark.
import { nearestOpen } from '../world/plan.js';

export const districts=[
  ['Chapel Park',[[968,726],[983,665],[948,619],[939,739],[996,752],[913,687]],[1002,715]],
  ['Edgewood Park',[[-3472,-1604],[-3490,-1636],[-3511,-1607],[-3505,-1562],[-3466,-1663],[-3461,-1623]],
    [-3508,-1650]],
  ['Wooster Street',[[-207,642],[-157,646],[-261,641],[-109,649],[-334,637],[-432,631]],[-177,644]],
  ['York Street',[[-1258,-260],[-1216,-336],[-1239,-295],[-1269,-240],[-1199,-366],[-1288,-206]],[-1234,-316]],
];
export function neighborhoodStarts(p,entry){
  for(const [name,points,[tx,tz]] of districts){
    if(name==='Edgewood Park'&&!p.geo.west)continue;
    const starts=points.map(([a,b],i)=>{
      const point=nearestOpen(p,a,b,2.5,30);
      if(!point)throw Error('Blocked start at '+name);
      const [x,z]=point;
      const [u,v]=i?points[0]:[tx,tz];
      return [x,z,Math.atan2(u-x,v-z)];
    });
    p.districts.push({name,x:tx,z:tz});
    if(p.name==='Elm City Armageddon')p.plan.startDistricts.push(starts);
    for(const [a,b] of starts){
      const pt=nearestOpen(p,a+(tx-a)*.4,b+(tz-b)*.4,1.5,16);
      if(pt)p.pickups.push(pt);
    }
    if(entry===name){
      const positions=starts.map(([x,z,yaw])=>({x,z,yaw,y:p.colliders.land.heightAt(x,z)}));
      p.name=name;
      p.plan={starts,startDistricts:[starts]};
      p.spawn=positions[0];
      p.homes=positions.slice(1,4).map(s=>({...s,spar:''}));
    }
  }
}

// Crown maxima include branches over the road. They cannot double as physical trunks in traffic lanes.
export function clearStreets(p){
  p.yorkWays=p.geo.osm.features.filter(f=>f.tags.name==='York Street'&&f.tags.highway&&f.geometry);
  const segments=[];
  for(const path of [...p.wooster,...p.yorkWays.map(w=>w.geometry)]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z;
      segments.push({x,z,dx,dz,sq:dx*dx+dz*dz||1});
    }
  }
  return (x,z)=>{
    if(!(x>=-1820&&x<=-1120&&z>=-500&&z<608||x>=-485&&x<=365&&z>616&&z<685))return false;
    for(const s of segments){
      const u=x-s.x,v=z-s.z,t=Math.min(1,Math.max(0,(u*s.dx+v*s.dz)/s.sq));
      if((u-s.dx*t)**2+(v-s.dz*t)**2<4.72**2)return true;
    }
    return false;
  };
}
