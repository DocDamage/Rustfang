// United Church HABS CT-3-1, January 1934, sheets 1–4: public sanctuary reconstruction.
// Drawing coordinates are registered to the modern CT footprint. Current interior is not certified.
import { addBlock, addPrism } from '../../physics/colliders.js';
import { makeRoof } from '../../physics/roof-profile.js';
export const UNITED_ID=1191362;
const angle=.5276,c=Math.cos(angle),s=Math.sin(angle),u0=-830.376943,v0=460.661845;
const world=(u,v)=>[(u+u0)*c-(v+v0)*s,(u+u0)*s+(v+v0)*c];
const local=([x,z])=>[x*c+z*s-u0,-x*s+z*c-v0];
export function addUnitedChurch(plan,record){
  const [id,base,roof,,polygons]=record,ring=polygons[0][0],group=100000+plan.structures.length;
  const floor=base+.85,eave=base+(41*12+5)*.0254,ridge=roof;
  const shapes=[],walls=[],furnishings=[],edges=[];
  const add=(spec,kind,collide=true)=>{
    if(collide){
      const shape=addBlock(plan.colliders,{...spec,group});
      if(kind==='stone-step')shape.stairTread=true;
      shapes.push(shape);
    }
    const obj={...spec,kind};
    furnishings.push(obj);return obj;
  };
  const box=(u,v,hx,hz,y0,y1,kind,collide=true)=>{
    const [x,z]=world(u,v);
    return add({x,z,hx,hz,y0,y1,yaw:-angle},kind,collide);
  };
  const wall=(a,b,y0,y1,exterior=true)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.06)return;
    const spec={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,hx:.29,hz:length/2,
      yaw:Math.atan2(dx,dz),y0,y1};
    shapes.push(addBlock(plan.colliders,{...spec,group}));walls.push({...spec,exterior});
    if(exterior)edges.push({a,b,y0,y1});
  };
  // Historic centered public entry. Closed side rooms remain outside the playable sanctuary.
  let entry=null;
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],A=local(a),B=local(b);
    if(Math.min(A[0],B[0])>32.8&&Math.min(A[1],B[1])<12.6&&Math.max(A[1],B[1])>10.2){
      const at=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];
      const t0=(10.2-A[1])/(B[1]-A[1]),t1=(12.6-A[1])/(B[1]-A[1]);
      const start=at(Math.max(0,Math.min(t0,t1))),end=at(Math.min(1,Math.max(t0,t1)));
      wall(a,start,base,eave);wall(end,b,base,eave);wall(start,end,floor+3.4,eave);
      const t=(11.4-A[1])/(B[1]-A[1]);
      if(t>=0&&t<=1)entry=at(t);
    }else wall(a,b,base,eave);
  }
  const profile=makeRoof([ring],eave,ridge,angle);
  const roofShape=addPrism(plan.colliders,[ring],eave-.35,ridge,group);
  roofShape.roofProfile=profile;shapes.push(roofShape);
  shapes.push(addPrism(plan.colliders,[ring],base-.05,floor,group));
  // Nave layout: measured sheet 3 shows central pew block, side banks and a raised west pulpit.
  // Paired aisles are maintained between the three pew blocks.
  for(let i=0;i<20;i++){
    const u=6.3+i*.94;
    for(const [v,half] of [[11.4,3.0],[3.15,1.75],[19.6,1.75]]){
      box(u,v,.34,half,floor,floor+.46,'pew-seat');
      box(u+.31,v,.065,half,floor+.46,floor+.91,'pew-back');
      for(const sign of [-1,1])box(u,v+sign*(half-.07),.37,.07,floor,floor+.96,'pew-end');
    }
  }
  // Backing behind the pulpit shares the curved edge used by the renderer.
  const apse=Array.from({length:21},(_,i)=>{
    const t=i*Math.PI/20;
    return [2.31-.36*Math.sin(t),11.4+3.54*Math.cos(t)];
  });
  apse.push([1.8,apse.at(-1)[1]],[1.8,apse[0][1]],apse[0]);
  shapes.push(addPrism(plan.colliders,[apse.map(([u,v])=>world(u,v))],floor,eave-3.8,group));
  // Pulpit platform and flanking stairs visible in the measured cross-section.
  box(3.4,11.4,1.22,3.1,floor,floor+.72,'platform');
  box(2.8,11.4,.67,.94,floor+.72,floor+1.9,'pulpit');
  for(let i=0;i<4;i++)for(const sign of [-1,1])
    box(5.67-i*.3,11.4+sign*2.35,.15,.7,floor,floor+.18*(i+1),'pulpit-step');
  // The granite landing meets the slanted CT opening, then descends toward Temple Street.
  box(34.22,11.4,.69,7.42,base-.2,floor,'stone-step');
  for(let i=1;i<=4;i++)box(34.73+i*.36,11.4,.18,6.62+i*.08,base-.2,floor-i*.186,'stone-step');
  // Four front pilasters/columns visible in HABS elevation sheet 1.
  for(const v of [4.45,8.35,14.45,18.25])box(34.27,v,.44,.44,floor,eave-1.26,'portico-column');
  // Side galleries over the pew banks, following sheet 4's stepped seating section.
  for(const sign of [-1,1]){
    const v=11.4+sign*8.2;
    box(15.5,v,10.4,2.5,floor+3.85,floor+4.12,'gallery');
    for(let i=0;i<3;i++)box(14.8,v+sign*(i-1)*.8,9.3,.4,
      floor+4.12,floor+4.35+i*.3,'gallery-tier');
    box(15.5,v-sign*2.42,10.4,.12,floor+4.12,floor+5.12,'rail');
    for(let i=0;i<5;i++)box(5.8+i*4.6,v-sign*2.05,.14,.14,floor,floor+3.85,'column');
    // The split first-floor and balcony drawing shows turning stairs in the vestibule corners.
    // Fit two ascending flights to the modern footprint, preserving the existing 4.12 m deck.
    const rise=4.12/20,turn=11.4+sign*8.8;
    for(let i=0;i<11;i++)box(28.7,11.4+sign*(5+.27*(i+.5)),.9,.135,
      floor,floor+(i+1)*rise,'gallery-step');
    box(28.7,turn,.9,.83,floor,floor+12*rise,'gallery-step');
    for(let i=0;i<8;i++)box(27.8-1.9*(i+.5)/8,turn,1.9/16,.83,
      floor,floor+(i+13)*rise,'gallery-step');
    for(const u of [2.45,4.4])box(u,11.4+sign*3.6,.24,.24,floor,eave-3.8,'apse-column');
  }
  plan.structures.push({id,group,base,roof:ridge,polygons,shapes,
    church:{walls,edges,furnishings,floor,entry,profile,apse,eave,
      tower:world(30.55,11.4),frame:{u0,v0,angle}}});
}
