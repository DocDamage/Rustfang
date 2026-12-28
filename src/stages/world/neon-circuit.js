// Street distances are authored in metres on a straightened resort corridor. +Z points south.
import { createRng } from '../../core/rng.js';
import { addBlock, queryArea } from '../../physics/colliders.js';
import { pad, ramp, strip } from '../layout-kit.js';
import { addPiece, addSite, createWorldPlan, openGround, setCombatSites } from './plan.js';
import { flyover, landmarks, lot } from './vegas-sites.js';

export const vegasStarts=[
  ['Vegas • Fountain Lake',0,130],['Vegas • Welcome Sign',0,3420],['Vegas • Pyramid',0,2100],
  ['Vegas • Tropicana',0,1600],['Vegas • Casino Run',98,-305],['Vegas • High Roller',414,-306],
  ['Vegas • Sphere',694,-817],['Vegas • North Strip',0,-2550],['Vegas • Tower',0,-3890],
  ['Vegas • Arts District',-172,-5420],['Vegas • Fremont',-205,-7200],['Vegas • I-15',-780,1230],
];
const cross=[-7460,-7200,-6990,-6720,-6380,-6060,-5780,-5310,-5080,-4520,-4140,-3480,-3080,
  -2400,-1860,-1150,-670,0,450,1110,1600,2340,3010,3720];
