import { activeCinema } from '../modes/boss-cinema.js';
import { castSegment, groundAt } from '../physics/queries.js';

const ground={y:0,slopeX:0,slopeZ:0};
// A low three-quarter tracking shot, using the same live ink/shadow pipeline as gameplay.
export function bossShot(world, camera, rig, options) {
  const c=activeCinema(world);
  if(!c||options.reducedMotion)return false;
  const b=world.bout.mode.boss.f, f=c.kind==='defeat'||c.kind==='victory'?world.hero:b;
  const p=f.body, t=Math.min(1,(world.time-c.at)/Math.max(.1,c.until-c.at));
  const angle=f.yaw-.85+t*.7, radius=c.kind==='phase'?13:18;
  const x=p.x+Math.sin(angle)*radius,z=p.z+Math.cos(angle)*radius;
  const y=Math.max(p.y+5,groundAt(world.colliders,x,z,p.y+10,0,.5,ground).y+2);
  const aimY=p.y+2.5, clip=Math.max(.12,castSegment(world.colliders,p.x,aimY,p.z,x,y,z)-.05);
  camera.position.set(p.x+(x-p.x)*clip,aimY+(y-aimY)*clip,p.z+(z-p.z)*clip);
  camera.lookAt(p.x,aimY,p.z); rig.focus.set(p.x,aimY,p.z);
  return true;
}
