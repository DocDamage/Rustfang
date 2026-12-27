import {Body,Box,Vec3} from '../vendor/cannon-es/cannon-es.js';

const axis=new Vec3(0,1,0);
// Give the external movement solver finite mass for the duration of the step.
// Filter out ground, walls and other actors: those are already handled by the game.
export function contactBridge(game,sim){
  const proxies=new Map(),seen=new Set();
  function sync(actor,traffic,pieces){
    const b=traffic?actor:actor.body;
    if(!b||(!traffic&&(!actor.alive||actor.passenger))||(traffic&&(actor.crash||actor.ruin?.down)))return;
    if(!pieces.some(({body:{position:p}})=>Math.abs(p.x-b.x)<12&&Math.abs(p.z-b.z)<12&&Math.abs(p.y-b.y)<18))return;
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
    }
    seen.add(actor);
    const q=p.body,yaw=b.yaw??0;
    q.position.set(b.x,b.y+h/2,b.z);q.quaternion.setFromAxisAngle(axis,yaw);
    q.aabbNeedsUpdate=true;
    const speed=actor.red?0:actor.speed;
    p.x=traffic?Math.sin(yaw)*speed:b.vx;p.z=traffic?Math.cos(yaw)*speed:b.vz;p.y=traffic?0:b.vy;
    q.velocity.set(p.x,p.y,p.z);
  }
  function begin(pieces){
    seen.clear();
    for(const f of game.fighters??[])sync(f,false,pieces);
    for(const a of game.place?.fleet?.cars??[])sync(a,true,pieces);
    for(const [a,p] of proxies)if(!seen.has(a)){sim.removeBody(p.body);proxies.delete(a);}
  }
  function finish(dt){
    for(const [a,p] of proxies){
      const v=p.body.velocity;
      const x=v.x-p.x,y=v.y-p.y+9.81*dt,z=v.z-p.z,delta=Math.hypot(x,y,z);
      if(delta<.065)continue;
      const k=Math.min(1,12/delta);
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
      if(delta<1.1||p.cool>game.time)continue;
      p.cool=game.time+.25;
      const damage=Math.min(35,Math.round(delta*2.6));
      if(p.traffic)game.ruin?.trafficHit?.(a,damage);
      else a.suffer?.(damage,null);
      game.events.emit('debrisStrike',{target:a,damage,impulse:delta*p.body.mass});
    }
  }
  return {begin,finish,clear(){for(const p of proxies.values())sim.removeBody(p.body);proxies.clear();}};
}