function roads(p){
  const road=(width,...path)=>p.roads.push({path,width});
  for(const [x,w] of [[0,42],[-780,40],[-531,21],[535,24],[924,19],[-1000,18]]){
    road(w,[x,-7600],[x,3800]);
  }
  for(const z of cross)road(z===-7200?31:24,[-1060,z],[1060,z]);
  const exits=[[-6720,'FREMONT'],[-5780,'ARTS DIST'],[-5080,'CHARLESTON'],[-4140,'TOWER'],
    [-3480,'SAHARA'],[-2400,'N STRIP'],[-1150,'SPRING MTN'],[0,'FLAMINGO'],[1600,'TROPICANA'],
    [2340,'PYRAMID'],[3010,'S STRIP']];
  for(const [z,label] of exits){
    flyover(p,z,label);
    for(const s of [-1,1])road(12,[-780,z+s*237],[-723,z+s*137],[-687,z+s*65],[-687,z]);
  }
  for(const side of [-1,1]){
    const trunk=side<0?-304:310;
    road(14,[trunk,-7600],[trunk,-5790]);
    road(16,[side*367,-5240],[side*367,-3080]);
    for(let z=-6570;z<=3500;z+=800)addPiece(p,strip(side*9,z,7,16,side>0?180:0));
  }
  road(15,[359,-1150],[359,-670],[335,-531],[335,0]);
  road(17,[-443,450],[-443,0],[-401,-150],[-401,-670]);
  road(19,[0,3010],[220,2740],[535,2630],[924,2630]);
}
function infill(p){
  const rng=createRng(702),near=[];
  const clear=(x,z,a,b)=>{
    if(Math.abs(x-416)<a+83&&Math.abs(z+340)<b+115)return false;
    if(Math.abs(x-177)<a+100&&Math.abs(z+305)<b+40)return false;
    if(Math.abs(x+173)<a+100&&Math.abs(z+5520)<b+40)return false;
    if(Math.abs(x-177)<a+14&&Math.abs(z+305)<b+93)return false;
    if(Math.abs(x+173)<a+14&&Math.abs(z+5520)<b+93)return false;
    if(queryArea(p.colliders,x-a,z-b,x+a,z+b,near))return false;
    if(Math.abs(x+148)<a+120&&Math.abs(z-223)<b+172)return false;
    for(const {path,width} of p.roads){
      for(let i=1;i<path.length;i++){
        const [u,v]=path[i-1],[r,t]=path[i];
        if(Math.abs(x-(u+r)/2)<a+Math.abs(u-r)/2+width/2&&
          Math.abs(z-(v+t)/2)<b+Math.abs(v-t)/2+width/2)return false;
      }
    }
    return true;
  };
  for(const d of p.districts){
    for(const side of [-1,1]){
      const x=d.x+side*89,z=d.z;
      if(!clear(x,z,11,27))continue;
      addPiece(p,ramp(x,z,16,22,6,side>0?0:180));
      addPiece(p,pad(x,z-side*21,18));
    }
  }
  for(const [x0,span] of [[81,38],[167,64],[278,78],[414,78],[618,73],[810,88],[1000,54]]){
    for(const s of [-1,1])for(let z=-7560;z<3760;z+=rng.range(67,113)){
      const x=s*(x0+rng.range(-11,11)),w=span*rng.range(.68,1.13),l=rng.range(33,64);
      if(!clear(x,z,w/2+7,l/2+7))continue;
      const high=x0>100&&x0<500&&z>-4100&&z<2760;
      const h=high?rng.range(14,87):rng.range(6,24);
      lot(p,'block',x,z,w,l,h,Math.floor(rng.next()*5));
    }
  }
  for(let z=-7560;z<3780;z+=26)for(const s of [-1,1]){
    const x=s*27;
    if(s<0&&Math.abs(z-3500)<52)continue;
    if(cross.some(u=>Math.abs(z-u)<20)||!openGround(p,x,z,4))continue;
    const h=rng.range(9,15),shape=addBlock(p.colliders,{x,z,y0:0,y1:h,hx:.33,hz:.33});
    p.trees.push({x,z,h,w:4.3,y:0,kind:'palm',shape});
    if(z%4===0&&cross.every(u=>Math.abs(u-z-9)>18))lot(p,'lamp',s*24,z+9,.38,.38,9);
  }
}
export function neonCircuit(name='Neon Circuit'){
  const lake={x:-148,z:223,rx:110,rz:161};
  const wet=(x,z)=>((x-lake.x)/lake.rx)**2+((z-lake.z)/lake.rz)**2<1;
  const land={heightAt:(x,z)=>wet(x,z)?-4:0,waterAt:(x,z)=>wet(x,z)?-.2:-Infinity,lakes:[lake]};
  const p=createWorldPlan(name,'vegas','vegas',{minX:-1100,maxX:1100,minZ:-7650,maxZ:3850},land);
  p.districts=vegasStarts.map(([name,x,z])=>({name,x,z}));
  roads(p);landmarks(p);infill(p);
  for(const {x,z} of p.districts)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    addSite(p,x+96*Math.cos(a),z+96*Math.sin(a),['crates','bench','planter'][i%3]);
  }
  const ordered=[...p.districts].sort((a,b)=>Number(b.name===name)-Number(a.name===name));
  setCombatSites(p,ordered.map(d=>[d.x,d.z]));
  const under=ordered.findIndex(d=>d.name==='Vegas • Fremont');
  // Start on the street, clear of the roof and the two boost plates.
  p.plan.startDistricts[under]=[-96,-130,-154,-246,-276,-318].map((x,i)=>
    [x,-7200+(i%2?6:-6),i<3?-Math.PI/2:Math.PI/2]);
  if(name==='Vegas • Fremont'){
    p.plan.starts=p.plan.startDistricts[0];
    p.homes=p.plan.starts.slice(1,4).map(([x,z,yaw])=>({x,z,y:0,yaw,spar:''}));
  }
  const vantage={
    'Vegas • Welcome Sign':[-13,3544,-2.84],'Vegas • Fremont':[-54,-7200,-Math.PI/2],
    'Vegas • Casino Run':[177,-241,Math.PI],'Vegas • Arts District':[-173,-5452,Math.PI],
    'Vegas • Fountain Lake':[7,388,Math.PI],'Vegas • Pyramid':[-10,2300,-2.66],
    'Vegas • Sphere':[700,-755,Math.PI],'Vegas • High Roller':[416,-237,Math.PI],
    'Vegas • Tower':[0,-3735,-2.8],
  };
  const view=vantage[ordered[0].name];
  if(view&&openGround(p,view[0],view[1],3))p.spawn={x:view[0],z:view[1],yaw:view[2],y:0};
  if(name!=='Las Vegas')p.plan.startDistricts=[p.plan.starts];
  return p;
}
