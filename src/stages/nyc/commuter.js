import {railProfiles} from './rail-grade.js';
import {connectPlatforms} from './concourse.js';
import {unit} from '../world/grift-kit.js';
import {openGround} from '../world/plan.js';

// Keep the GTFS position intact. Place the access point on nearby drivable ground.
function gate(p,x,z){
  for(let i=0;i<1500;i++){
    const d=3*Math.sqrt(i),u=x+d*Math.cos(i*2.4),v=z+d*Math.sin(i*2.4);
    if(openGround(p,u,v,3.8)&&!p.boarding.some(r=>Math.hypot(r.x-u,r.z-v)<15))return [u,v];
  }
  throw Error('No commuter entrance near '+x+','+z);
}
export function commuterRail(p){
  const [stops,legs]=p.nyc.commuter,network=new Map();
  const profile=railProfiles(p);
  const ids=new Set(legs.map(l=>l[1]));
  for(const id of ids){
    const [name,X,Z]=stops[id],service=id.startsWith('mnr')?'Metro-North':'LIRR';
    const [x,z]=gate(p,X,Z),y=p.colliders.land.surfaceHeightAt(x,z);
    const label=service+' · '+name;
    const sign=unit(p,x,z,label);
    for(const k of [-1,1]){
      sign.box(4*k,0,.25,.4,y-.6,6.6,0x525863);
      sign.paint(4*k,0,.36,.46,y+1,3.6,service==='LIRR'?0x145ec7:0xc63236);
    }
    sign.banner(label,y+5.48,0,8.4,1.1,0x10325c);
    const r={id,name,label,service,x,y,z,origin:[X,Z],hosts:[sign.a],options:[],metro:true,seats:[{}]};
    network.set(id,r);p.boarding.push(r);
  }
  for(const [line,id,to,following,path] of legs){
    const arc=[0];
    for(let j=1;j<path.length;j++)arc.push(arc[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]));
    network.get(id).options.push({line,target:network.get(to),following,path,arc,profile});
  }
  for(const r of network.values())for(const leg of r.options){
    const i=leg.target.options.findIndex(a=>a.line===leg.line&&a.target.id===leg.following);
    if(i>=0)leg.next=i;
  }
  p.commuter=network;
  const penn=network.get('lirr237');
  penn.hall=p.stations.get('128').hall;penn.end=0;
  penn.hall.ends[0].push(penn);
  connectPlatforms(p);
}
