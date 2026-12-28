import {addFootprint,openGround} from '../world/plan.js';
import {roadDistance} from '../world/landscape.js';
import {makeRoof} from '../../physics/roof-profile.js';
import {site,steel,wood,cream} from '../elm-city/region/kit.js';

// These road stretches extend beyond the 2 km building insets. Place game lots
// on the existing surveyed frontage, keeping the park sides and intersections open.
const blocks=[
 [-10286,-29404,[
  ['Lenox Street',1],['Greenwood Avenue',-1],['Citizens Avenue',0],
  ['Fern Street',0],['Unity Street',0],['Cooke Street',-1],
  ['Hill Street',0],['Tudor Street',-1],['Fulton Park Avenue',1],
  ['Lannen Street',0],['Pine Street',0],['Byrneside Avenue',0]
 ]],
 [6868,-26640,[
  ['West Main Street',1],['Smithfield Avenue',0],['Parkview Avenue',0],
  ['Fairview Avenue',0],['Cahill Avenue',0]
 ]]
];
export function parkNeighborhoods(p){
 const {land}=p.colliders;
 let serial=0;
 p.parkBlocks=[];
 for(const [X,Z,frontage] of blocks){
  const roads=p.inland.streets.filter(r=>r.path.some(([x,z])=>Math.abs(x-X)<1200&&Math.abs(z-Z)<1250));
  for(const [name,side] of frontage)for(const road of roads){
   if(road.name!==name)continue;
   let next=13;
   for(let j=1;j<road.path.length;j++){
    const [x,z]=road.path[j-1],[A,B]=road.path[j],l=Math.hypot(A-x,B-z);
    if(l<.1)continue;
    const dx=(A-x)/l,dz=(B-z)/l;
    for(;next<l;next+=19.6)for(const k of side?[side]:[-1,1]){
     const cx=x+dx*next+k*dz*18,cz=z+dz*next-k*dx*18;
     if(Math.hypot(cx-X,cz-Z)>980||Math.hypot(cx-X,cz-Z)<46)continue;
     if(X<0&&(cz>-28515||cx< -10580||cx> -9680))continue;
     if(X>0&&(cz< -26600||cx<6630||cx>7540))continue;
     if(roadDistance(cx,cz,roads)<15||!openGround(p,cx,cz,9))continue;
     const u=k*dx,v=k*dz,w=5+serial%3*.48,d=6.2+(serial%5)*.41;
     const pt=(a,b)=>[cx+u*a-v*b,cz+v*a+u*b];
     const ring=[pt(w,d),pt(-w,d),pt(-w,-d),pt(w,-d)];ring.push(ring[0]);
     const ys=ring.map(([a,b])=>land.heightAt(a,b)),ground=Math.max(...ys),base=Math.min(...ys);
     if(ground-base>3.8||ring.some(([a,b])=>land.waterAt(a,b)>base))continue;
     const floors=serial%4===2?1:2,story=3.1,eave=ground+story*floors,roof=eave+2.35;
     const id=85000000+serial++,yaw=-Math.atan2(v,u);
     addFootprint(p,[id,base-.55,roof,1,[[ring]]]);
     const house=p.structures.at(-1);
     house.shapes[0].roofProfile=makeRoof([ring],eave,roof,-yaw);
     house.poplar={seed:id,floors,ground,story,front:ring[0]};
     p.parkBlocks.push({name,x:cx,z:cz,id});
     const porch=site(p,...pt(0,d+1.1),yaw,ground);
     const h=ground-base;
     porch.box(0,0,6,2.3,-h-.4,h+.64,wood);
     porch.paint(0,0,6.4,2.5,2.9,.22,steel);
     for(const s of [-1,1])porch.box(s*2.77,.82,.17,.17,.23,2.7,cream);
     for(let i=0;i<3;i++)porch.box(0,1.31+i*.33,2.2,.36,-h-.55,h+.72-i*.14,steel);
    }
    next-=l;
   }
  }
 }
}
