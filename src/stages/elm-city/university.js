// Two disjoint university parcels. Use actual paths and parking-aisle centrelines across the property.
import { inRing } from '../../physics/prisms.js';
import { addBlock } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';

export function universityWays(plan){
  const {ways}=plan.geo.campus;
  const plots=ways.filter(([id])=>id===42735104||id===1214703936).map(r=>r[2]);
  const inside=([x,z])=>plots.some(g=>inRing(g,x,z));
  const paths=[],roads=[],lots=[],places=[];
  for(const [id,t,g] of ways){
    if(!g.some(inside)&&![1379413936,729371159,729371158,17228636].includes(id))continue;
    if(t.amenity==='parking')lots.push(g);
    if(t.building&&t.name)places.push({id,name:t.name,g});
    if(t.highway==='service'){
      const aisle=t.service==='parking_aisle',w=id===729371158?9.24:aisle?5.55:6.24;
      roads.push([id,{...t,campusWidth:w},g]);
    }
    if(['footway','path','pedestrian'].includes(t.highway)&&!g.every(([x,z])=>
      x>-3903&&x< -3850&&z>1870&&z<1970))paths.push({id,g,cross:t.footway==='crossing'});
  }
  plan.university={plots,roads,paths,lots,places};
  return roads;
}

// Wayfinding pylons at the visitor approaches. The three arrows follow the drive toward the quad,
// recreation centre and residence halls. Their placement allows a car to round the access lane corners.
const posts=[
  [-3953.4,1854,0,'MAXCY HALL','PETERSON LIBRARY'],
  [-3941.6,1884,0,'BARTELS HALL','BUCKMAN HALL'],
  [-3954.6,1922,.04,'BECKERMAN CENTER','WESTSIDE HALL'],
  [-4106.4,1900,.39,'BERGAMI HALL','WINCHESTER HALL'],
  [-3973,1785,2.81,'NORTH CAMPUS','DELLACAMERA STADIUM'],
];
export function universitySigns(plan){
  const {land}=plan.colliders;
  const markers=[];
  for(const [a,b,yaw,title,subtitle] of posts){
    for(const d of [0,-1,1,-2,2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8,9,-9,10,-10,11,-11,12,-12]){
      const x=a+Math.cos(yaw)*d,z=b-Math.sin(yaw)*d;
      if(!openGround(plan,x,z,1.19)||plan.corridors.inRoad(x,z))continue;
      const y=land.heightAt(x,z);
      addBlock(plan.colliders,{x,z,y0:y-.43,y1:y+2.04,yaw,hx:1.05,hz:.11});
      markers.push({x,z,y,yaw,title,subtitle});
      break;
    }
  }
  plan.university.markers=markers;
}
