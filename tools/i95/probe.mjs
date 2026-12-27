import {createBody,moveBody} from '../../src/physics/body.js';
import {deckAt} from '../../src/stages/crossroads/deck.js';
import {DRIVE} from '../../src/config/drive.js';

// Separate short rolls, never part of the continuous mainline run.
// Use each source tangent at three stations on every surveyed ramp.
export async function checkRamps(p){
 const rows=await (await fetch('/docs/i95/probes.json')).json();
 const stalls=[];
 for(const [id,pct,x,z,u,v]of rows){
  const n=Math.hypot(u,v),dx=u/n,dz=v/n;
  const deck=deckAt(p,x,z,dx,dz);
  const b=createBody(x,Math.max(deck?.y??-Infinity,p.colliders.land.heightAt(x,z)),z);
  for(const k of ['height','radius','axle','step','snap'])b[k]=DRIVE[k];
  b.yaw=Math.atan2(dx,dz);b.vx=12*dx;b.vz=12*dz;
  for(let j=0;j<16;j++){
   b.vy-=DRIVE.gravity/60;
   moveBody(p.colliders,b,1/60);
  }
  const moved=(b.x-x)*dx+(b.z-z)*dz;
  if(!(moved>2))stalls.push([id,pct,+moved.toFixed(2)]);
 }
 return {stations:rows.length,stalls};
}
