// HABS 1934 sanctuary sections show painted plaster, paneled galleries, wood pews and raised pulpit.
import { drawBlock, framed } from '../arena/boxes.js';
import { facade } from './facades.js';
import { TILE } from '../arena/arena-atlas.js';
import { roofHeight } from '../../physics/roof-profile.js';
const PALETTE={'pew-seat':0x98734f,'pew-back':0x9a7854,'pew-end':0x7d593a,platform:0x8f6547,
  pulpit:0x79543a,gallery:0xe0d1ae,rail:0xc5b18e,column:0xe1d9c3};
export function unitedChurchMesh(q,s,detail){
  const {walls,edges,furnishings,profile,eave,frame}=s.church;
  for(const w of walls){
    drawBlock(q,w,{hex:0xe0d3b4,top:0xc4bdad,size:4,band:false});
  }
  // Exterior brick and masonry fenestration; inner surfaces retain the plaster palette.
  for(const {a,b,y0,y1} of edges){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const nx=dz/len,nz=-dx/len;
    const A=[a[0]+nx*.31,a[1]+nz*.31],B=[b[0]+nx*.31,b[1]+nz*.31];
    facade(q,A,B,y0,y1,s,detail,1);
  }
  const ring=s.polygons[0][0];
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i];
    const u=a[0]*profile.nx+a[1]*profile.nz,v=b[0]*profile.nx+b[1]*profile.nz;
    const points=[a,b];if((u-profile.mid)*(v-profile.mid)<0){
      const t=(profile.mid-u)/(v-u);points.splice(1,0,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[X,Z]=points[j];
      q.quad([[x,eave,z],[X,eave,Z],[X,roofHeight(profile,X,Z),Z],[x,roofHeight(profile,x,z),z]],0x9a6250);
    }
  }
  for(const item of furnishings){
    if(item.kind==='portico-column'){
      const at=framed(item),y0=item.y0,y1=item.y1;
      const levels=[[y0,.56],[y0+.24,.56],[y0+.4,.44],[y1-.55,.38],[y1-.28,.55],[y1,.55]];
      const p=(t,y,r)=>at(Math.cos(t)*r,y,Math.sin(t)*r);
      for(let j=1;j<levels.length;j++)for(let i=0;i<16;i++){
        const [a,r]=levels[j-1],[b,R]=levels[j],t=i*Math.PI/8,v=(i+1)*Math.PI/8;
        q.quad([p(t,a,r),p(v,a,r),p(v,b,R),p(t,b,R)],0xe2d9c3);
      }
      continue;
    }
    drawBlock(q,item,{hex:PALETTE[item.kind],top:PALETTE[item.kind],band:false,tile:'plain',size:2});
    if(item.kind==='pew-end'||item.kind==='pulpit'){
      const at=framed(item);
      for(const sign of [-1,1])q.quad([at(sign*(item.hx+.012),item.y0+.12,-item.hz*.7),
        at(sign*(item.hx+.012),item.y0+.12,item.hz*.7),at(sign*(item.hx+.012),item.y1-.18,item.hz*.7),
        at(sign*(item.hx+.012),item.y1-.18,-item.hz*.7)],0x855e42,{uv:TILE.panel});
    }
  }
  // Historic coffered ceiling and painted plaster dome suggested by HABS section 4.
  const c=Math.cos(frame.angle),sn=Math.sin(frame.angle),at=(u,v,y)=>[
    (u+frame.u0)*c-(v+frame.v0)*sn,y,(u+frame.u0)*sn+(v+frame.v0)*c];
  // Projecting classical entablature and pediment over the central columned bay.
  const A=at(34.05,3.65,eave-.63),B=at(34.05,18.85,eave-.63);
  const C=at(34.05,11.25,eave+3.7);
  q.quad([A,B,C,C],0xded4bd);
  q.quad([at(34.08,3.45,eave-.86),at(34.08,19.05,eave-.86),
    at(34.08,19.05,eave-.4),at(34.08,3.45,eave-.4)],0xf1e7d2);
  const high=(u,v)=>eave-.4+2.3*Math.max(0,1-((u-16)/14)**2-((v-11.4)/10)**2);
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
    const u=3+i*2.1,v=1.4+j*2,p=(x,z)=>at(x,z,high(x,z));
    q.quad([p(u,v),p(u+2.1,v),p(u+2.1,v+2),p(u,v+2)],0xe2d7bd);
    const inset=(x,z)=>at(x,z,high(x,z)-.035);
    q.quad([inset(u+.13,v+.13),inset(u+1.97,v+.13),inset(u+1.97,v+1.87),
      inset(u+.13,v+1.87)],0xc6ba9e);
  }
}
