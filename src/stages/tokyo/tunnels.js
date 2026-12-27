import {inPolygon} from '../../physics/prisms.js';
import {addBlock} from '../../physics/colliders.js';

// One grid per match. Overlapping expressways must choose the bore at the
// caller's height, without lowering the surface street or the water above.
export function tunnelGrid(plan){
  const grid=new Map(),set=plan.colliders;
  const hash=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32);
  set.land.basements=new Map();
  function find(x,z,y=Infinity){
    if(Number.isFinite(y))for(const [o,space] of set.land.basements){
      if(!o.ruin?.down&&y<space.ceiling-.4&&y>=space.at()-1&&inPolygon(o.rings,x,z))return space;
    }
    const list=grid.get(hash(x,z));
    if(!list)return;
    let best=Infinity,road;
    for(const o of list){
      const {sin,cos,hz,cx,cz}=o.shapes[0],u=x-cx,v=z-cz;
      const along=u*sin+v*cos,across=u*cos-v*sin;
      const d=across*across+Math.max(0,Math.abs(along)-hz)**2;
      if(d>(o.width/2+.24)**2)continue;
      const h=o.at(x,z);
      if(o.covered&&y>h+6.15)continue;
      const cost=d+(Number.isFinite(y)?(y-h)**2*.18:0);
      if(cost<best){best=cost;road=o;}
    }
    return road;
  }
  set.land.tubeAt=find;
  function append(c,key){
    const segments=[...(plan.tunnels?.[key]??[]),...(plan.metro?.cells[key]??[])];
    for(const [i,[x,z,X,Z,y0,y1,width,lanes,covered,line,ref,entry]] of segments.entries()){
      const len=Math.hypot(X-x,Z-z),cx=(x+X)/2,cz=(z+Z)/2,yaw=Math.atan2(X-x,Z-z);
      const dx=(X-x)/len,dz=(Z-z)/len,r=width/2,lo=Math.min(y0,y1),hi=Math.max(y0,y1);
      const shape=(side,hx,a,b)=>addBlock(set,{x:cx+side*dz,z:cz-side*dx,yaw,hx,hz:len/2+.06,y0:a,y1:b});
      const floor=shape(0,r,lo-.6,hi),rise=(y1-y0)/len;
      Object.assign(floor,{deckY:y0-.06*rise,rise,slopeX:rise*dx,slopeZ:rise*dz,merge:true});
      const shapes=[floor];
      for(const s of [-1,1])shapes.push(shape(s*(r+.14),.18,lo-.6,hi+6.2));
      if(covered)shapes.push(shape(0,r+.32,lo+5.95,hi+6.45));
      const o={id:'tube:'+key+':'+i,kind:'coast',bore:true,a:[x,z],b:[X,Z],width,lanes,covered,
        y0,y1,shapes,keys:[],at:(u,v)=>y0+rise*((u-x)*dx+(v-z)*dz)-(o.ruin?.down?1.3:0)};
      if(line){
        Object.assign(o,{line,ref,entry,color:plan.metro.colors[line],station:plan.metro.stops[ref]});
        if(entry)(c.entries??=[]).push(o);
        if(ref)for(const s of [-1,1]){
          const platform=shape(s*6.38,2.08,lo-.12,hi+.32);
          Object.assign(platform,{deckY:y0-.06*rise+.32,rise,slopeX:rise*dx,slopeZ:rise*dz,merge:true});
          shapes.push(platform);
        }
      }
      o.panels=shapes.splice(1,2).map((s,j)=>({id:o.id+':side:'+j,host:o,tubeFace:true,material:'concrete',
        fitting:true,shapes:[s],kind:'coast'}));
      c.objects.push(o,...o.panels);
      for(let i=Math.floor((floor.minX-1)/32);i<=Math.floor((floor.maxX+1)/32);i++)
        for(let j=Math.floor((floor.minZ-1)/32);j<=Math.floor((floor.maxZ+1)/32);j++){
          const k=i*10000+j;
          if(!grid.has(k))grid.set(k,new Set());
          grid.get(k).add(o);o.keys.push(k);
        }
    }
  }
  function remove(o){
    for(const k of o.keys){
      const list=grid.get(k);list.delete(o);
      if(!list.size)grid.delete(k);
    }
  }
  return {append,remove};
}
