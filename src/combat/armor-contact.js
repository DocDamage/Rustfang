import {chainContact} from './chain-path.js';
// Radius in metres, vertical fraction, lateral offset and follow-through.
const volumes={
  punch:[.22,.5,0,.18],hammer:[.39,.5,0,.28],grip:[.24,.48,.16,.08],
  hood:[.52,.28,0,.12],finisher:[.34,.52,0,.32],clash:[.32,.5,0,.2],
  plunge:[.3,.56,0,.15],chain:[.12,.42,0,.12],jab:[.19,.54,.1,.12],
};
// undefined means an intact target with its ordinary gameplay collider.
// null is an actual miss, and must not consume a hit or trigger a grab.
export function volumeContact(world,target,x,y,z,radius){
  const test=world.armorRays?.get(target)?.sphere;
  return test?test(x,y,z,radius):undefined;
}

export function scriptedContact(world,f,t,spec={},dx,dz){
  const trace=world.armorRays?.get(t);
  if(!trace)return undefined;
  const a=f.body,b=t.body;
  const x=b.x-a.x,z=b.z-a.z,gap=Math.hypot(x,z);
  if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Math.hypot(dx,dz)){
    dx=gap?x/gap:Math.sin(f.yaw);dz=gap?z/gap:Math.cos(f.yaw);
  }
  if(spec.volume==='chain')return chainContact(world,f,t);
  // Sweep the striking part from the attacker's side of the target to
  // the authored contact depth. The move's own range gate runs first.
  const profile=spec.volume??(spec.heavy?'hammer':'punch');
  const [width,level,offset,penetration]=volumes[profile];
  const scale=f.driver?.height?Math.min(1,f.driver.height/4.4):1;
  const radius=(spec.radius>0?spec.radius:width*scale);
  const pose=world.strikePoses?.get(f);
  if(pose&&pose.placement===f.placement&&(f.driver||f.form==='robot')&&world.time>=pose.time&&
      world.time-pose.time<=.25&&profile!=='hood'&&spec.kind!=='blast'){
    const kick=spec.foot||/kick/i.test(spec.id??'');
    const limbs=kick?pose.feet:pose.hands;
    const size=(kick?.29:width)*scale;
    for(const {from,to,name} of limbs){
      if((spec.hand==='handL'||spec.hand==='handR')&&spec.hand!==name)continue;
      const hit=trace.capsule(a.x+from.x,a.y+from.y,a.z+from.z,
        a.x+to.x,a.y+to.y,a.z+to.z,size);
      if(hit)return hit;
    }
    // Never retry a missed animated strike along the target centreline.
    return null;
  }
  if(spec.reach>0&&spec.radius>0){
    return trace.sphere(a.x+dx*spec.reach,a.y+(spec.height??(f.driver?1.1:2.2)),
      a.z+dz*spec.reach,spec.radius);
  }
  if(gap){dx=x/gap;dz=z/gap;}
  const y=b.y+(spec.height??b.height*level);
  const depth=b.radius+(b.axle??0);
  const side=offset*scale;
  const cx=b.x+dz*side,cz=b.z-dx*side;
  const start=Math.min(gap,depth*1.5+radius);
  const end=depth*penetration;
  return trace.capsule(cx-dx*start,y,cz-dz*start,cx+dx*end,y,cz+dz*end,radius);
}

// Rectangular attacks use the same forward, side and vertical limits as
// the authored move. Keep the old broad phase for undamaged characters.
export function bladeContact(world,f,t,back,front,half,high){
  const test=world.armorRays?.get(t)?.box;
  if(!test)return undefined;
  const b=f.body,mid=(front-back)/2;
  return test(b.x+Math.sin(f.yaw)*mid,b.y,b.z+Math.cos(f.yaw)*mid,
    half,high,(front+back)/2,f.yaw);
}

// A missed pose must not be retried using the wider authored sphere.
export function animatedContact(world,f,target,part,x,y,z,radius){
  const pose=world.strikePoses?.get(f);
  if(!pose||pose.placement!==f.placement||world.time<pose.time||world.time-pose.time>.25)
    return volumeContact(world,target,x,y,z,radius);
  return scriptedContact(world,f,target,part==='foot'?{foot:true}:{volume:part});
}
