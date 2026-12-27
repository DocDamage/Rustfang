import {addBlock,addPrism} from '../../physics/colliders.js';
import {inPolygon,nearestEdge} from '../../physics/prisms.js';
import {nearestOpen} from '../world/plan.js';
import {moveTo} from './access.js';

function layout(o){
  const s=o.shapes[0],sites=[];
  const pitch=Math.max(3.85,Math.max(s.hx,s.hz)*.18);
  for(let i=0;i<=Math.ceil(s.hx*2/pitch);i++)for(let j=0;j<=Math.ceil(s.hz*2/pitch);j++){
    const x=s.cx+(i-Math.floor(s.hx/pitch))*pitch,z=s.cz+(j-Math.floor(s.hz/pitch))*pitch;
    if(!inPolygon(o.rings,x,z))continue;
    const clearance=nearestEdge(o.rings,x,z)?.distance??0;
    if(clearance>=1.48)sites.push({x,z,clearance});
  }
  sites.sort((a,b)=>b.clearance-a.clearance);
  if(!sites.length||sites[0].clearance<2.1)return;
  const lift=sites.shift();
  if(!sites.length){
    for(const [u,v] of [[2.3,0],[-2.3,0],[0,2.3],[0,-2.3]]){
      const x=lift.x+u,z=lift.z+v;
      if(inPolygon(o.rings,x,z)&&nearestEdge(o.rings,x,z).distance>1.2)sites.push({x,z});
    }
  }
  // Preserve an aisle unless this is a single narrow row. In that case
  // the lift still provides a clear landing between the furnishings.
  const aisle=sites.length>5&&sites.some(site=>Math.abs(site.x-lift.x)>=1);
  if(sites.length)return {lift,sites,aisle};
}

// Keep one inexpensive prism until first entry. Its index is XZ-only,
// so lifting its underside to the roof doesn't invalidate spatial bins.
export function furnish(plan,o,append){
  if(o.storeys)return true;
  if(o.ruin?.down||!o.rings)return false;
  const set=plan.colliders,base=o.room?.y??o.high+.08;
  const height=o.roof-base;
  if(height<2.85)return false;
  const fit=layout(o);
  if(!fit)return false;
  const {lift,sites,aisle}=fit,count=Math.max(1,Math.floor(height/3.15)),pitch=height/count;
  o.storeys={lift,levels:[],pitch};
  o.shapes[0].minY=o.roof-.18;
  let serial=0;
  function part(type,shape,level,extra={}){
    const child={id:o.id+':floor:'+serial++,kind:type==='item'?'fixture':'coast',host:o,cell:o.cell,
      fitting:true,interior:type,shapes:[shape],level,...extra};
    append(child);return child;
  }
  for(let n=0;n<count;n++){
    const y=base+pitch*n,top=y+pitch-.18;
    const level={n,y,top,walls:[],items:[]};
    o.storeys.levels.push(level);
    level.slab=part('slab',addPrism(set,o.rings,y-.18,y,o.group),level);
    for(const ring of o.rings)for(let j=1;j<ring.length;j++){
      const [x,z]=ring[j-1],[X,Z]=ring[j],length=Math.hypot(X-x,Z-z);
      if(length<.02)continue;
      const wall=addBlock(set,{x:(x+X)/2,z:(z+Z)/2,hx:.13,hz:length/2+.04,
        yaw:Math.atan2(X-x,Z-z),group:o.group,y0:y-.18,y1:top});
      level.walls.push(part('wall',wall,level));
    }
    for(const [j,{x,z}] of sites.entries()){
      if(aisle&&Math.abs(x-lift.x)<1)continue;
      const palette=o.style===3?['crate','rack']:o.style===2||!o.style?
        ['bed','sofa','desk','table','rack','plant']:['desk','desk','rack','plant','sofa','table'];
      const model=palette[(j+n)%palette.length];
      const h={plant:1.65,rack:2.18,desk:1.35,table:.83,sofa:1,bed:.75,crate:1.62}[model];
      const w=model==='plant'?.42:1.02;
      const shape=addBlock(set,{x,z,hx:w,hz:model==='bed'?.95:model==='plant'?.42:.66,y0:y,y1:y+h,group:o.group});
      level.items.push(part('item',shape,level,{model}));
    }
  }
  o.cell.revision++;
  return true;
}

export function cycleFloor(plan,f,down,activate){
  const {x,y,z}=f.body,list=[];
  for(const c of plan.tokyo.cells.values())for(const o of c.objects){
    if(!o.rings||o.ruin?.down||y<o.base-1.5||y>o.roof+2)continue;
    const s=o.shapes[0];
    if(Math.abs(s.cx-x)>s.hx+4||Math.abs(s.cz-z)>s.hz+4)continue;
    const inside=inPolygon(o.rings,x,z),edge=nearestEdge(o.rings,x,z);
    if(!edge||!inside&&edge.distance>4)continue;
    list.push({o,d:inside?-1:edge.distance,inside,edge});
  }
  for(const {o,inside,edge} of list.sort((a,b)=>a.d-b.d)){
    if(!activate(o))continue;
    const {levels,lift}=o.storeys;
    const current=inside?levels.findIndex(a=>y>=a.y-.2&&y<a.top+.1):-1;
    let n=current<0?(down?levels.length-1:0):current+(down?-1:1);
    while(levels[n]?.slab.ruin?.down)n+=down?-1:1;
    if(levels[n]){
      moveTo(f,{...lift,y:levels[n].y});return;
    }
    const open=nearestOpen(plan,edge.x+edge.nx*3.5,edge.z+edge.nz*3.5,1.65,32);
    if(open)moveTo(f,{x:open[0],z:open[1],y:plan.colliders.land.heightAt(...open)});
    return;
  }
}
