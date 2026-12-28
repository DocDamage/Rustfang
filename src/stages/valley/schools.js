import {site,brick,cream,steel,glass,wood,blue} from '../elm-city/region/kit.js';
import {openGround} from '../world/plan.js';
import {roadDistance} from '../world/landscape.js';

// Keep surveyed school footprints when present. Where a school is mapped only
// by a point, add a modest open teaching building if the full parcel is clear.
export function schoolFrontage(p,name,x,z){
 const roads=new Set(),I=Math.floor(x/250),J=Math.floor(z/250);
 for(let u=I-1;u<=I+1;u++)for(let v=J-1;v<=J+1;v++){
  for(const r of p.inland.cells.get(u*4096+v)??[])roads.add(r);
 }
 let distance=Infinity,yaw=0;
 for(const r of roads)for(let i=1;i<r.path.length;i++){
  const [u,v]=r.path[i-1],[X,Z]=r.path[i],dx=X-u,dz=Z-v;
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
  const a=u+t*dx-x,b=v+t*dz-z,d=Math.hypot(a,b);
  if(d<distance){distance=d;yaw=Math.atan2(a,b);}
 }
 const b=site(p,x,z,yaw);
 const clear=distance>31&&openGround(p,x,z,22)&&!p.campuses.some(c=>Math.hypot(c.x-x,c.z-z)<255);
 if(clear){
  b.frame(36,18,7,brick,7);
  p.indoorRooms.push(b.a.room);
  b.box(0,10,12,4,4.8,.46,blue);
  for(const s of [-1,1]){
   b.box(4*s,-3,.29,12,0,7,cream);
   b.box(11*s,-8.55,9,.21,1.03,2.68,0x21514a);
   for(const v of [-4,0,4])for(const u of [7.6,14]){
    b.box(u*s,v,4,1.16,.62,.17,wood);
    for(const j of [-1,1]){
     b.paint((u+j*1.3)*s,v,.19,.8,0,.62,steel);
     b.paint((u+j*1.3)*s,v+1.2,.82,.61,0,.53,blue);
    }
   }
   for(const j of [7,11,15])b.paint(j*s,9.46,3,.15,1.7,2.76,glass);
  }
 }
 for(let d=Math.min(100,distance-10);d>=6;d-=4){
  const [u,v]=b.at(0,d);
  if(!openGround(p,u,v,5)||roadDistance(u,v,roads)<8)continue;
  const marker=site(p,u,v,yaw);
  for(const s of [-1,1])marker.box(s*4,0,.28,.28,-.5,4.94,brick);
  marker.box(0,0,9.5,.43,1.83,2.52,blue);
  marker.sign(name,0,.26,3.11);marker.a.bill={accent:cream,w:9,number:true};
  return;
 }
 if(clear)b.sign(name,0,12.14,5.78);
}
