import { loaded } from './supports.js';
import { substance } from './materials.js';
import { addBlock, addPrism, removeShape } from '../../physics/colliders.js';

export function createCollapse(plan,cells,debris){
  const set=plan.colliders;
  function lowerRoof({host,level}){
    if(level.y>=host.roof)return;
    host.roof=level.y;
    if(host.cut&&!host.ruin.down){
      for(const s of host.shapes){plan.ruinMap.delete(s);removeShape(set,s);}
      const slab=addPrism(set,host.rings,host.roof-.18,host.roof,host.group);
      host.shapes=[slab];host.ruin.shapes=[slab];host.shell=slab;plan.ruinMap.set(slab,host.ruin);
      host.cut=null;host.ruin.breakSpec=null;
    }
    const top=host.shapes[0];top.maxY=host.roof;top.minY=host.roof-.18;
  }
  function supports(object,damage){
    debris.invalidate();
    if(object.interior==='wall'&&!object.host.falling&&!object.host.ruin.down)object.brokenBeforeFall=true;
    if(!object.host?.falling&&!object.host?.ruin?.down&&!object.storeys&&object.interior!=='slab'){
      const s=object.cut?.s??object.profile??object.shapes[0];
      const mat=substance(object);
      const h=s.maxY-s.minY;
      if(object.rings&&!object.observation){
        // Unopened shells shed facade panels without first instantiating furniture.
        for(const ring of object.rings)for(let i=1;i<ring.length;i++){
          const [x,z]=ring[i-1],[X,Z]=ring[i],l=Math.hypot(X-x,Z-z);
          if(l<.08)continue;
          const n=Math.ceil(h/Math.max(4,h/6));
          for(let j=0;j<n;j++)debris.block((x+X)/2,s.minY+h*(j+.5)/n,(z+Z)/2,.1,h*.48/n,l*.48,
            mat,Math.atan2(X-x,Z-z),2.6);
        }
      }else{
        const n=Math.min(10,Math.max(2,Math.ceil(h/3)));
        for(let j=0;j<n;j++)debris.block(s.cx,s.minY+h*(j+.5)/n,s.cz,
          Math.min(s.hx*.93,6),Math.max(.025,h*.46/n),Math.min(s.hz*.93,6),mat,Math.atan2(s.sin,s.cos),2.4);
      }
    }
    if(object.storeys){
      for(const l of object.storeys.levels){
        const owner=l.slab.ruin;
        for(const s of owner.fragments??[])if(set.list[s.index]===s)removeShape(set,s);
        owner.fragments=[];owner.debris=[];
      }
      debris.collapse(object,object.storeys.levels[0].y,object.roof);
    }
    if(object.panel)damage(object.host.ruin,.34);
    if(object.tubeFace)damage(object.host.ruin,1);
    if(object.interior==='wall')loaded(object,damage);
    if(object.interior==='slab'){
      const {host,level}=object;
      if(host.ruin.down||host.falling)return;
      host.falling=true;
      for(const l of host.storeys.levels.slice(level.n+1)){
        const owner=l.slab.ruin;
        for(const s of owner.fragments??[])if(set.list[s.index]===s)removeShape(set,s);
        owner.fragments=[];owner.debris=[];
      }
      debris.collapse(host,level.y,host.roof);
      lowerRoof(object);
      for(const l of host.storeys.levels.slice(level.n)){
        for(const part of [...l.items,...l.walls])damage(part.ruin,1);
        if(!l.slab.ruin.down)damage(l.slab.ruin,1);
      }
      host.falling=false;
      if(level.n>0){
        // Only the newly exposed top can hold debris. Reuse the existing
        // streaming rubble records so a lower failure can release it again.
        const owner=object.ruin;
        for(const [i,item] of level.items.slice(0,16).entries()){
          const s=item.cut?.s??item.profile??item.shapes[0];
          const spec={x:s.cx,z:s.cz,y0:level.y,y1:level.y+.19+(i%5)*.11,
            hx:Math.min(.74,s.hx),hz:Math.min(.5,s.hz),yaw:i*1.58+.32,color:[0x8b796f,0x554940,0x788292][i%3]};
          (owner.fragments??=[]).push(addBlock(set,spec));
          owner.debris.push(spec);
        }
      }
      if(level.n===0)damage(host.ruin,1);
    }
    if(!object.pylon)return;
    for(const c of cells.values())for(const span of c.objects){
      if(span.suspended&&Math.abs(span.station-object.pylon)<75)damage(span.ruin,1);
    }
  }
  return {supports,lowerRoof};
}
