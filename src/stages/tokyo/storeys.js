import {floorCount} from './architecture.js';
import {layout,fitting} from './plans.js';
import {addBlock,addPrism,covers} from '../../physics/colliders.js';
import {inPolygon,nearestEdge} from '../../physics/prisms.js';
import {nearestOpen} from '../world/plan.js';
import {moveTo} from './access.js';

// Keep one inexpensive prism until first entry. Its index is XZ-only,
// so lifting its underside to the roof doesn't invalidate spatial bins.
export function furnish(plan,o,append){
  if(o.storeys)return true;
  if(o.post||o.ruin?.down||!o.rings)return false;
  const set=plan.colliders,base=o.observation?o.base:o.room?.y??o.high+.055;
  const height=o.roof-base;
  if(height<.86)return false;
  const fit=layout(o);
  if(!fit){o.post=true;return false;}
  const {lift,sites,partitions,yaw}=fit,above=fit.core?1:o.floors?.length??floorCount(o,height);
  const basement=o.okadaya?1:Math.max(0,...(o.survey?.tenants??[]).map(t=>-t[2])),
    count=above+basement,pitch=height/above;
  o.storeys={lift,levels:[],pitch,count,yaw,basement,compact:!!fit.compact,core:!!fit.core};
  o.shell=o.shapes[0];
  o.shapes[0].minY=o.roof-.18;
  let serial=0;
  function part(type,shape,level,extra={}){
    const child={id:o.id+':floor:'+serial++,kind:type==='item'?'fixture':'coast',host:o,cell:o.cell,
      material:type==='slab'?'concrete':type==='item'?'wood':o.material,fitting:true,
        interior:type,shapes:[shape],level,...extra};
    append(child);return child;
  }
  for(let n=0;n<count;n++){
    const y=base+pitch*(n-basement),top=y+pitch-.18;
    const number=n+1-basement+(o.room?1:0);
    const label=o.floors?String(o.floors[n]):number>0?number+'F':'B'+(1-number);
    const level={n,y,top,label,walls:[],items:[]};
    o.storeys.levels.push(level);
    level.slab=part('slab',addPrism(set,o.rings,y-.18,y,o.group),level);
    if(basement&&n===0)set.land.basements.set(o,{shapes:level.slab.shapes,at:()=>y,ceiling:base});
    for(const ring of o.rings)for(let j=1;j<ring.length;j++){
      const [x,z]=ring[j-1],[X,Z]=ring[j],length=Math.hypot(X-x,Z-z);
      if(length<.02)continue;
      const wall=addBlock(set,{x:(x+X)/2,z:(z+Z)/2,hx:Math.min(.13,(fit.clearance??1)*.24),
        hz:length/2+Math.min(.04,length*.05),
        yaw:Math.atan2(X-x,Z-z),group:o.group,y0:y-.18,y1:top});
      level.walls.push(part('wall',wall,level,{length,edge:j}));
    }
    for(const {x,z,yaw} of partitions){
      const divider=addBlock(set,{x,z,yaw,hx:.065,hz:1.46,y0:y,y1:top,group:o.group});
      level.items.push(part('divider',divider,level,{material:o.use==='office'?'glass':'wood'}));
    }
    for(const [j,site] of sites.entries()){
      const {x,z,yaw,compact,recessed,half}=site,model=fitting(o,n,site,j);
      const h=site.reinforced?top-y:({plant:1.84,rack:2.18,bookcase:2.18,desk:1.56,table:1.08,sofa:1,bed:.85,crate:1.62,
        console:1.2,booth:1.21,meeting:1.12,bench:.9,student:1.26,medical:1.7})[model]??2;
      const shape=addBlock(set,{x,z,yaw,hx:half??(compact?.44:1.04),hz:half?half*.54:recessed?.14:compact?.27:.94,
        y0:recessed?top-.33:y,y1:recessed?top-.02:Math.min(top,y+h),group:o.group});
      const material=['reinforcement','locker','chiller','treadmill','scope','medical',
        'copier','kitchen','ticket','workbench'].includes(model)?'steel':'wood';
      level.items.push(part('item',shape,level,{model,material}));
    }
  }
  o.cell.revision++;
  return true;
}

function landing(storeys,level){
  const {lift}=storeys,slab=level.slab;
  return !slab.ruin?.down&&slab.shapes.some(s=>covers(s,lift.x,lift.z,0));
}

function towerStop(f,rooms,down){
  for(const room of rooms){
    if(!room.storeys||room.ruin?.down)continue;
    const {levels,lift}=room.storeys;
    const level=(down?[...levels].reverse():levels).find(l=>landing(room.storeys,l));
    if(level){moveTo(f,{...lift,y:level.y});return true;}
  }
  return false;
}

export function cycleFloor(plan,f,down,activate){
  const {x,y,z}=f.body,list=[];
  for(const c of plan.tokyo.cells.values())for(const o of c.objects){
    if(o.tower&&!o.ruin?.down&&y<o.base+9&&Math.hypot(x-o.x,z-o.z)<o.levels[0][1]+4){
      if(towerStop(f,down?[...o.rooms].reverse():o.rooms,down))return;
    }
    if(!o.rings||o.ruin?.down||y<(o.storeys?.levels[0]?.y??o.base)-1.5||y>o.roof+2)continue;
    const s=o.shell??o.shapes[0];
    if(Math.abs(s.cx-x)>s.hx+4||Math.abs(s.cz-z)>s.hz+4)continue;
    const inside=inPolygon(o.rings,x,z),edge=nearestEdge(o.rings,x,z);
    if(!edge||!inside&&edge.distance>4)continue;
    list.push({o,d:inside?-1:edge.distance,inside,edge});
  }
  for(const {o,inside,edge} of list.sort((a,b)=>a.d-b.d)){
    if(!activate(o)||o.storeys.compact)continue;
    const {levels,lift}=o.storeys;
    const current=inside?levels.findIndex(a=>y>=a.y-.2&&y<a.top+.1):-1;
    let n=current<0?(down?levels.length-1:o.storeys.basement):current+(down?-1:1);
    while(levels[n]){
      if(landing(o.storeys,levels[n]))break;
      n+=down?-1:1;
    }
    if(levels[n]){
      moveTo(f,{...lift,y:levels[n].y});return;
    }
    if(o.observation){
      const rooms=o.host.rooms,i=rooms.indexOf(o);
      if(towerStop(f,down?rooms.slice(0,i).reverse():rooms.slice(i+1),down))return;
    }
    const open=nearestOpen(plan,edge.x+edge.nx*3.5,edge.z+edge.nz*3.5,1.65,32);
    if(open)moveTo(f,{x:open[0],z:open[1],y:plan.colliders.land.heightAt(...open)});
    return;
  }
}
