import assert from 'node:assert/strict';
import { createBody,moveBody } from '../src/physics/body.js';
import { DRIVE } from '../src/config/drive.js';

// Use the live solver and steer along the projected centreline at a fixed 60 Hz.
export function driveBothWays(plan){
  const {land}=plan.colliders;
  function drive(route,spec=DRIVE){
    const [x,z]=route[0],body=createBody(x,land.heightAt(x,z),z);
    const {radius,height,step,axle=0,snap}=spec;
    Object.assign(body,{radius,height,step,axle,snap});
    let distance=0;
    for(const [j,[X,Z]] of route.entries()){
      if(!j)continue;
      const length=Math.hypot(X-route[j-1][0],Z-route[j-1][1]);
      distance+=length;
      for(let i=0;i<length*8+120;i++){
        const dx=X-body.x,dz=Z-body.z,l=Math.hypot(dx,dz);
        if(l<.09)break;
        const speed=Math.min(10,l*60);
        body.yaw=Math.atan2(dx,dz);
        body.vx=speed*dx/l;body.vz=speed*dz/l;body.vy-=.5;
        moveBody(plan.colliders,body,1/60);
      }
      assert(Math.hypot(X-body.x,Z-body.z)<.12,`Blocked at ${body.x},${body.z} en route to ${X},${Z}`);
    }
    assert([body.x,body.y,body.z].every(Number.isFinite));
    return distance;
  }
  function both(route,spec){
    const len=drive(route,spec);
    assert(Math.abs(drive(route.slice().reverse(),spec)-len)<.001);
    return len;
  }
  return both;
}
