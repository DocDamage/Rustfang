import {inRing as inside} from '../../physics/prisms.js';
// Section geometry derived from the mapped bridge boundary and the already verified deck profile.
import { addBlock } from '../../physics/colliders.js';
import { GRAND_ROAD } from './bridges.js';
export function deckGrade(b,s){
  const f=(s+36)/(b.length+72)*(b.heights.length-1),j=Math.floor(f);
  return b.heights[j]*(1-f+j)+b.heights[j+1]*(f-j);
}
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
    const y=deckGrade(b,i);
    sections.push({s:i,y,left:offsets[0],right:offsets.at(-1)});
  }
  return sections;
}
export function bridgePoint(b,s,t,y){
  return [b.a[0]+b.dx*s+b.dz*t,y,b.a[1]+b.dz*s-b.dx*t];
}
export function bridgeStructures(plan){
  plan.bridgeWorks=plan.geo.bridges.map(b=>{
    const before=plan.colliders.list.length;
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
    if(b.name==='Grand Avenue Bridge'){
      // Rails separate the carriageway from the two outboard walks, including the fixed spans.
      const yaw=Math.atan2(b.dx,b.dz);
      for(const side of [-1,1])for(let i=0;i<b.length;i+=3){
        const end=Math.min(i+3,b.length),mid=(i+end)/2;
        const [x,y,z]=bridgePoint(b,mid,side*(GRAND_ROAD/2+.09),deckGrade(b,mid));
        addBlock(plan.colliders,{x,z,hx:.09,hz:(end-i)/2,y0:y-.2,y1:y+.88,yaw});
      }
      const [x,y,z]=bridgePoint(b,b.length/2,0,deckGrade(b,b.length/2));
      addBlock(plan.colliders,{x,z,hx:5.4,hz:2.5,y0:y+5.4,y1:y+5.8,yaw});
      addBlock(plan.colliders,{x,z,hx:2.35,hz:2.2,y0:y+5.8,y1:y+9.2,yaw});
    }
    for(const t of towers){
      const a=sections[Math.round(t*(sections.length-1))];
      for(const side of ['left','right']){
        const [x,y,z]=bridgePoint(b,a.s,a[side],a.y);
        addBlock(plan.colliders,{x,z,hx:.9,hz:.9,y0:y,y1:y+38});
      }
    }
    const work={collision:plan.colliders.list.slice(before),b,sections,towers,x:(b.a[0]+b.b[0])/2,z:(b.a[1]+b.b[1])/2};
    return work;
  });
  const land=plan.colliders.land,{heightAt,visualHeightAt,sourceHeight}=land;
  const fallen=(x,z)=>plan.bridgeWorks.some(w=>w.ruin?.down&&x>=w.b.minX&&x<=w.b.maxX&&z>=w.b.minZ&&z<=w.b.maxZ&&
    inside(w.b.outline,x,z));
  land.heightAt=(x,z)=>fallen(x,z)?sourceHeight(x,z):heightAt(x,z);
  land.visualHeightAt=(x,z)=>fallen(x,z)?sourceHeight(x,z):visualHeightAt(x,z);
}
