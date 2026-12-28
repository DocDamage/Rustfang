import {measureTrain,moveTrain} from './grift-coasters.js';
import {animateThrills} from './grift-thrills.js';
import {addBlock,moveCabin} from '../../physics/colliders.js';
import {tau} from './grift-kit.js';

export function installRides(p){
  const rides=p.coast.filter(a=>a.motion);
  p.trains=p.coast.filter(a=>a.train).map(a=>a.train);
  p.destructibleFixtures=[];
  for(const a of rides){
    const r=a.motion==='wheel'?2.2:a.motion==='spin'?1.6:2.4;
    a.pods=Array.from({length:16},()=>{
      const s=addBlock(p.colliders,{x:a.x,z:a.z,y0:0,y1:2*r,hx:r,hz:r});
      a.collision.push(s);return s;
    });
  }
  for(const route of p.trains){
    measureTrain(route);
    const r=route.rail?1.8:1.35;
    route.cars=Array.from({length:6},()=>{
      const s=addBlock(p.colliders,{x:0,z:0,y0:0,y1:2*r,hx:r,hz:r*(route.rail?2.45:1.25)});
      const object={shape:s};
      p.destructibleFixtures.push({object,shapes:[s]});return object;
    });
  }
  p.moveRides=time=>{
    animateThrills(p,time);
    for(const a of rides){
      if(a.ruin?.down)continue;
      const wheel=a.motion==='wheel',orbit=a.motion==='orbit',r=wheel?32:orbit?19:12;
      a.rotation=time*(wheel?.16:orbit?.56:.38);
      a.pods.forEach((s,i)=>{
        const t=i*tau/16+(wheel?1:-1)*a.rotation;
        const y=wheel?34.8+r*Math.sin(t):4.5+1.5*Math.sin(2*time+i);
        moveCabin(p.colliders,s,a.x+r*Math.cos(t),y,a.z+(wheel?0:r*Math.sin(t)),0);
      });
    }
    for(const route of p.trains)route.cars.forEach((car,j)=>{
      if(car.ruin?.down)return;
      const [x,y,z]=moveTrain(route,car,j,time);
      const s=car.shape;
      moveCabin(p.colliders,s,x,y,z,car.yaw);
      if(car.ruin)Object.assign(car.ruin.box,{x0:s.minX,x1:s.maxX,y0:s.minY,y1:s.maxY,z0:s.minZ,z1:s.maxZ});
    });
  };
  p.moveRides(0);
}
