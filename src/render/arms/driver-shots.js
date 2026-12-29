// Resolve a shot's drawing once, after its fighter's current pose. The simulation's packet is never rewritten.
import {Vector3} from 'three';
import {activeBore} from '../../drivers/muzzle-pose.js';

const states=new WeakMap();
const LIMIT=192;
const lightSpan=.092;

function valid(f,shot,world){
  return f.alive&&f.driver?.index===shot.slot&&!!f.variant===shot.variant&&f.placement===shot.placement&&
    world.time>=shot.at&&world.time-shot.at<.25;
}

function release(entry,discard=false){
  if(entry.tracer?.visualShot===entry){
    if(discard)entry.tracer.wide=0;
    entry.tracer.visualShot=null;
  }
  if(entry.flash?.visualShot===entry){
    if(discard){
      entry.flash.life=0;
      const carrier=entry.flash.carrier;
      if(carrier&&carrier.serial===entry.flash.carrierSerial)carrier.life=0;
    }
    entry.flash.visualShot=null;
  }
  for(const {bit} of entry.particles)if(bit.visualShot===entry){
    if(discard)bit.life=0;
    bit.visualShot=null;
  }
}

function drawEntry(entry,dt){
  const {shot,tracer,particles,flash}=entry;
  const origin=entry.origin??(flash?.plume?entry.record.fallback:null);
  if(!origin)return;
  const {x,y,z,driverGun:visual}=shot;
  const dx=x-origin.x,dy=y-origin.y,dz=z-origin.z;
  const forward=dx*visual.dx+dy*visual.dy+dz*visual.dz>.025;
  const span=Math.hypot(dx,dy,dz)||1,prior=Math.hypot(x-shot.x0,y-shot.y0,z-shot.z0)||1;
  if(flash?.visualShot===entry){
    flash.origin.copy(origin);if(entry.record.axis)flash.aim.copy(entry.record.axis);
    if(flash.plume){
      const reach=dx*flash.aim.x+dy*flash.aim.y+dz*flash.aim.z;
      flash.reach=Math.min(flash.reach,Math.max(0,reach));
      if(flash.reach<=.008)flash.life=0;
      const carrier=flash.carrier;
      if(forward&&span>2.25&&carrier&&carrier.serial===flash.carrierSerial){
        carrier.aim.set(dx/span,dy/span,dz/span);
        carrier.origin.copy(origin).addScaledVector(carrier.aim,.72);
        carrier.reach=span-.82;
        carrier.life=flash.life;
      }
    }
  }
  if(tracer?.visualShot===entry){
    tracer.a.copy(origin);
    if(!forward){tracer.b.copy(origin);tracer.wide=0;}
  }
  for(const {bit,part,t} of particles)if(bit.visualShot===entry){
    const distance=part===2?Math.min(.8+.2*t,span*t):span*t*(part===3?.87:1);
    // Keep the full billow and its remaining travel on the visible side of the impact.
    const room=span-distance-bit.size*1.48-.25;
    if(!forward||room<=.05){bit.life=0;continue;}
    const along=distance/span;
    bit.x=origin.x+dx*along;bit.y=origin.y+dy*along;bit.z=origin.z+dz*along;
    const speed=Math.min(14,room/bit.life);
    bit.vx+=speed*dx/span-14*(x-shot.x0)/prior;
    bit.vz+=speed*dz/span-14*(z-shot.z0)/prior;
    bit.vy=bit.vy*.42+speed*dy/span;
    bit.gravity=-2.9;
    if(part===2){
      bit.x-=bit.vx*dt;bit.y-=(bit.vy-bit.gravity*dt)*dt;bit.z-=bit.vz*dt;
    }
  }
}

export function driverShots(world){
  let state=states.get(world);
  if(state)return state;
  const pending=[],packet=new WeakMap(),volley=new WeakMap();
  const newest=new WeakMap();
  let byActor=new WeakMap(),generation=0;
  world.events.on('place',()=>{
    for(const e of pending)release(e,true);
    pending.length=0;generation++;byActor=new WeakMap();
  });
  world.events.on('bullet',shot=>{
    if(!shot.driverGun)return;
    const f=shot.by;
    let record=volley.get(shot.driverGun);
    if(!record){
      const previous=newest.get(f),v=shot.driverGun;
      const prior=previous?.generation===generation?previous.shot:null;
      const same=prior?.slot===v.slot&&prior.placement===v.placement&&prior.variant===v.variant;
      const range=Math.max(2.5,Math.min(v.range,Math.hypot(shot.x-shot.x0,shot.y-shot.y0,shot.z-shot.z0)));
      const visual={...v,range,cycle:same?(prior.cycle+1)>>>0:0};
      record={shot:visual,generation,origin:null,axis:null,fallback:{x:shot.x0,y:shot.y0,z:shot.z0}};
      volley.set(shot.driverGun,record);
    }
    newest.set(f,record);
    if(pending.length>=LIMIT){
      const stale=pending.shift();release(stale,true);
      const list=byActor.get(stale.shot.by);
      if(list?.[0]===stale)list.shift();
    }
    const e={shot,record,particles:[],origin:null,tracer:null,flash:null};
    const list=byActor.get(f)??[];
    if(!list.length)byActor.set(f,list);
    list.push(e);pending.push(e);packet.set(shot,e);
  });
  state={
    aim(f){
      const record=newest.get(f);
      return record?.generation===generation&&valid(f,record.shot,world)?record.shot:null;
    },
    tracer(shot,bit){
      const entry=packet.get(shot);
      if(!entry||!bit)return;
      entry.tracer=bit;bit.visualShot=entry;
    },
    flash(shot,bit){
      const entry=packet.get(shot);
      if(!entry||!bit)return;
      entry.flash=bit;bit.visualShot=entry;
    },
    particle(shot,bit,part=0,t=0){
      const entry=packet.get(shot);
      if(!entry||!bit)return;
      bit.visualShot=entry;entry.particles.push({bit,part,t});
    },
    capture(f,rig){
      const list=byActor.get(f);
      if(!list||!rig?.root.visible||!rig.gunCanAim)return;
      for(const e of list){
        const record=e.record,shot=record.shot;
        if(!valid(f,shot,world))continue;
        if(!record.origin){
          const bore=activeBore(rig,shot);
          if(!bore)continue;
          record.origin=bore.mesh.localToWorld(new Vector3(...bore.at));
          const tip=bore.mesh.localToWorld(new Vector3(...bore.at).add(new Vector3(...bore.axis)));
          record.axis=tip.sub(record.origin).normalize();
        }
        e.origin=record.origin;
      }
    },
    finish(dt=0){
      if(!pending.length)return;
      for(const entry of pending){drawEntry(entry,dt);release(entry);}
      pending.length=0;byActor=new WeakMap();
    },
    light(f){
      const record=newest.get(f);
      if(!record||record.shot.at!==f.arms.firedAt||world.time-record.shot.at>=lightSpan)return null;
      if(record.generation!==generation||!valid(f,record.shot,world))return false;
      return record.origin??record.fallback;
    },
  };
  states.set(world,state);
  return state;
}
