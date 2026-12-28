// Exercise the route over each channel, including the steep descent and launch trusses.
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {rideView} from '../../src/render/campus/water.js';
import {slide,rides} from '../../src/stages/coco/park.js';
import {at,local} from '../../src/stages/sports/grounds.js';

const camera=new PerspectiveCamera(60,16/9,.1,400);
const park={x:-4638.6,z:-25805.6,yaw:Math.PI,y:45};
for(let index=0;index<3;index++){
 for(let j=0;j<=550;j++){
  const t=j/550,[x,z,h]=slide(index,t),[X,Z]=slide(index,t+.001);
  rideView({park,index,pose:[x,z,h,Math.atan2(X-x,Z-z)]},camera);
  const [u,v]=local(park,camera.position.x,camera.position.z);
  const y=camera.position.y-park.y;
  assert(y<17.8,'truss clearance');
  const [a,b]=at(park,x,z);
  const point=new Vector3(a,park.y+h+.95,b).project(camera);
  assert(Math.abs(point.x)<.25&&Math.abs(point.y)<.25,'rider framing');
  for(let i=0;i<=20;i++){
   const f=i/20,px=u+(x-u)*f,pz=v+(z-v)*f,py=y+(h+.95-y)*f;
   if(px<-34)continue;
   const [,centre,base]=slide(index,(px+34)/55);
   const gap=Math.abs(pz-centre);
   assert(gap<2.44&&py-base>2.57-Math.sqrt(2.57**2-gap**2)+.18,
    rides[index]+' wall in shot at '+t);
  }
 }
 console.log('PASS',rides[index],'551 camera positions');
}
