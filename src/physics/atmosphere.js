import { terrainContact } from './soil.js';
import { castSegment } from './queries.js';
import { floorOf } from './land.js';

const sat=x=>Math.max(0,Math.min(1,x));
const tau=Math.PI*2;
export function atmosphere(seed=0){
  return {minutes:16*60,day:172,rate:60,phase:(seed%37)*.17,soil:.13,water:1.4,temperature:21,
    wx:3,wz:1,dx:0,dz:0,light:1,sx:.5,sy:.7,sz:.5,cloud:.35,fog:0,rain:0,humidity:.64};
}

// Solar time, northern hemisphere. One real second advances one game minute.
// The Vegas clock owns its own time, including overnight rest jumps.
export function advanceAir(a,dt,place){
  const seconds=dt*a.rate;
  const next=place.life?.minutes??(a.minutes+seconds/60);
  if(next>=1440||next<a.minutes-720)a.day=a.day%365+1;
  a.minutes=next%1440;
  const lat=({vegas:36,timber:46,elm:41,tokyo:36,dubai:25,rio:-22.9,circus:28.5})[place.stage?.theme]??40;
  const phi=lat*Math.PI/180,dec=.4091*Math.sin(tau*(a.day-81)/365),hour=tau*(a.minutes/1440-.5);
  const c=Math.cos(dec)*Math.cos(hour);
  a.sx=-Math.cos(dec)*Math.sin(hour);
  a.sy=Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*c;
  a.sz=Math.sin(phi)*c-Math.cos(phi)*Math.sin(dec);
  const solar=Math.max(0,a.sy);
  const t=a.phase+tau*(a.day*1440+a.minutes)/377;
  // Passing fronts supply moisture and wind independently of gameplay RNG.
  const front=a.front??sat(.44+.46*Math.sin(t)+.18*Math.sin(2.63*t));
  const wind=2+10*front*front;
  a.wx=wind*Math.cos(.37*t);a.wz=wind*Math.sin(.37*t);
  a.dx+=a.wx*dt;a.dz+=a.wz*dt;
  a.cloud=sat(.07+front*1.08);
  const heat=solar*(1-.72*a.cloud);
  a.temperature+=(13+17*heat-3*front-a.temperature)*(1-Math.exp(-seconds/2400));
  const vapour=6.112*Math.exp(17.67*a.temperature/(243.5+a.temperature));
  a.humidity=sat((8+front*10)/vapour);
  a.fog=sat((a.humidity-.85)*6)*(1-.55*solar);
  a.rain=sat((front-.63)*2.7)*a.humidity;
  a.light=.108+.892*sat((a.sy+.13)*3.4)*(1-.51*a.cloud);
  // Millimetres of surface water. Vapour-pressure deficit and solar
  // radiation drive evaporation. Drainage increases with film depth.
  a.evaporation=(.026+.011*wind)*vapour*(1-a.humidity)+heat*.36;
  const infiltration=Math.min(a.water,seconds*5*(1-a.soil)/3600);
  a.soil=sat(a.soil+(infiltration-(a.evaporation*.57+.42*a.soil)*seconds/3600)/5);
  a.water=Math.max(0,Math.min(4,a.water-(place.show&&!place.show.rome?
    infiltration:0)+(a.rain*16-a.evaporation-.12*a.water*a.water)*seconds/3600));
}

export function puddleDepth(a,x,z){
  return Math.max(0,a.water-1.95-.68*Math.sin(x*.67+z*.32)-.61*Math.sin(z*1.4-x*.23)-.4*Math.cos(x*1.94+z*.87));
}

export function tickAir(world,dt){
  const a=world.air;
  advanceAir(a,dt,world.place);
  const sprays=world.sprays;
  while(sprays.length&&world.time-sprays[0].time>.65)sprays.shift();
  for(const f of world.fighters){
    const b=f.body;
    b.roadWet=b.sink=b.mud=b.rolling=0;b.soilGrip=1;
    if(!f.alive||!b.grounded||b.afloat||(!a.water&&!world.place.show))continue;
    if(Math.abs(b.y-floorOf(world.colliders.land,b.x,b.z))>.32)continue;
    if(castSegment(world.colliders,b.x,b.y+.35,b.z,b.x,b.y+50,b.z)<1)continue;
    terrainContact(world,f,dt);
    const depth=puddleDepth(a,b.x,b.z)+b.mud*.65;
    b.roadWet=sat(.08*a.water+depth*.32);
    const speed=Math.hypot(b.vx,b.vz);
    if(depth<.12||speed<3||world.time<(b.sprayAt??0))continue;
    b.sprayAt=world.time+.075;
    if(sprays.length>=32)sprays.shift();
    sprays.push({time:world.time,x:b.x,y:b.y,z:b.z,vx:b.vx,vz:b.vz,mud:b.mud,depth});
    if(speed>8&&!world.sport&&world.time>=(b.splashSound??0)){ // sized for machines, not for ball games
      world.events.emit('plop',{x:b.x,y:b.y,z:b.z});
      b.splashSound=world.time+.5;
    }
  }
}
