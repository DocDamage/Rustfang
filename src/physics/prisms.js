// Exact plan-view footprint collision, including concavities and courtyards.
export function inRing(ring,x,z) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [ax,az]=ring[i],[bx,bz]=ring[j];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
}
export const inPolygon=(rings,x,z)=>inRing(rings[0],x,z)&&!rings.slice(1).some(r=>inRing(r,x,z));

export function nearestEdge(rings,x,z,nx=null,nz=null) {
  let best=null,d2=Infinity;
  for(const ring of rings)for(let i=1;i<ring.length;i++){
    const [ax,az]=ring[i-1],[bx,bz]=ring[i],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz;
    if(l2<1e-12)continue;
    const l=Math.sqrt(l2),mx=(ax+bx)/2,mz=(az+bz)/2;
    let ex=dz/l,ez=-dx/l;
    if(inPolygon(rings,mx+ex*.001,mz+ez*.001)){ex=-ex;ez=-ez;}
    if(nx!==null&&ex*nx+ez*nz<.8)continue;
    const t=((x-ax)*dx+(z-az)*dz)/l2,k=Math.max(0,Math.min(1,t));
    const px=ax+k*dx,pz=az+k*dz,d=(x-px)**2+(z-pz)**2;
    if(d<d2){d2=d;best={x:px,z:pz,nx:ex,nz:ez,t,length:l,gap:(x-ax)*ex+(z-az)*ez};}
  }
  return best&&{...best,distance:Math.sqrt(d2)};
}
export const prismCovers=(s,x,z,pad=0)=>inPolygon(s.rings,x,z)||
  (pad>0&&(nearestEdge(s.rings,x,z)?.distance??Infinity)<=pad);

export function prismRay(s,ax,ay,az,bx,by,bz) {
  const dx=bx-ax,dy=by-ay,dz=bz-az;
  let lo=0,hi=1;
  if(Math.abs(dy)<1e-9){if(ay<s.minY||ay>s.maxY)return 2;}
  else {
    const a=(s.minY-ay)/dy,b=(s.maxY-ay)/dy;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>hi)return 2;
  }
  if(s.roofProfile){
    const p=s.roofProfile,u=ax*p.nx+az*p.nz,du=dx*p.nx+dz*p.nz;
    for(const [k,m] of [[(p.ridge-p.eave)/(p.mid-p.min),p.min],
      [-(p.ridge-p.eave)/(p.max-p.mid),p.max]]){
      const f=ay-p.eave-k*(u-m),df=dy-k*du;
      if(Math.abs(df)<1e-9){if(f>0)return 2;}
      else if(df>0)hi=Math.min(hi,-f/df);else lo=Math.max(lo,-f/df);
      if(lo>hi)return 2;
    }
  }
  if(inPolygon(s.rings,ax+lo*dx,az+lo*dz))return lo;
  let best=2;
  for(const ring of s.rings)for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[u,v]=ring[i],ex=u-x,ez=v-z;
    const den=dx*ez-dz*ex;
    if(Math.abs(den)<1e-10)continue;
    const t=((x-ax)*ez-(z-az)*ex)/den;
    const k=((x-ax)*dz-(z-az)*dx)/den;
    if(t>=lo&&t<=hi&&k>=0&&k<=1)best=Math.min(best,t);
  }
  return best;
}
