import {Body,Box,Vec3} from '../vendor/cannon-es/cannon-es.js';

const axis=new Vec3(0,1,0);
// Give the external movement solver finite mass for the duration of the step.
// Filter out ground, walls and other actors: those are already handled by the game.
export function contactBridge(game,sim){
  const proxies=new Map(),seen=new Set(),struck=new WeakMap();
  function sync(actor,traffic,pieces,dt){
    const b=traffic?actor:actor.body;
    if(!b||(!traffic&&(!actor.alive||actor.passenger))||(traffic&&(actor.crash||actor.ruin?.down)))return;
    const reach=12+dt*(traffic?Math.abs(actor.speed):Math.hypot(b.vx,b.vz));
    if(!pieces.some(({body:{position:p,velocity:v}})=>Math.abs(p.x-b.x)<reach+dt*Math.abs(v.x)&&
      Math.abs(p.z-b.z)<reach+dt*Math.abs(v.z)&&Math.abs(p.y-b.y)<18+dt*Math.abs(v.y)))return;
    const car=traffic||actor.form==='car',h=traffic?1.93:b.height,r=traffic?1.11:b.radius;
    const d=traffic?2.45:r+b.axle;
    let p=proxies.get(actor);
    if(!p||p.h!==h||p.r!==r||p.d!==d){
      if(p)sim.removeBody(p.body);
      const body=new Body({mass:traffic?1550:actor.driver?.height?85:car?2100:1350,
        shape:new Box(new Vec3(r,h/2,d)),fixedRotation:true,linearDamping:0,
        allowSleep:false,collisionFilterGroup:2,collisionFilterMask:4});
      sim.addBody(body);
      p={body,traffic,h,r,d,cool:-1};proxies.set(actor,p);
      // Only a closing impact can transfer kinetic energy. Solver overlap
      // correction on the next tick must not become another damaging blow.
      body.addEventListener('collide',({body:other,contact})=>{
        const speed=contact.getImpactVelocityAlongNormal();
        if(speed<=0)return;
        const share=other.mass/(body.mass+other.mass);
        p.closing+=speed*share;
        // Driving through settled litter transfers force but cannot supply
        // falling-rock damage. Count a given fragment once per victim.
        const incoming=other.velocity.dot(contact.ni)*(contact.bi===other?1:-1);
        // Rubble still shoves whoever knocked it loose, but does not hurt them.
        if(incoming<2||other.owner===actor||struck.get(other)?.has(actor))return;
        if(!struck.has(other))struck.set(other,new WeakSet());
        struck.get(other).add(actor);
        p.incoming+=Math.min(speed,incoming)*share;
      });
    }
    seen.add(actor);p.closing=p.incoming=0;
    const q=p.body,yaw=b.yaw??0;
    q.position.set(b.x,b.y+h/2,b.z);q.quaternion.setFromAxisAngle(axis,yaw);
    q.aabbNeedsUpdate=true;
    const speed=actor.red?0:actor.speed;
    p.x=traffic?Math.sin(yaw)*speed:b.vx;p.z=traffic?Math.cos(yaw)*speed:b.vz;p.y=traffic?0:b.vy;
    q.velocity.set(p.x,p.y,p.z);
  }
  function begin(pieces,dt=1/60){
    seen.clear();
    for(const f of game.fighters??[])sync(f,false,pieces,dt);
    for(const a of game.place?.fleet?.cars??[])sync(a,true,pieces,dt);
    for(const [a,p] of proxies)if(!seen.has(a)){sim.removeBody(p.body);proxies.delete(a);}
  }
  function finish(dt){
    for(const [a,p] of proxies){
      const v=p.body.velocity;
      const x=v.x-p.x,y=v.y-p.y+9.81*dt,z=v.z-p.z,delta=Math.hypot(x,y,z);
      if(delta<.065)continue;
      const k=Math.min(1,12/delta,(p.closing+.1)/delta);
      if(p.traffic){
        a.speed=Math.max(0,Math.min(32,a.speed+k*(x*Math.sin(a.yaw)+z*Math.cos(a.yaw)-Math.abs(y)*.48)));
      }else{
        const b=a.body;
        b.vx+=x*k;b.vz+=z*k;
        // The movement solver owns ground support. Feeding Cannon's
        // penetration correction back into a planted body launches it again
        // every tick while standing on rubble. Retain lateral force and damage.
        if(!b.grounded&&!(a.slam&&y>0))b.vy+=y*k;
      }
      const strike=Math.min(delta,p.incoming);
      if(strike<1.1||p.cool>game.time)continue;
      p.cool=game.time+.25;
      const damage=Math.min(35,Math.round(strike*2.6));
      if(p.traffic)game.ruin?.trafficHit?.(a,damage);
      else a.suffer?.(damage,null);
      game.events.emit('debrisStrike',{target:a,damage,impulse:strike*p.body.mass});
    }
  }
  return {begin,finish,clear(){for(const p of proxies.values())sim.removeBody(p.body);proxies.clear();}};
}
