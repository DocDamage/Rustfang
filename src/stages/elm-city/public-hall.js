// Beinecke. SOM public plaza plan and sections, registered to the CT outer perimeter.
// See docs/ELM-LANDMARKS.md for drawing coordinates and the limits of this interpretation.
import { addBlock, addPrism } from '../../physics/colliders.js';
export const BEINECKE_ID=1191473;
export function addPublicHall(plan,record){
  const [id,base,roof,,polygons]=record,ring=polygons[0][0],group=100000+plan.structures.length;
  const [a,b,c]=ring,dx=a[0]-b[0],dz=a[1]-b[1];
  const cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2,hx=Math.hypot(dx,dz)/2,hz=Math.hypot(c[0]-b[0],c[1]-b[1])/2;
  const yaw=Math.atan2(-dz,dx),co=Math.cos(yaw),sn=Math.sin(yaw);
  const place=(u,v)=>({x:cx+co*u+sn*v,z:cz-sn*u+co*v});
  const shapes=[],walls=[],furniture=[];
  // One level stone surface over the slightly varying CT elevation grid.
  const floor=base+.1,clearance=2.6,soffit=floor+clearance,deck=floor+3.23;
  const add=(kind,u,v,w,d,y0,y1,list=furniture)=>{
    const spec={...place(u,v),hx:w,hz:d,yaw,y0,y1,kind};
    shapes.push(addBlock(plan.colliders,{...spec,group}));
    list.push(spec);
  };
  const xSpan=(kind,l,r,v,d,lo,hi,list)=>add(kind,(l+r)/2,v,(r-l)/2,d,lo,hi,list);
  const zSpan=(kind,b,t,u,w,lo,hi,list)=>add(kind,u,(b+t)/2,w,(t-b)/2,lo,hi,list);
  // Coordinates digitized from the 1600 x 1200 plaza plan. Door faces the Woolsey Hall plaza.
  const gx=14.52,gz=10.55,portal=1.38;
  add('paving',0,0,hx,hz,base-.12,floor);
  add('glass',0,-gz,gx,.09,floor,soffit,walls);
  for(const sign of [-1,1]){
    add('glass',gx*sign,0,.09,gz,floor,soffit,walls);
    add('glass',sign*(gx+portal)/2,gz,(gx-portal)/2,.09,floor,soffit,walls);
    for(const end of [-1,1])add('pier',sign*(hx-1.34),end*(hz-1.34),.93,.93,floor,soffit);
    add('marble',0,sign*(hz-.31),hx,.31,deck,roof,walls);
    add('marble',sign*(hx-.31),0,.31,hz,deck,roof,walls);
  }
  // Upper floor, from the 1000 x 1300 section sheet. The gallery is a ring around the open stacks.
  const edge=hx*92/173,back=-hz*81/116,front=hz*81/116,sv=hz*59/116,sw=hz*11/116;
  const start=hx*35/173,count=20;
  xSpan('balcony',-hx,-edge,0,hz,soffit,deck);
  xSpan('balcony',edge,hx,0,hz,soffit,deck);
  zSpan('balcony',-hz,back,0,edge,soffit,deck);
  zSpan('balcony',front,hz,0,edge,soffit,deck);
  for(const v of [front,back])add('rail',0,v,edge,.045,deck,deck+1.02);
  for(const sign of [-1,1]){
    zSpan('rail',back,sv-sw,sign*edge,.045,deck,deck+1.02);
    zSpan('rail',sv+sw,front,sign*edge,.045,deck,deck+1.02);
    const run=(edge-start)/count,rise=(deck-floor)/count;
    for(let i=0;i<count;i++){
      const y=floor+(i+1)*rise;
      add('stair',sign*(start+(i+.5)*run),sv,run/2,sw,Math.max(floor,y-.39),y);
    }
  }
  // Six long perimeter exhibition cases in the mezzanine plan, centred on each of three wall bays.
  for(const sign of [-1,1])for(const col of [-1,0,1]){
    add('case',col*hx*133/173,sign*hz*99/116,hx*(col?22.5:18)/173,.31,deck,deck+1.02);
  }
  // The tower is offset away from the stairs, as in the longitudinal and transverse sections.
  add('books',0,-hz*23/116,hx*81/173,hz*48/116,floor,floor+(roof-floor)*.86);
  for(const rings of polygons)shapes.push(addPrism(plan.colliders,rings,roof-.46,roof,group));
  const entry=place(0,gz);
  plan.structures.push({id,group,base,roof,polygons,shapes,hall:{
    walls,furniture,entry,floor,clearance,deck,soffit,hx,hz,frame:{x:cx,z:cz,yaw},
    stairs:{sv,sw,start,edge,count},portal,gz}});
}
