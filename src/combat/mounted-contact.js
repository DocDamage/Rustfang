// Carry the move's authored contact centre with the chassis. Short chords
// along the yaw arc avoid testing a straight cut through the inside of a turn.
export function mountedContact(world,f,target,x,y,z,radius){
  const trace=world.armorRays?.get(target);
  if(!trace)return undefined;
  const b=f.body,p=f.strikeFrame??f.prev;
  if(!p||p.placement!==undefined&&p.placement!==f.placement)return trace.sphere(x,y,z,radius);
  const yaw=Math.atan2(Math.sin(p.yaw-f.yaw),Math.cos(p.yaw-f.yaw));
  const u=x-b.x,v=z-b.z;
  const count=Math.max(1,Math.ceil(Math.abs(yaw)/.24));
  let X=x,Y=y,Z=z;
  for(let i=1;i<=count;i++){
    const k=i/count,c=Math.cos(yaw*k),s=Math.sin(yaw*k);
    const ax=b.x+(p.x-b.x)*k+u*c+v*s,az=b.z+(p.z-b.z)*k+v*c-u*s,ay=y+(p.y-b.y)*k;
    const hit=trace.capsule(ax,ay,az,X,Y,Z,radius);
    if(hit)return hit;
    X=ax;Y=ay;Z=az;
  }
  return null;
}
