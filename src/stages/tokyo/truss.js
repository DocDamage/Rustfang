import {addBlock} from '../../physics/colliders.js';
import {suspension} from './bridge.js';

// Rendering and collision share brace endpoints. A stepped set of oriented
// boxes follows each sloping member in the game's upright collision system.
export function truss(set,o){
  const q={beam(a,b,r,color,mode,primary){
    if(mode===1)return;
    const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
    const length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
    const n=Math.max(1,Math.ceil(Math.min(length,Math.abs(dy))/Math.max(2,r*1.6)));
    const member={primary,n};
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,h=Math.abs(dy)/(2*n)+(length>0?r*.67:0);
      const s=addBlock(set,{x:x+dx*t,z:z+dz*t,hx:r,hz:length/(2*n)+r*.6,
        yaw,y0:y+dy*t-h,y1:y+dy*t+h,group:o.group});
      s.support=true;s.member=member;o.shapes.push(s);
    }
  }};
  if(o.tower)lattice(q,o);
  else suspension(q,o);
}
export function lattice(q,o){
  const {x,z,base,levels,decks,sides}=o,sky=sides>4;
  const steel=sky?0xc8def8:0xff5227,light=sky?0x92dfff:0xff9b45;
  const at=(i,y,r)=>[x+Math.cos((i+.5)*Math.PI*2/sides)*r,base+y,z+Math.sin((i+.5)*Math.PI*2/sides)*r];
  for(let j=1;j<levels.length;j++){
    const [y,r]=levels[j-1],[Y,R]=levels[j],n=Math.ceil((Y-y)/15);
    for(let k=0;k<n;k++){
      if(decks.some(([h,,d])=>y+(Y-y)*k/n<h+d*.42&&y+(Y-y)*(k+1)/n>h-d*.3))continue;
      const pt=(i,d)=>at(i,y+(Y-y)*(k+d)/n,r+(R-r)*(k+d)/n);
      const color=sky||j<4||k%4<2?steel:0xffeee4;
      for(let i=0;i<sides;i++){
        q.beam(pt(i,0),pt(i,1),1.45,color,0,[j,k,i]);
        q.beam(pt(i,0),pt(i+1,0),.63,color);
        for(const d of [0,1])q.beam(pt(i,d),pt(i+1,1-d),sky?.32:.55,color);
        if(i%3===0)q.beam(pt(i,.05),pt(i,.65),1.49,light,1);
      }
    }
  }
}
