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
  // York Street passes beneath a hospital with hundreds of edges. Point-in-polygon per
  // candidate made a normal driving query quadratic. Resolve the winning edge only.
  let first,last,d2=Infinity,t,px,pz,length,normalX,normalZ;
  for(const ring of rings)for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
    if(l2<1e-12)continue;
    const u=((x-a[0])*dx+(z-a[1])*dz)/l2,k=Math.max(0,Math.min(1,u));
    const X=a[0]+k*dx,Z=a[1]+k*dz,d=(x-X)**2+(z-Z)**2;
    if(!(d<d2))continue;
    const l=Math.sqrt(l2);
    let ex=dz/l,ez=-dx/l;
    if(nx!==null){
      if(inward(rings,a,b,ex,ez)){ex=-ex;ez=-ez;}
      if(ex*nx+ez*nz<.8)continue;
    }
    first=a;last=b;d2=d;t=u;px=X;pz=Z;length=l;normalX=ex;normalZ=ez;
  }
  if(!first)return null;
  if(nx===null&&inward(rings,first,last,normalX,normalZ)){normalX=-normalX;normalZ=-normalZ;}
  return {x:px,z:pz,nx:normalX,nz:normalZ,t,length,distance:Math.sqrt(d2),
    gap:(x-first[0])*normalX+(z-first[1])*normalZ};
}
function inward(rings,a,b,nx,nz){
  return inPolygon(rings,(a[0]+b[0])/2+nx*.001,(a[1]+b[1])/2+nz*.001);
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
