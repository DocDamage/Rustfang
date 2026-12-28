// Entry time on the vertical capsule used by gapTo. Check the cylinder
// and both spherical ends, keeping the first contact before the wall.
export function sweepTarget(from,x,y,z,b,radius){
  const u=from.x-b.x,v=from.y-b.y,w=from.z-b.z;
  const r=b.radius+radius;
  const height=Math.max(0,-v,v-b.height);
  if(u*u+w*w+height*height<=r*r)return 0;
  let t=Infinity;
  function entry(a,d,c){
    if(a===0||d>=0||d*d<a*c)return Infinity;
    return (-d-Math.sqrt(d*d-a*c))/a;
  }
  const a=x*x+z*z,d=u*x+w*z,c=u*u+w*w-r*r;
  const side=entry(a,d,c);
  if(side>=0&&v+side*y>=0&&v+side*y<=b.height)t=side;
  for(const h of [v,v-b.height]){
    const cap=entry(a+y*y,d+h*y,c+h*h);
    if(cap>=0)t=Math.min(t,cap);
  }
  return t;
}
