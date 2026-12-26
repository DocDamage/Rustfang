// Split merged state footprints where the original building survey supplies both ends of a passage.
import { addPrism } from '../../physics/colliders.js';
export const TAFT=1215391,PHELPS=1191371;
const span=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const gateRise=t=>Math.sqrt(Math.max(0,1-t*t))*2.24;
export function collegeStreet(plan,record){
  const [id,base,roof,,polygons]=record,group=100000+plan.structures.length;
  const shapes=[],structure={id,base,roof,polygons,shapes,group};
  const solid=(rings,a,b)=>shapes.push(addPrism(plan.colliders,rings,a,b,group));
  if(id===TAFT){
    const hotel=plan.geo.osm.features.find(f=>f.id===142280418);
    if(!hotel?.geometry)return false;
    // College Street wing, separated above the shared street podium.
    const podium=base+12.6;
    structure.taft={podium,wing:[hotel.geometry]};
    for(const rings of polygons)solid(rings,base,podium);
    solid(structure.taft.wing,podium,roof);
  }else if(id===PHELPS){
    const ring=polygons[0][0].slice(0,-1);
    const first=ring.findIndex(p=>length(p,[-1104.922,21.653])<.015);
    const last=ring.findIndex(p=>length(p,[-1129.736,21.523])<.015);
    if(first<0||last<=first)return false;
    const A=ring[first],B=ring[first+1],C=ring[last],D=ring[last+1];
    const radius=2.59,front=t=>span(A,B,.5+t*radius/length(A,B)),back=t=>span(D,C,.5+t*radius/length(C,D));
    const path=(a,b)=>[front(a),front(b),back(b),back(a),front(a)];
    const top=40,ground=plan.colliders.land.heightAt(...front(0)),spring=ground+3.43;
    const right=[front(1),...ring.slice(first+1,last+1),back(1),front(1)];
    const left=[back(-1),...ring.slice(last+1),...ring.slice(0,first+1),front(-1),back(-1)];
    solid([right],base,roof);solid([left],base,roof);
    const count=16;
    for(let j=0;j<count;j++){
      const a=2*j/count-1,b=2*(j+1)/count-1;
      solid([path(a,b)],spring+gateRise((a+b)*.5),roof);
    }
    solid([[A,B,C,D,A]],roof,top);
    structure.gate={A,B,C,D,front,back,top,radius,spring,ground,count};
  }else return false;
  plan.structures.push(structure);return true;
}
