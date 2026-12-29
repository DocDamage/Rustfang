// The first two RFP strips contain horizontal cross sections of the body and head.
// Interpolate the scanned surface at a particular height, including asymmetric hair and outerwear.
export function section(rows,first,y) {
  let a=first*200;
  const end=a+22*200;
  while (a<end && rows[a+201]>y) a+=200;
  const t=Math.max(0,Math.min(1,(rows[a+1]-y)/Math.max(.0001,rows[a+1]-rows[a+201])));
  const at=i=>rows[a+i]+(rows[a+200+i]-rows[a+i])*t;
  const points=Array.from({length:24},(_,i)=>[at(i*8),at(i*8+2)]);
  const xs=points.map(p=>p[0]), zs=points.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),back=Math.min(...zs),front=Math.max(...zs);
  function depth(x) {
    const u=Math.max(left+.0001,Math.min(right-.0001,x));
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<24;i++) {
      const [x1,z1]=points[i], [x2,z2]=points[(i+1)%24];
      if ((x1>u)===(x2>u)) continue;
      const v=z1+(z2-z1)*(u-x1)/(x2-x1);
      lo=Math.min(lo,v);
      hi=Math.max(hi,v);
    }
    return lo<=hi?[lo,hi]:[back,front];
  }
  return {points,left,right,front,back,x:(left+right)/2,z:(back+front)/2,depth};
}

export function headSeat(rows,head) {
  const h=head.h, y=head.top-h*.31;
  const band=section(rows,24,y);
  const eyes=section(rows,24,head.top-h*.46);
  const {x,z}=band;
  // Enclose the actual cross-sections under the crown with a few millimeters of clearance.
  let rx=Math.max(.057,(band.right-band.left)*.51),rz=Math.max(.074,(band.front-band.back)*.51);
  const points=[];
  for(let i=0;i<=8;i++) points.push(...section(rows,24,y+h*i*.035).points);
  for (const [u,v] of points) {
    rx=Math.max(rx,Math.abs(u-x));
    rz=Math.max(rz,Math.abs(v-z));
  }
  const padding=Math.min(1.15,Math.max(1,...points.map(([u,v])=>Math.hypot((u-x)/rx,(v-z)/rz))));
  return {x,y,z,rx:rx*padding+.004,rz:rz*padding+.004,h,eyes};
}
