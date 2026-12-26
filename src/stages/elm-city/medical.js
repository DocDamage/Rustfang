// Exterior clinics and garages around the main campuses. Keep the original CT roof volumes.
import { addPrism } from '../../physics/colliders.js';
const names={
  1215533:'Yale Physicians Building and Howard Avenue Garage',1215199:'Yale Health Center',
  1185901:'Grimes Center',1215438:'Connecticut Mental Health Center',1215542:'Temple Street Garage',
};

// The Temple Street Garage spans George twice. Use the re-entrant corners for the short link.
// Intersect the long west deck with two parallel cuts along the other carriageway opening.
function george(plan,s){
  const r=s.polygons[0][0];
  const cut=(i,side)=>{
    const a=r[i],b=r[i+1],d=p=>.862*(p[1]-486.629)-.506*(p[0]+1137.062);
    const t=(side-d(a))/(d(b)-d(a));
    return a.map((x,j)=>x+(b[j]-x)*t);
  };
  const north=[...r.slice(63,73),cut(72,-10.42),cut(74,-10.42),...r.slice(75,-1),...r.slice(0,20),r[63]];
  const south=[...r.slice(20,61),r[20]];
  const pier=[cut(72,11.05),r[73],r[74],cut(74,11.05),cut(72,11.05)];
  const soffit=s.base+6.18;
  s.shapes[0].minY=soffit;
  s.george={soffit,wings:[north,south,pier]};
  for(const g of s.george.wings)s.shapes.push(addPrism(plan.colliders,[g],s.base,soffit,s.group));
}
// End of the mapped driveway to the garage. Recess the gate under the first deck.
function howard(plan,s){
  const r=s.polygons[0][0],a=r[20],b=r[21],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const at=(u,d)=>[a[0]+(dx*u-dz*d)/l,a[1]+(dz*u+dx*d)/l];
  const cut=[at(.72,0),at(.72,2.38),at(6.88,2.38),at(6.88,0)];
  s.shapes[0].rings=[[...r.slice(0,21),...cut,...r.slice(21)]];
  const cap=[cut[0],cut[3],cut[2],cut[1],cut[0]];
  s.shapes.push(addPrism(plan.colliders,[cap],s.base+3.46,s.roof,s.group));
}
export function mapMedical(plan){
  plan.clinics=[];
  for(const s of plan.structures)if(names[s.id]){
    s.arch.name=names[s.id];
    s.clinic=true;
    for(const p of s.shapes){
      delete p.roofProfile;
      p.maxY=s.roof;
    }
    if(s.id===1215533)howard(plan,s);
    if(s.id===1215542)george(plan,s);
    plan.clinics.push(s);
  }
}
