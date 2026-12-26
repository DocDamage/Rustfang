// A gable is the intersection of two sloping half-spaces over an unchanged footprint.
export function roofHeight(p,x,z){
  const u=x*p.nx+z*p.nz;
  const t=u<p.mid?(u-p.min)/(p.mid-p.min):(p.max-u)/(p.max-p.mid);
  return p.eave+(p.ridge-p.eave)*Math.max(0,Math.min(1,t));
}
export function roofSlope(p,x,z){
  const u=x*p.nx+z*p.nz;
  const k=u<p.mid?(p.ridge-p.eave)/(p.mid-p.min):-(p.ridge-p.eave)/(p.max-p.mid);
  return [k*p.nx,k*p.nz];
}
export function makeRoof(rings,eave,ridge,angle){
  const nx=-Math.sin(angle),nz=Math.cos(angle);
  const values=rings[0].map(([x,z])=>x*nx+z*nz),min=Math.min(...values),max=Math.max(...values);
  if(max-min<2||ridge-eave<1.3)return null;
  return {nx,nz,min,max,mid:(min+max)/2,eave,ridge};
}
