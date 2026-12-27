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
  if(spec.reach>0&&spec.radius>0){
    return trace.sphere(a.x+dx*spec.reach,a.y+(spec.height??(f.driver?1.1:2.2)),
      a.z+dz*spec.reach,spec.radius);
  }
  // Cinematic blows without an authored volume use a line of contact
  // through the target at chest height. Knockback need not face the victim.
  const depth=(b.radius+(b.axle??0))*1.5;
  if(gap){dx=x/gap;dz=z/gap;}
  const start={x:b.x-dx*depth,y:b.y+b.height*.5,z:b.z-dz*depth};
  const d=trace(start,dx,0,dz,2*depth);
  return Number.isFinite(d)?{x:start.x+dx*d,y:start.y,z:start.z+dz*d}:null;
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
