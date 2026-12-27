import {nearestOpen,addSite} from '../../world/plan.js';
import {heights,hamden} from './heights.js';
import {harbor} from './harbor.js';
import {halls} from './halls.js';
import {covers} from '../../../physics/colliders.js';

export const destinations=[
  ['East Rock Park',854,-2066,38],['West Rock Ridge',-3980,-2684,45],
  ['Yale Bowl',-3823,-517,37],['Westville Village',-3906,-2240,56],
  ['Tweed Airport',2460,4540,65],['Port of New Haven',830,2830,66],['Long Wharf',-410,1850,53],
  ['Union Station',-992,1233,48],['IKEA New Haven',-433,1420,70],
  ['New Haven Coliseum',-894,681,48],['Yale Peabody Museum',-550,-844,54],
  ['Hamden Center',1030,-8200,42],['Sleeping Giant',2350,-13585,55],['Lake Whitney',100,-4050,60]
];
export function regionalLandmarks(p){
  const first=p.coast.length;
  grade(p);
  heights(p);harbor(p);halls(p);hamden(p);
  p.regional=p.coast.slice(first);
  const zones=p.regional.filter(a=>a.collision.length);
  p.regionClear=(x,z)=>zones.some(a=>Math.abs(x-a.x)<120&&Math.abs(z-a.z)<120&&
    a.collision.some(s=>covers(s,x,z,2.5)));
}
export function regionStarts(p,entry){
  p.regionalStarts=new Map();
  for(const [name,x,z,r] of destinations){
    const starts=[];
    for(let i=0;i<72&&starts.length<6;i++){
      const a=i*Math.PI/3+Math.floor(i/6)*.265,d=r+Math.floor(i/12)*10;
      const pt=nearestOpen(p,x+d*Math.sin(a),z+d*Math.cos(a),3,28);
      if(!pt||starts.some(([u,v])=>Math.hypot(pt[0]-u,pt[1]-v)<15))continue;
      starts.push([...pt,Math.atan2(x-pt[0],z-pt[1])]);
    }
    if(starts.length<6)throw Error('Insufficient open starts at '+name);
    p.districts.push({name,x,z});
    p.regionalStarts.set(name,starts);
    if(p.name==='Elm City Armageddon')p.plan.startDistricts.push(starts);
    for(const [u,v,yaw] of starts){
      const pt=nearestOpen(p,u+12*Math.sin(yaw),v+12*Math.cos(yaw),1.6,18);
      if(pt)p.pickups.push(pt);
      addSite(p,u+12*Math.cos(yaw),v-12*Math.sin(yaw),'crates');
    }
  }
  selectRegion(p,entry);
}
export function selectRegion(p,entry){
  const starts=p.regionalStarts.get(entry);
  if(!starts)return;
  const poses=starts.map(([x,z,yaw])=>({x,z,yaw,y:p.colliders.land.heightAt(x,z),spar:''}));
  p.name=entry;p.plan={starts,startDistricts:[starts]};p.spawn=poses[0];p.homes=poses.slice(1,4);
}

// Grade the play floors without modifying the shared source tiles. Feather to the original
// terrain outside each wall, so doors and ramps meet both the physics and rendered ground.
function grade(p){
  const pads=[
    [-550,-844,-.32,33,43,16],[-433,1420,-.594,78,53,2.81],[-992,1233,-.594,14,46,3.8],
    [-894,681,-.34,47,55,5],[-3823,-517,-.64,32,60,5.42],[2460,4540,0,49,28,2.55]
  ].map(([x,z,r,w,d,y])=>({x,z,c:Math.cos(r),s:Math.sin(r),w,d,y}));
  const land=p.colliders.land;
  for(const key of ['heightAt','visualHeightAt']){
    const raw=land[key];
    land[key]=(x,z)=>{
      for(const a of pads){
        const u=x-a.x,v=z-a.z;
        if(Math.abs(u)>130||Math.abs(v)>130)continue;
        const edge=Math.max(Math.abs(u*a.c-v*a.s)-a.w,Math.abs(v*a.c+u*a.s)-a.d);
        if(edge<=1)return a.y;
        if(edge<12)return a.y+(raw(x,z)-a.y)*(edge-1)/11;
      }
      return raw(x,z);
    };
  }
}
