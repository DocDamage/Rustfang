import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam } from '../arena/boxes.js';

export function tube(q,a,b,r,c,n=6,end=r){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],w=Math.hypot(dx,dz),len=Math.hypot(w,dy);
  if(len<.001)return;
  const u=w?dz/w:1,v=w?-dx/w:0;
  const pt=(p,rad,t)=>{
    const x=rad*Math.cos(t*Math.PI*2/n),y=rad*Math.sin(t*Math.PI*2/n);
    return [p[0]+u*x+v*y*dy/len,p[1]+w*y/len,p[2]+v*x-u*y*dy/len];
  };
  for(let i=0;i<n;i++){
    q.quad([pt(a,r,i),pt(a,r,i+1),pt(b,end,i+1),pt(b,end,i)],c,{shade:.94+.056*Math.cos(i*2*Math.PI/n)});
  }
}
const steel=0x626872,warm=0xffcd66,white=0xf6f1d7;
function lamp(q,s,d,detail){
  const a=s.at(.5,d,.96),b=s.at(.5,d,10.46),end=s.at(.5,d-Math.sign(d)*2.52,11.06);
  tube(q,a,b,.11,steel,6,.066);
  tube(q,b,end,.075,steel,4);
  if(detail){
    tube(q,a,s.at(.5,d,1.83),.147,0x969a9f);
    tube(q,s.at(.5,d,9.68),s.at(.5,d-Math.sign(d)*1.56,10.84),.036,steel,4);
  }
  const [x,y,z]=end;
  drawBeam(q,{x,z,yaw:s.yaw,hx:.54,hz:.19,y0:y-.08,y1:y+.11},steel,'plain');
  drawBeam(q,{x,z,yaw:s.yaw,hx:.44,hz:.164,y0:y-.151,y1:y-.08},white,'plain');
}
function pavement(q,s,detail){
  const {len,width:w,way:{lanes,main},meters,rails}=s;
  const left=s.prev,right=s.next;
  // Shared cross-sections are mitred once, so neighbouring facets agree on the seam in a bend.
  function rim(t,d,k){
    const end=t===0?s.a:s.b,other=t===0?left:right;
    const m=other?1+other.u*s.u+other.v*s.v:1;
    const r=other?Math.min(w,other.width):w,x=d*r/w;
    return [end[0]+x*(s.v+(other?.v??0))/m,end[2]+k,end[1]-x*(s.u+(other?.u??0))/m];
  }
  function at(t,d,k){
    const a=rim(0,d,k),b=rim(1,d,k);
    return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
  }
  const strip=(a,b,h,k,c,t=0,r=1)=>q.quad([at(t,a,h),at(r,a,h),at(r,b,k),at(t,b,k)],c);
  const lane=Math.min(3.65,(w*2-1.41)/lanes);
  const cross=s.laneWidths??Array(lanes).fill(lane),edge=cross.reduce((a,b)=>a+b,0)*.5;
  const mark=i=>cross.slice(0,i).reduce((a,b)=>a+b,0)-edge;
  const raised=s.bridge;
  const kind=s.way.kind;
  const tar=kind?(kind==='rail'?0x655950:kind==='closed'?0x797056:0x91877a):raised?0x8d8984:main?0x535259:0x53555b;
  strip(-w,w,0,0,tar);
  strip(w,-w,-.98,-.98,0x44414a);
  if(kind==='rail'){
    for(const offset of w>5?[-2.1,2.1]:[0]){
      for(let j=.7-meters%.7;j<len;j+=.7)strip(offset-1.24,offset+1.24,.035,.035,0x3e3027,j/len,Math.min(1,(j+.23)/len));
      for(const k of [-.718,.718])strip(offset+k-.07,offset+k+.07,.105,.105,0xc2bcb5);
    }
  }
  const cycle=12.192,phase=meters%cycle;
  for(let i=1;i<lanes;i++){
    const a=mark(i);
    for(let j=-phase;j<len;j+=cycle){
      const lo=Math.max(0,j),hi=Math.min(len,j+3.048);
      if(hi>lo)strip(a-.09,a+.09,.029,.029,white,lo/len,hi/len);
    }
  }
  for(const side of [1,-1]){
    const d=w*side;
    strip(d,d,-.98,0,0x918d84);
    if(!s.open&&!kind){
      strip(edge*side,(edge+.179)*side,.023,.023,side===1?0xffc434:white);
      strip((edge+.248)*side,d,.009,.009,raised?0x827f7a:0x464950);
    }
    if(rails.includes(side)){
      strip(d-.58*side,d-.367*side,.01,.33,0x8c8c88);
      strip(d-.367*side,d-.27*side,.33,.95,0xbbb5a4);
      strip(d-.27*side,d,.95,.95,0xe2d8bc);
      strip(d,d,0,.95,0x979284);
      if(detail){
        strip(d-side*.61,d-side*.72,.021,.021,0x302f35);
        if(s.j%3===0)strip(d-side*.35,d-side*.32,.65,.768,side===1?warm:white,.27,.327);
        strip(d+.016*side,d+.016*side,-.78,-.21,0x646977);
        if(s.j%7===2&&!s.bridge&&!s.lowClearance)lamp(q,s,d-side*.14,detail);
      }
    }
    if(detail&&s.h>7){
      const a=d*.64;
      strip(a,a,-.92,-1.53,0x52565e);
      strip(a-.28,a+.28,-1.53,-1.53,0x333b4a);
    }
  }
  if(detail){
    if(s.j%9===0)strip(-w,w,.017,.017,0x33323b,.01,.034);
    for(let i=0;!kind&&i<lanes;i++){
      const c=mark(i)+cross[i]*.5;
      for(const a of [c-.83,c+.83])strip(a-.21,a+.21,.011,.011,raised?0x85817d:0x4f5056);
    }
  }
}
export function freewayMesh(sections,detail){
  const q=createMeshBuilder();
  for(const s of sections){
    pavement(q,s,detail);
    for(const p of s.supports){
      drawBeam(q,p,0x9b9992,'panel',4);
      drawBeam(q,{...p,hx:Math.min(s.half*.49,4.1),hz:1.3,y0:p.y1-1.02,y1:p.y1+.18},0xb9b2a2,'panel',4);
      if(detail)drawBeam(q,{...p,hx:1.32,hz:1.31,y1:p.y0+1.35},0x777574,'panel',4);
    }
  }
  return q.build();
}
