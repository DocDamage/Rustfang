import {fightOnRail,railInput} from '../nyc/rail-combat.js';
import {cycleHall,driveHall,enterHall} from '../nyc/concourse.js';
import {beginTrip,selectTrip,rideTrain,platformExit} from '../nyc/subway.js';
import {liftAt} from './grift-rooms.js';
import {ACT,wasPressed} from '../../core/input/actions.js';
import {rememberPrevious} from '../../core/fighter.js';
import {nearestOpen} from './plan.js';
import {moveCabin} from '../../physics/colliders.js';
import {unit,gold,cyan,ink} from './grift-kit.js';

const down=a=>a.ruin?.down;
const names={wheel:'Last Penny Wheel',spin:'Merry Go Broke',orbit:'Orbital Junk',drop:'Freefall',
  ship:'Pirate Ship',swing:'Sky Chairs',scrambler:'Scrambler',windmill:'Windmill',saucer:'Saucer'};
export function installPassengers(p){
  p.boarding=[];
  function stop(label,x,z,hosts,seats,extra={}){
    const spot=nearestOpen(p,x,z,3,55);
    if(!spot)throw Error('Missing entrance '+label);
    const [u,v]=spot;
    const ride={label,x:u,z:v,hosts,seats,...extra};
    p.boarding.push(ride);
    if(!ride.bumper){
      const b=unit(p,u,v,'boarding beacon');
      for(const k of [-1,1]){
        b.box(5*k,0,.4,.4,0,7,ink);b.ball(5*k,7,0,.65,gold);
        b.paint(4*k,0,.25,8,.045,.045,cyan);
      }
      b.banner('BOARD',6.4,0,9,1.7,0x154060);
      ride.beacon=b.a;
    }
  }
  for(const route of p.trains){
    const a=route.segments.reduce((a,b)=>a.trackHeight<b.trackHeight?a:b);
    stop(route.title??(route.rail?'Sky Shuttle':'Panic Pier'),a.x+16*Math.cos(a.angle),a.z-16*Math.sin(a.angle),
      route.segments,route.cars.map(car=>({shape:car.shape,car})),{route});
  }
  for(const a of [...p.coast]){
    if(a.motion||a.thrill){
      const type=a.motion??a.thrill.type,pods=a.pods??a.thrill.pods;
      stop(names[type],a.x,a.z+(type==='wheel'?18:26),[a],pods.map(shape=>({shape})),{type});
    }
    if(a.bumper)stop('Bumper Cars',a.x,a.z+7,[a],[{}],{bumper:a});
  }
  for(const slide of p.slides)stop(slide.label,slide.path[0][0],slide.path[0][2]-48,slide.hosts,[{}],{slide});
}
function available(ride){
  return !ride.hosts.some(down)&&ride.seats.some(s=>!s.rider&&!s.shape?.gone&&!down(s.car??{}));
}
export function closestRide(p,b){
  if(p.nycPlan)b=p.nycPlan.local(b);
  let best=null,d=18;
  for(const r of p.boarding){
    const gate=r.gateway;
    const dist=Math.min(Math.hypot(b.x-r.x,b.z-r.z),
      gate&&!down(gate.host)?Math.hypot(b.x-gate.x,b.z-gate.z):Infinity);
    if(dist<d&&(!r.station||Math.abs(b.y-r.y)<9)&&available(r)){best=r;d=dist;}
  }
  return best;
}
export function releaseSeat(f){
  if(f.passenger)f.passenger.seat.rider=null;
  f.passenger=null;
}
function exit(f,p,eject){
  const {ride:r}=f.passenger,b=f.body;
  if(r.metro){p.metroRiders.delete(f);eject=false;}
  releaseSeat(f);
  if(eject){
    b.vy=12;b.vx=12*Math.sin(f.yaw);b.vz=12*Math.cos(f.yaw);b.grounded=false;
  }else{
    let [x,z]=r.metro?platformExit(p.nycPlan??p,r):nearestOpen(p,r.x,r.z,2.5,60)??[r.x,r.z];
    if(p.nycPlan&&r.metro){x+=p.nycPlan.dx;z+=p.nycPlan.dz;}
    Object.assign(b,{x,z,y:p.colliders.land.heightAt(x,z),vx:0,vy:0,vz:0,grounded:true});
    rememberPrevious(f);
  }
}
function bumperStep(p,a,cmd,dt){
  a.angle+=cmd.moveX*dt*2.7;
  a.speed+=(14*(cmd.throttle-cmd.brake)-a.speed)*Math.min(1,dt*6);
  const {x,z}=a.bumper;
  const X=a.x+Math.sin(a.angle)*a.speed*dt,Z=a.z+Math.cos(a.angle)*a.speed*dt;
  if(Math.abs(X-x)>42||Math.abs(Z-z)>27||p.bumpers.some(o=>o!==a&&!down(o)&&Math.hypot(X-o.x,Z-o.z)<8)){
    a.speed*=-.9;return;
  }
  a.x=X;a.z=Z;
  for(const [i,s] of a.collision.entries()){
    const v=i===2?-1:0;
    moveCabin(p.colliders,s,X+Math.sin(a.angle)*v,(s.minY+s.maxY)/2,Z+Math.cos(a.angle)*v,a.angle);
  }
}
function hallControl(f,cmd,dt,p){
  const a=f.passenger,m=a.walk;
  if(wasPressed(cmd,ACT.taunt)&&m.stop&&!m.blocked){
    const r=m.stop;
    if(r!==a.ride){
      a.seat.rider=null;a.ride=r;a.seat=r.seats[0];a.seat.rider=f;
    }
    const choices=[...(r.hall===r.deck?[]:[r.hall]),...r.decks,...r.mezzanines];
    enterHall(a,choices[(choices.indexOf(m.hall)+1)%choices.length]);
    return;
  }
  driveHall(a,cmd,dt);
  m.blocked=!!m.stop&&m.stop!==a.ride&&!available(m.stop);
  if(wasPressed(cmd,ACT.jump)&&m.stop){
    a.ride=m.stop;
    exit(f,p,false);
  }else if(wasPressed(cmd,ACT.horn)&&m.stop){
    if(cmd.brake>.2){cycleHall(a);return;}
    if(m.blocked)return;
    a.seat.rider=null;
    a.ride=m.stop;a.seat=a.ride.seats[0];a.seat.rider=f;
    a.walk=null;beginTrip(p,f);
  }
}
export function parkCommand(f,cmd,dt,p){
  if(f.passenger){
    if(f.passenger.ride.metro){
      railInput(f.passenger,cmd);
      if(f.passenger.walk)hallControl(f,cmd,dt,p);
      else if(f.passenger.boarding>0&&wasPressed(cmd,ACT.horn|ACT.jump))exit(f,p,false);
      else if(wasPressed(cmd,ACT.horn))f.passenger.stay=!f.passenger.stay;
      else {
        f.passenger.transfer=cmd.brake>.2;
        selectTrip(f.passenger,cmd,dt);
      }
      return true;
    }
    if(wasPressed(cmd,ACT.horn|ACT.jump)){exit(f,p,wasPressed(cmd,ACT.jump)||
      (f.passenger.ride.station&&!f.passenger.ride.docked));return true;}
    if(f.passenger.ride.bumper)bumperStep(p,f.passenger.ride.bumper,cmd,dt);
    return true;
  }
  if(!wasPressed(cmd,ACT.horn)||f.tie.kind||f.state!=='ok'||f.body.ride.on)return false;
  const lift=liftAt(p,f.body);
  if(lift){
    const level=(Math.round(f.body.y/4)+(cmd.brake>.1?-1:1)+lift.levels)%lift.levels;
    Object.assign(f.body,{x:lift.x,z:lift.z,y:level*4,vx:0,vy:0,vz:0,grounded:true});
    rememberPrevious(f);return true;
  }
  const ride=closestRide(p,f.body);
  if(!ride||ride.wait)return false;
  const seat=ride.seats.find(s=>!s.rider&&!s.shape?.gone&&!s.car?.ruin?.down);
  seat.rider=f;
  f.passenger={ride,seat,elapsed:0};
  if(ride.metro){
    beginTrip(p,f);
    if(ride.hall&&cmd.brake>.2)enterHall(f.passenger);
  }
  f.gear.on=false;f.climb.active=false;f.swing.kind='';
  return true;
}
export function followPassengers(world,dt){
  for(const f of world.fighters){
    if(!f.passenger)continue;
    const a=f.passenger,{ride:r,seat:s}=a,b=f.body;
    if(!f.alive||(r.metro&&f.gasp.on)||f.state!=='ok'||r.hosts.some(down)||s.shape?.gone||
      s.car?.ruin?.down){exit(f,world.place,true);continue;}
    if(r.station&&r.arrived){
      a.ride=world.place.boarding.find(stop=>stop!==r&&stop.seats[0]===s);
      exit(f,world.place,false);
      continue;
    }
    let x,y,z,yaw;
    if(a.walk){
      [x,y,z,yaw]=a.pose;
      if(world.place.nycPlan){x+=world.place.nycPlan.dx;z+=world.place.nycPlan.dz;}
    }else if(r.metro){
      const stop=rideTrain(a,dt);
      if(stop){
        const next=r.options[a.option].next;
        a.ride=stop;
        const transfer=a.transfer&&stop.hall;
        if((!transfer&&(!a.stay||next===undefined))||!available(stop)){exit(f,world.place,false);continue;}
        s.rider=null;
        a.seat=stop.seats[0];a.seat.rider=f;
        a.transfer=false;
        if(transfer)enterHall(a);
        else {
          a.option=next;a.boarding=4;a.lock=0;a.distance=0;a.stay=false;
          rideTrain(a,0);
        }
        rememberPrevious(f);
      }
      [x,y,z,yaw]=a.pose;
      if(world.place.nycPlan){x+=world.place.nycPlan.dx;z+=world.place.nycPlan.dz;}
    }else if(r.slide){
      const path=r.slide.path,t=2*a.elapsed+.45*a.elapsed**2;
      if(t>=path.length-1){exit(f,world.place,true);continue;}
      const i=Math.floor(t),A=path[i],B=path[i+1];
      [x,y,z]=A.map((v,j)=>v+(B[j]-v)*(t-i));y+=2.5;
      yaw=Math.atan2(B[0]-A[0],B[2]-A[2]);
    }else if(r.bumper){
      ({x,z,angle:yaw}=r.bumper);y=3.9;
    }else{
      const q=s.shape;
      x=q.cx;z=q.cz;y=q.maxY+.05;
      yaw=s.car?.yaw??(Math.hypot(x-b.x,z-b.z)>.002?Math.atan2(x-b.x,z-b.z):f.yaw);
    }
    Object.assign(b,{x,y,z,vx:0,vy:0,vz:0,grounded:true});
    f.yaw=yaw;
    if(r.metro)fightOnRail(f,world,dt);
    if(!a.elapsed)rememberPrevious(f);
    a.elapsed+=dt;
  }
}
