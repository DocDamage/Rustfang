// Transit weapons work in the vehicle's local frame even on curved train paths.
import {ACT} from '../../core/input/actions.js';
import {wound} from '../../combat/victim.js';
import {allied} from '../../core/teams.js';

export function section(x,y,z,hall){
  const part=hall?(y<.08?'floor':Math.abs(x)>hall.width/2-2?'wall':'roof'):(Math.abs(x)<4.1?(y<0?'floor':'roof'):'platform');
  return Math.floor(z/8)+':'+part+((part==='wall'||part==='platform')?Math.sign(x):'');
}
export function nearPlatform(a){
  if(a.walk)return;
  if(a.distance<75)return a.ride;
  if(a.remaining<75)return a.ride.options[a.option].target;
}
export function platformOffset(a,r){return r===a.ride?-a.distance:a.remaining;}

export function breakSection(place,x,y,z,hall){
  const key=section(x,y,z,hall);
  place.broken??=new Set();
  if(place.broken.has(key))return;
  place.broken.add(key);
  place.revision=(place.revision??0)+1;
}
function blast(a,x,z,wide){
  const m=a.walk;
  if(m?.hall.platform){
    const r=m.hall.platform;
    for(const u of wide?[-8,0,8]:[0]){
      const d=m.d-58.5+z+u;
      if(Math.abs(d)>64)continue;
      breakSection(r,Math.sign(x||1)*6,1,d);
      if(wide){
        breakSection(r,-Math.sign(x||1)*6,1,d);
        breakSection(r,0,-3,d);
        breakSection(r,0,7,d);
      }
    }
  }else if(m){
    const h=m.hall,d=m.d+m.dir*z;
    for(const u of wide?[-8,0,8]:[0]){
      if(d+u< -15||d+u>h.length+16)continue;
      const wall=(Math.sign(x*m.dir)||1)*h.width/2;
      breakSection(h,wall,1,d+u,h);
      if(wide){
        breakSection(h,-wall,1,d+u,h);
        breakSection(h,0,0,d+u,h);
        breakSection(h,0,h.height,d+u,h);
      }
    }
  }else{
    const r=nearPlatform(a);
    if(!r)return;
    const d=z-platformOffset(a,r);
    for(const u of wide?[-8,0,8]:[0]){
      if(Math.abs(d+u)>64)continue;
      breakSection(r,x||5,1,d+u);
      if(wide){
        breakSection(r,-x||-5,1,d+u);
        breakSection(r,0,-3,d+u);
        breakSection(r,0,7,d+u);
      }
    }
  }
}

export function railInput(a,cmd){
  a.buttons=cmd.held|cmd.pressed;
  a.steer=cmd.moveX;
}
function facing(a,b){
  const [x,y,z,t]=a.pose,[X,Y,Z]=b.pose;
  if(Math.abs(y-Y)>3)return;
  const dx=X-x,dz=Z-z,forward=dx*Math.sin(t)+dz*Math.cos(t);
  if(forward<0||forward>55)return;
  return [dx*Math.cos(t)-dz*Math.sin(t),Y-y+1,forward];
}
function hit(f,by,power,w){
  if(!f.passenger?.battle?.guard)wound(f,power,by,w);
}
export function fightOnRail(f,w,dt){
  const a=f.passenger,buttons=a.buttons??0;
  const heavy=!!(buttons&(ACT.fire|ACT.heavy)),gun=!!(buttons&(ACT.gun|ACT.light));
  if(!a.battle&&!heavy&&!gun&&!(buttons&ACT.shield))return;
  const b=a.battle??={time:0,reload:0,guard:0,energy:1,kills:0,shots:[],spawn:0,side:1};
  b.time+=dt;b.reload-=dt;
  b.guard=!!(buttons&ACT.shield)&&b.energy>.02;
  b.energy=Math.max(0,Math.min(1,b.energy+dt*(b.guard?-.42:buttons&ACT.shield?0:.17)));
  b.shots=b.shots.filter(o=>(o.life-=dt)>0);
  if(heavy||gun)b.active=true;
  if(!b.active)return;
  const m=a.walk;
  const limit=m?Math.max(0,Math.min(35,(m.dir>0?m.hall.length-m.d:m.d)+2)):36;
  if(!b.enemy&&(b.spawn-=dt)<=0&&limit>7){
    b.enemy={x:0,y:2.15,z:limit,hp:65+5*Math.min(7,b.kills),cool:1.45};
  }
  const e=b.enemy;
  if(e){
    e.x=Math.sin(b.time*1.8)*(m?2.1:3.2)-(m?m.lane*m.dir:0);
    e.y=2.25+.35*Math.sin(b.time*4);
    e.z=Math.min(limit,Math.max(10,e.z-dt*5));
    if((e.cool-=dt)<=0&&e.z>1){
      e.cool=1.65;
      b.incoming={x:e.x,y:e.y,z:e.z,start:e.z,target:m?.lane??0};
    }
  }
  if(b.incoming){
    const o=b.incoming;
    o.z-=dt*31;
    if(o.z<=1){
      if(Math.abs(o.target-(m?.lane??0))<1.65)hit(f,null,7,w);
      b.incoming=null;
    }
  }
  if(b.guard||b.reload>0||(!gun&&!heavy))return;
  b.reload=heavy?.72:.116;
  const back=!!(buttons&ACT.lookBack);
  let foe,pos;
  for(const other of w.place.metroRiders){
    const q=other.passenger;
    if(!q?.pose||other===f||!other.alive||allied(w,f,other))continue;
    if(m?m.hall!==q.walk?.hall:q.walk||a.ride!==q.ride)continue;
    const v=facing(a,q);
    if(v&&(!pos||v[2]<pos[2])){pos=v;foe=other;}
  }
  const side=Math.abs(a.steer)>.3?-Math.sign(a.steer):b.side;
  b.side=-side;
  const wall=heavy||back||Math.abs(a.steer)>.3;
  const range=back?-9:Math.min(limit+4,14);
  const [x,y,z]=!wall&&pos?pos:!wall&&e?[e.x,e.y,e.z]:[side*(m?m.hall.width/2-.45:6)-(m?m.lane*m.dir:0),1.8,range];
  const power=heavy?75:14;
  if(foe&&(!wall||heavy&&Math.abs(pos[2]-z)<10))hit(foe,f,heavy?18:4,w);
  let burst=heavy;
  if(e&&(!wall&&!pos||heavy&&Math.abs(e.z-z)<12)){
    e.hp-=power;
    if(e.hp<=0){b.enemy=null;b.kills++;b.spawn=2.15;burst=true;}
  }
  if(wall||burst)blast(a,x,z,heavy);
  b.shots.push({x,y,z,burst,life:burst?.58:.14,max:burst?.58:.14});
}
