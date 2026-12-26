// Public exhibition-hall interpretation of Beinecke's documented marble envelope and central book tower.
// This is original gameplay architecture, not an access or surveyed interior plan.
import { addBlock, addPrism } from '../../physics/colliders.js';
import { inPolygon } from '../../physics/prisms.js';
export const BEINECKE_ID=1191473;
export function addPublicHall(plan,record){
  const [id,base,roof,,polygons]=record,ring=polygons[0][0],group=100000+plan.structures.length;
  const points=ring.slice(0,-1),cx=points.reduce((n,p)=>n+p[0],0)/points.length;
  const cz=points.reduce((n,p)=>n+p[1],0)/points.length;
  const edges=ring.slice(1).map((b,i)=>{
    const a=ring[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    return {a,b,dx,dz,length};
  });
  const gate=edges.reduce((best,e)=>e.length>best.length?e:best,edges[0]);
  const floor=plan.colliders.land.heightAt(cx,cz),clearance=6.5,shapes=[],walls=[],furniture=[];
  const add=spec=>{shapes.push(addBlock(plan.colliders,{...spec,group}));return spec;};
  function wall(e,start,end,y0,y1){
    if(end-start<.1)return;
    const t=(start+end)/2/e.length;
    const spec={x:e.a[0]+e.dx*t,z:e.a[1]+e.dz*t,hx:.36,hz:(end-start)/2,
      yaw:Math.atan2(e.dx,e.dz),y0,y1};
    walls.push(add(spec));
  }
  for(const e of edges){
    if(e.length<.1)continue;
    if(e===gate){
      const mid=e.length/2,half=Math.min(4,e.length*.22);
      wall(e,0,mid-half,base,roof);wall(e,mid+half,e.length,base,roof);
      wall(e,mid-half,mid+half,floor+clearance,roof);
    }else wall(e,0,e.length,base,roof);
  }
  // Roof remains solid, but the body below is navigable; no hidden full footprint collider.
  for(const poly of polygons)shapes.push(addPrism(plan.colliders,poly,roof-.45,roof,group));
  const axis=Math.atan2(gate.dx,gate.dz);
  const book={x:cx,z:cz,hx:3.2,hz:5.2,y0:floor,y1:roof-2,yaw:axis};
  if(inPolygon(polygons[0],cx,cz))furniture.push({...add(book),kind:'books'});
  for(const sign of [-1,1]){
    const x=cx+Math.cos(axis)*sign*8,z=cz-Math.sin(axis)*sign*8;
    if(inPolygon(polygons[0],x,z))furniture.push({...add({x,z,hx:.8,hz:2.4,y0:floor,y1:floor+1.05,yaw:axis}),
      kind:'case'});
  }
  const entry={x:(gate.a[0]+gate.b[0])/2,z:(gate.a[1]+gate.b[1])/2};
  plan.structures.push({id,group,base,roof,polygons,shapes,hall:{walls,furniture,entry,floor,clearance}});
}
