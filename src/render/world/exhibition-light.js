// The original room-light slots also serve the two public spaces. Keep the boxes just inside
// the exterior wall so the lanterns do not illuminate the street or the facade across it.
export function indoorLight(s){
  const box=(x,z,u,v,y0,y1,yaw)=>({x0:x-u,x1:x+u,y0,y1,z0:z-v,z1:z+v,yaw});
  if(s.church){
    const {frame:{angle,u0,v0},floor,eave}=s.church;
    const c=Math.cos(angle),t=Math.sin(angle),u=u0+16.9,v=v0+11.4;
    return box(c*u-t*v,t*u+c*v,16.27,10.92,floor-.05,eave,-angle);
  }
  if(s.hall){
    const {frame:{x,z,yaw},hx,hz,floor}=s.hall;
    return box(x,z,hx-.38,hz-.38,floor-.05,s.roof-.2,yaw);
  }
  return null;
}
