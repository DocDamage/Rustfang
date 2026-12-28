// The hook and every visible link use these same end points and sag.
export function chainPath(ax,ay,az,bx,by,bz,sag,most,visit){
  const count=Math.max(1,Math.min(most,Math.round(Math.hypot(bx-ax,by-ay,bz-az))));
  let x=ax,y=ay,z=az;
  for(let i=1;i<=count;i++){
    const k=i/count,u=ax+(bx-ax)*k,v=ay+(by-ay)*k-Math.sin(k*Math.PI)*sag,w=az+(bz-az)*k;
    const hit=visit(x,y,z,u,v,w);
    if(hit)return hit;
    x=u;y=v;z=w;
  }
  return null;
}
export function towLinks({x,y,z,yaw},body,visit){
  return chainPath(x-Math.sin(yaw)*2.4,y+1.2,z-Math.cos(yaw)*2.4,
    body.x,body.y+1.6,body.z,.2,24,visit);
}
export function chainContact(world,f,t){
  const trace=world.armorRays?.get(t);
  if(!trace)return undefined;
  const {x,y,z}=f.body;
  return towLinks({x,y,z,yaw:f.yaw},t.body,(...ends)=>trace.capsule(...ends,.175));
}
