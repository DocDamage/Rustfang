import {driverShots} from './arms/driver-shots.js';
import { MASTS } from '../config/floodlights.js';
import { muzzleOf } from '../weapons/aim.js';
import { SHARED } from './ink/shared.js';

// Rank visible light sources per camera, including the second player's independent view.
export function localLights(world,options){
  const flashes=[],pool=[],tip={},shots=driverShots(world);
  world.events.on('blast',({x,y,z,size})=>{
    flashes.push({x,y:y+.65,z,size,time:world.time});
    if(flashes.length>16)flashes.shift();
  });
  let count=0;
  function put(eye,x,y,z,r,g,b,range,dx=0,dz=0,dy=-.068,cone=(dx||dz)?.896:0,priority=1){
    const d=(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2;
    if(d>(range+66)**2)return;
    const p=pool[count]??={};
    Object.assign(p,{x,y,z,r,g,b,range,dx,dy,dz,cone,score:priority*r/(9+d)});
    count++;
  }
  return (eye,night,machines)=>{
    count=0;
    for(let i=flashes.length-1;i>=0;i--){
      const e=flashes[i],t=(world.time-e.time)/.32;
      if(t<0||t>1){flashes.splice(i,1);continue;}
      if(options.flashes===false)continue;
      const v=(1-t)**3*(e.size+1)*36;
      put(eye,e.x,e.y,e.z,v,.38*v,.07*v,9+e.size);
    }
    const circuit=world.place.show&&!world.place.show.rome;
    const power=circuit?(world.show?.event==='night_race'?1:Math.max(0,1-world.air.light*1.92)):0;
    SHARED.floodPower.value=power;
    if(power>0){
      for(const {x,y,z,dx,dy,dz} of MASTS){
        if((x-eye.x)**2+(z-eye.z)**2>148**2)continue;
        const beam=power*15400;
        put(eye,x,y,z,beam*.89,beam*.956,beam,144,dx,dz,dy,.693,.003);
      }
    }
    let feet=0;
    for(const f of world.fighters){
      if(!f.alive)continue;
      const pose=machines?.find(v=>v.fighter===f)?.motion;
      const {x,y,z}=pose??f.body;
      const yaw=pose?.yaw??f.yaw;
      if(feet<8){
        const car=f.form==='car'&&!f.driver;
        const width=f.driver?.height ? .43 : car ? 1.19 : 1.1;
        const length=f.driver?.height ? .39 : car ? 2.45 : .82;
        SHARED.contactPoint.value[feet].set(x,y,z,1);
        SHARED.contactAxis.value[feet++].set(Math.sin(yaw),Math.cos(yaw),1/length,1/width);
      }
      if(f.gasp.on||f.arms.burn>0){
        const v=38+8*Math.sin(26*world.time+x);
        put(eye,x,y+1.4,z,v,v*.19,v*.022,7);
      }
      const age=world.time-f.arms.firedAt;
      if(age>=0&&age<.092 && options.flashes!==false){
        const driver=shots.light(f);
        if(driver!==false){
          const origin=driver??muzzleOf(f,f.arms.side??0,tip),v=22*(1-age/.092);
          put(eye,origin.x,origin.y,origin.z,v,v*.48,v*.16,5.5);
        }
      }
      if(f.form!=='car'||f.driver||(!night&&world.air.light>.58&&world.air.rain<.35))continue;
      const dx=Math.sin(yaw),dz=Math.cos(yaw);
      for(const side of [-.73,.73]){
        put(eye,x+dx*2.06+dz*side,y+.69,z+dz*2.06-dx*side,184,164,125,32,dx,dz);
      }
    }
    SHARED.contactCount.value=feet;
    const cap=Math.min(count,SHARED.inkCompact.value?4:8);
    SHARED.lampCount.value=cap;
    for(let i=0;i<cap;i++){
      let j=i;
      for(let k=i+1;k<count;k++)if(pool[k].score>pool[j].score)j=k;
      const t=pool[j];
      pool[j]=pool[i];pool[i]=t;
      SHARED.lightPos.value[i].set(t.x,t.y,t.z,1/(t.range*t.range));
      SHARED.lightRGB.value[i].set(t.r,t.g,t.b,1.2);
      SHARED.lightAxis.value[i].set(t.dx,t.dy,t.dz,t.cone);
    }
  };
}
