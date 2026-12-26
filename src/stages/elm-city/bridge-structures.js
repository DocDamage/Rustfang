// Section geometry derived from the mapped bridge boundary and the already verified deck profile.
import { addBlock } from '../../physics/colliders.js';
export function bridgeFrame(b){
  const sections=[];
  for(let i=1;i<b.length-1;i+=3){
    const offsets=[];
    for(let k=1;k<b.outline.length;k++){
      const [x,z]=b.outline[k-1],[u,v]=b.outline[k];
      const a=(x-b.a[0])*b.dx+(z-b.a[1])*b.dz,c=(u-b.a[0])*b.dx+(v-b.a[1])*b.dz;
      if((a>i)===(c>i)||Math.abs(c-a)<.001)continue;
      const t=(i-a)/(c-a),px=x+(u-x)*t,pz=z+(v-z)*t;
      offsets.push((px-b.a[0])*b.dz-(pz-b.a[1])*b.dx);
    }
    if(offsets.length<2)continue;
    offsets.sort((a,c)=>a-c);
    const f=(i+36)/(b.length+72)*(b.heights.length-1),j=Math.floor(f);
    const y=b.heights[j]*(1-f+j)+b.heights[j+1]*(f-j);
    sections.push({s:i,y,left:offsets[0],right:offsets.at(-1)});
  }
  return sections;
}
export function bridgePoint(b,s,t,y){
  return [b.a[0]+b.dx*s+b.dz*t,y,b.a[1]+b.dz*s-b.dx*t];
}
export function bridgeStructures(plan){
  plan.bridgeWorks=plan.geo.bridges.map(b=>{
    const sections=bridgeFrame(b);
    const towers=b.name.includes('Tomlinson')?[.29,.55]:[];
    // Guardrails use actual deck limits; they keep cars away from the deck edge.
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],c=sections[i];
      for(const side of ['left','right']){
        const p=bridgePoint(b,a.s,a[side],a.y),q=bridgePoint(b,c.s,c[side],c.y);
        const length=Math.hypot(q[0]-p[0],q[2]-p[2]);
        addBlock(plan.colliders,{x:(p[0]+q[0])/2,z:(p[2]+q[2])/2,hx:.18,hz:length/2,
          y0:Math.min(a.y,c.y)-.1,y1:Math.max(a.y,c.y)+1.05,yaw:Math.atan2(q[0]-p[0],q[2]-p[2])});
      }
    }
    for(const t of towers){
      const a=sections[Math.round(t*(sections.length-1))];
      for(const side of ['left','right']){
        const [x,y,z]=bridgePoint(b,a.s,a[side],a.y);
        addBlock(plan.colliders,{x,z,hx:.9,hz:.9,y0:y,y1:y+38});
      }
    }
    return {b,sections,towers,x:(b.a[0]+b.b[0])/2,z:(b.a[1]+b.b[1])/2};
  });
}
