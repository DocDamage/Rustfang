// Pearl Harbor Memorial Bridge. Paired stay fans, chambered girders, pier gallery and oval pylons.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam } from '../arena/boxes.js';
import { tube } from './freeway.js';

export function pearlHarborMesh({towers,yaw,anchors},detail){
  const q=createMeshBuilder(),u=Math.sin(yaw),v=Math.cos(yaw);
  const cement=0xc7c3b6,rim=0xf7eed5,shade=0x686972,blue=0x6187a3;
  const at=(x,z)=>(d,y,f=0)=>[x+v*d+u*f,y,z-u*d+v*f];
  function box(p,d,y,z,hx,h,hz,c){
    const [x,,a]=p(d,y,z);
    drawBeam(q,{x,z:a,hx,hz,yaw,y0:y,y1:y+h},c,'plain');
  }
  function drum(p,y,Y,r,l,c,cap=false){
    const n=detail?28:14;
    const a=(j,b)=>p(r*Math.cos(j*Math.PI*2/n),b,l*Math.sin(j*Math.PI*2/n));
    for(let j=0;j<n;j++){
      q.quad([a(j,y),a(j,Y),a(j+1,Y),a(j+1,y)],c,{shade:.94+.059*Math.sin(j*Math.PI*2/n)});
      if(cap)q.quad([p(0,Y),a(j+1,Y),a(j,Y),p(0,Y)],rim);
    }
  }
  for(const [i,[x,z,h]] of towers.entries()){
    const p=at(x,z);
    drum(p,.4,h,1.83,2.85,cement,true);
    drum(p,.15,3,2.09,3.1,shade);
    drum(p,2.98,3.27,2.13,3.12,rim);
    for(let y=5.76;y<h-.8;y+=3.74)drum(p,y,y+.081,1.843,2.862,0x8f9092);
    drum(p,h-.41,h,1.84,2.87,0xebe5d5);
    for(const side of [-1,1]){
      for(let j=0;j<8;j++){
        const y=h-15.88+j*1.48;
        const start=p(0,y,side*2.61);
        const end=anchors[i][(side===1?8:0)+j];
        box(at(end[0],end[2]),0,end[1]-.57,0,.31,.75,.56,cement);
        tube(q,start,end,.127,rim,detail?8:4);
        if(detail){
          const along=t=>start.map((a,k)=>a+(end[k]-a)*t);
          tube(q,start,along(.029),.241,shade,8,.184);
          tube(q,along(.022),along(.03),.189,blue,8);
          tube(q,along(.968),end,.195,shade,8,.28);
        }
      }
      if(detail){
        box(p,side*1.86,3.4,0,.18,17,.08,blue);
        box(p,side*1.87,3.43,0,.2,.31,.48,0xbbeaff);
      }
    }
    if(i%3!==1)continue;
    box(p,0,-6,0,39,7.21,7.7,0x666973);
    box(p,0,.64,0,39.15,.7,7.85,0xc6bfac);
    box(p,0,15.89,0,33.38,2.66,2.08,0xa9a699);
    for(const side of [-1,1]){
      for(const d of [10.2,21.6]){
        box(p,side*d,1.31,0,1.63,16.52,2.04,0xada99d);
        box(p,side*d,1.34,0,1.84,1.1,2.25,shade);
      }
      const path=side*3.25;
      box(p,0,14.75,path,32.38,.43,1.31,shade);
      if(detail){
        for(let d=-32;d<=32;d+=2)tube(q,p(d,15,path*1.36),p(d,16.3,path*1.36),.049,rim,4);
        for(let y of [15.67,16.26])tube(q,p(-32,y,path*1.36),p(32,y,path*1.36),.044,rim,4);
      }
      // Variable-depth soffit and continuous fascia on each side of the central span.
      const edge=(f,d,k)=>p(d,23.11+k-Math.max(0,f-17)*(side*(i<3?-1:1)>0?.032:0),side*f);
      for(let j=0;j<8;j++){
        const a=j*9.82,b=a+9.82,drop=s=>1+4.42*(1-s/78.56)**2;
        for(const d of [-32.91,-2.07,2.07,32.91]){
          q.quad([edge(a,d,0),edge(b,d,0),edge(b,d,-drop(b)),edge(a,d,-drop(a))],0xbab5a7);
          if(detail)q.quad([edge(a,d,0),edge(b,d,0),edge(b,d,-.26),edge(a,d,-.26)],blue);
        }
        for(const d of [-32.91,2.07]){
          q.quad([edge(a,d,-drop(a)),edge(b,d,-drop(b)),edge(b,d+30.84,-drop(b)),edge(a,d+30.84,-drop(a))],
            0x706d69);
        }
      }
    }
  }
  return q.build();
}
