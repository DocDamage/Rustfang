// Riprap and riparian grass follow the same analytic stream as the vehicle flotation test.
import { createRng } from '../../core/rng.js';
const basalt=[0x576265,0x716c60,0x5b6260,0x6c7677,0x918971];
function rock(q,x,z,y,r,rng){
  const c=rng.pick(basalt),yaw=rng.range(0,6),h=r*rng.range(.43,.82),count=6;
  let prev,cap;
  const tip=[x,y+h,z];
  for(let i=0;i<=count;i++){
    const a=yaw+i*Math.PI*2/count,u=Math.cos(a)*r,v=Math.sin(a)*r*.73;
    const b=[x+u,y-.55*r-.33,z+v],t=[x+u*.65,y+h*(.67+.19*Math.cos(a*3)),z+v*.8];
    if(i){
      q.quad([prev,cap,t,b],c,{shade:i%2?.77:.9});
      q.quad([cap,tip,t,t],c,{shade:1.07});
    }
    prev=b;cap=t;
  }
}
function grass(q,x,z,y,rng){
  for(let n=0;n<8;n++){
    const a=n*2.4,h=rng.range(.53,1.45),c=Math.cos(a),s=Math.sin(a);
    const p=(u,up,v)=>[x+u*c-v*s,y+up,z+u*s+v*c];
    const tip=p(h*.85,h,0);
    q.quad([p(.2,-.44,.19),p(.2,-.44,-.19),tip,tip],n%2?0xb3a45f:0x7e934f);
  }
}
export function timberShore(q,group,land,detail){
  const {x,z,w,l}=group;
  if(z>570||z+l<123)return;
  const rng=createRng((x+742)*1171+z);
  for(const [i,a] of land.river.entries()){
    const b=land.river[i+1];
    if(!b||b[0]<x||a[0]>=x+w)continue;
    const slope=(b[1]-a[1])/(b[0]-a[0]);
    const mid=u=>a[1]+(u-a[0])*slope;
    const left=Math.max(x,a[0]),right=Math.min(x+w,b[0]);
    for(let u=left;u<right;u+=detail?3:6){
      const v=mid(u);
      const away=land.bridges.every(b=>Math.abs(b.x-u)>13);
      for(const side of [-1,1]){
        const dist=-land.stream(u,v)*Math.sqrt(1+slope*slope);
        const bank=v+side*dist;
        if(bank<z||bank>=z+l||!away)continue;
        const grade=land.visualHeightAt(u,bank);
        rock(q,u,bank,grade,rng.range(.76,2.3),rng);
        if(detail){
          const offshore=bank-side*rng.range(.2,2.6);
          rock(q,u+.89,offshore,-.27,rng.range(.61,1.64),rng);
          const reed=bank+side*rng.range(1,7);
          grass(q,u,reed,land.visualHeightAt(u,reed),rng);
        }
      }
    }
  }
}
