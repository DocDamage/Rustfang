// Gameplay mezzanines in the documented public multilevel atrium and the UNH athletic hall.
// These are Rustfang circulation designs, not clinical, residential or restricted floor plans.
import { addBlock,covers,moveCabin } from '../../physics/colliders.js';

function upper(plan,room,opts){
  const {colliders:set}=plan,{point,y,yaw}=room;
  const before=set.list.length;
  const item={kind:'upper',id:opts.id,x:room.x,z:room.z,y,room,boxes:[],lifts:[]};
  const box=(u,v,w,d,b,h,color,hit=true)=>{
    const [x,,z]=point(u,0,v),spec={x,z,hx:w/2,hz:d/2,y0:y+b,y1:y+h,yaw,color};
    item.boxes.push(spec);
    return hit?addBlock(set,spec):null;
  };
  const wall=(u,v,w,d,b,h)=>box(u,v,w,d,b,h,0xd6d4c8);
  const rail=(u,v,w,d,b)=>box(u,v,w,d,b,b+1.05,0x496e7c);
  const [u0,u1,v0,v1]=opts.deck,[lu,lv]=opts.lift,lw=4.15,ld=4.1;
  const [x,,z]=point(lu,0,lv);
  const floor=addBlock(set,{x,z,hx:lw/2,hz:ld/2,y0:y-.27,y1:y,yaw});
  const lift={x,z,y,yaw,hx:lw/2,hz:ld/2,base:y,stops:opts.floors.map(h=>y+h),at:0,dir:1,dwell:4,floor,gates:[],
    moving:[],height:y};
  lift.stops.unshift(y);
  const moving=(u,v,w,d,b,h,col)=>{
    const [x,,z]=point(lu+u,0,lv+v);
    const shape=addBlock(set,{x,z,hx:w/2,hz:d/2,y0:y+b,y1:y+h,yaw});
    lift.moving.push({shape,b,h,color:col});
  };
  moving(-lw/2,0,.13,ld,0,1.18,0x667a84);
  moving(lw/2,0,.13,ld,0,1.18,0x667a84);
  moving(0,-(opts.front??-1)*ld/2,lw,.13,0,1.18,0x667a84);
  const front=opts.front??-1,gateV=lv+front*(ld/2-.05);
  for(const [i,h] of [0,...opts.floors].entries()){
    const [x,,z]=point(lu,0,gateV);
    const g=addBlock(set,{x,z,hx:lw/2,hz:.065,y0:y+h,y1:y+h+1.45,yaw});
    lift.gates.push({shape:g,b:y+h,h:y+h+1.45,open:i===0});
    if(i===0){g.minY=y-3;g.maxY=y-2;}
  }
  for(const h of opts.floors){
    wall((u0+u1)/2,(v0+v1)/2,u1-u0,v1-v0,h-.24,h);
    // Cut a clear opening at the lift-facing edge; retain railings around every other exposed edge.
    rail(u0,(v0+v1)/2,.12,v1-v0,h);
    rail(u1,(v0+v1)/2,.12,v1-v0,h);
    const entry=front<0?v1:v0,other=front<0?v0:v1;
    rail((u0+u1)/2,other,u1-u0,.12,h);
    if(lu-lw/2>u0)rail((u0+lu-lw/2)/2,entry,lu-lw/2-u0,.12,h);
    if(lu+lw/2<u1)rail((lu+lw/2+u1)/2,entry,u1-lu-lw/2,.12,h);
    // A compact seating alcove and continuous contrasting floor strip.
    box(u0+.6,v0+1.6,.8,2.2,h,h+.65,0x455b70);
    box(u0+.12,v0+1.6,.1,2.2,h+.65,h+1.15,0x455b70);
    box((u0+u1)/2,(v0+v1)/2,.15,v1-v0-.4,h,h+.012,0x347b8c,false);
  }
  // Static guide rails occupy only the corners of the shaft; no invisible solid tower.
  for(const u of [-1,1])for(const v of [-1,1]){
    box(lu+u*(lw*.5+.15),lv+v*(ld*.5-.1),.17,.17,0,opts.floors.at(-1)+1.3,0x879699);
  }
  for(const part of [floor,...lift.moving.map(a=>a.shape),...lift.gates.map(a=>a.shape)])part.mobile=true;
  item.collision=set.list.slice(before);
  item.lifts.push(lift);
  plan.upperPublic.push(item);
}
export function mapUpperPublic(plan){
  plan.upperPublic=[];
  const yale=plan.hospitalRooms?.find(r=>r.id==='yale-crossing');
  if(yale)upper(plan,yale,{id:'public-atrium-balconies',deck:[-13.1,-7.8,3.3,22.9],lift:[-10.5,24.95],floors:[4.96,
    9.2]});
  const unh=plan.unhRooms?.find(r=>r.id==='hazell');
  if(unh)upper(plan,unh,{id:'public-spectator-gallery',deck:[11.9,17,14.25,22.3],lift:[14.45,12.2],front:1,
    floors:[5.2]});
}

// 60 Hz, collision-bearing car with automatic service, a gated landing at every stop and passenger carry.
function raise(set,s,b,h){
  const mid=(h+b)/2;
  if(s.fragments)moveCabin(set,s,s.cx,mid,s.cz,Math.atan2(s.sin,s.cos));
  s.minY=b;s.maxY=h;
}
function supported(floor,b){
  if(floor.gone)return false;
  if(!floor.fragments)return covers(floor,b.x,b.z,-Math.min(.2,b.radius*.12));
  for(const s of floor.fragments)if(s.maxY>=floor.maxY-.02&&covers(s,b.x,b.z,0))return true;
  return false;
}
export function tickPublicLifts(world,dt){
  const set=world.place.colliders;
  for(const site of world.place.upperPublic??[])if(!site.ruin?.down)for(const l of site.lifts){
    let next=l.height;
    if(l.dwell>0){
      l.dwell=Math.max(0,l.dwell-dt);
      if(!l.dwell){if(l.at===l.stops.length-1)l.dir=-1;else if(l.at===0)l.dir=1;l.at+=l.dir;}
    }else{
      const target=l.stops[l.at],delta=target-l.height;
      next=l.height+Math.sign(delta)*Math.min(Math.abs(delta),1.45*dt);
      if(Math.abs(next-target)<1e-6)l.dwell=4;
    }
    const delta=next-l.height;
    if(delta){
      for(const f of world.fighters){
        const b=f.body;
        if(Math.abs(b.y-l.height)<.24&&supported(l.floor,b)){
          b.y+=delta;b.vy=0;
        }
      }
      l.height=next;raise(set,l.floor,next-.27,next);
      for(const part of l.moving)raise(set,part.shape,next+part.b,next+part.h);
    }
    for(const [i,g] of l.gates.entries()){
      g.open=l.dwell>0&&i===l.at;
      raise(set,g.shape,g.open?l.base-3:g.b,g.open?l.base-3+(g.h-g.b):g.h);
    }
  }
}
