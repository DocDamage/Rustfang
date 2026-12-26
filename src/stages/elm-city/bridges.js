// Driveable bridge deck profile on the source mapped outline and measured road axis.
// Lidar's maximum surface includes overhead steelwork; use the derived lower grade envelope instead.
import { inRing } from '../../physics/prisms.js';

export function prepareBridges(records){
  return records.map(b=>{
    const dx=b.b[0]-b.a[0],dz=b.b[1]-b.a[1],length=Math.hypot(dx,dz);
    return {...b,dx:dx/length,dz:dz/length,length,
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
