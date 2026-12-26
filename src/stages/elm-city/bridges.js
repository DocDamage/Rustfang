// Driveable bridge deck profile on the source mapped outline and measured road axis.
// Lidar's maximum surface includes overhead steelwork; use the derived lower grade envelope instead.
import { inRing } from '../../physics/prisms.js';

// Pin spacing and roadway between wheel guards per the city engineer's account reproduced by Yale.
export const GRAND_SWING=210*.3048, GRAND_ROAD=34*.3048;

// The rooftop, steelwork and deck return one combined lidar surface. At Grand Avenue the raw
// envelope climbs 3.8 m onto the control house. Interpolate the rigid span between the rest piers.
function roadwayProfile(b,length){
  if(b.name!=='Grand Avenue Bridge')return b.heights;
  const pin=GRAND_SWING/2,step=(length+72)/(b.heights.length-1);
  const first=Math.round(((length+72)/2-pin)/step),last=b.heights.length-1-first;
  return b.heights.map((h,i)=>i<=first||i>=last?h:
    b.heights[first]+(b.heights[last]-b.heights[first])*(i-first)/(last-first));
}

export function prepareBridges(records){
  return records.map(b=>{
    const dx=b.b[0]-b.a[0],dz=b.b[1]-b.a[1],length=Math.hypot(dx,dz);
    return {...b,heights:roadwayProfile(b,length),dx:dx/length,dz:dz/length,length,
      minX:Math.min(...b.outline.map(p=>p[0]))-40,maxX:Math.max(...b.outline.map(p=>p[0]))+40,
      minZ:Math.min(...b.outline.map(p=>p[1]))-40,maxZ:Math.max(...b.outline.map(p=>p[1]))+40};
  });
}
export function bridgeAt(bridges,x,z){
  for(const b of bridges){
    if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)continue;
    const vx=x-b.a[0],vz=z-b.a[1],along=vx*b.dx+vz*b.dz,side=vx*b.dz-vz*b.dx;
    const approach=(along<0||along>b.length)&&along>=-36&&along<=b.length+36&&Math.abs(side)<5;
    if(!approach&&!inRing(b.outline,x,z))continue;
    const f=(along+36)/(b.length+72)*(b.heights.length-1);
    const i=Math.max(0,Math.min(b.heights.length-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));
    return {height:b.heights[i]*(1-t)+b.heights[i+1]*t,deck:!approach};
  }
  return null;
}
