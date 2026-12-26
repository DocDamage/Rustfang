// Fair Haven Branch. The CT perimeter includes a covered entrance projecting into the parking lot.
// Keep that perimeter for the roof and the renderer. The lower wall stops at the actual door plane.
import { addPrism } from '../../physics/colliders.js';
import { addFootprint } from '../world/plan.js';

export function addFairLibrary(plan,record){
  const [id,base,roof,samples,polygons]=record;
  if(id!==1160186||!samples||base==null||roof==null)return false;
  const ring=polygons[0][0],[a,b]=ring.slice(2,4);
  const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz),r=width*.5;
  // u goes south along the canopy edge. d measures outward from that edge, matching the elevation.
  const at=(u,d)=>[a[0]+((r+u)*dx+d*dz)/width,a[1]+((r+u)*dz-d*dx)/width];
  const y=base+.14,ceiling=y+2.47;
  addFootprint(plan,record);
  const {shapes,group}=plan.structures.at(-1);
  shapes[0].minY=ceiling;
  const solid=(outline,hi=ceiling)=>shapes.push(addPrism(plan.colliders,[outline],base,hi,group));
  const box=(u,v,a,b,hi)=>solid([at(u,a),at(v,a),at(v,b),at(u,b),at(u,a)],hi);
  const lower=ring.slice();
  lower[2]=at(-r,-2.22);
  lower[3]=at(r,-2.22);
  solid(lower);
  box(-1.04,1.04,-2.22,-2.08);
  box(-r,r,-2.28,.1,y+.11);
  for(const side of [-1,1]){
    const pier=side*(r-.205),post=side*1.34;
    for(const d of [-.29,-2.05])box(pier-.215,pier+.215,d-.21,d+.21);
    box(post-.105,post+.105,.012,.22);
    box(side*r-.085+side*.155,side*r+.085+side*.155,-.275,-.105);
  }
  return true;
}
