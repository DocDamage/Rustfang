// HABS 1934, sheet 4. Paneled gallery fronts, apse columns and the painted coffered dome.
import { framed } from '../arena/boxes.js';
import { unitedElevation } from './united-elevation.js';
import { roofHeight } from '../../physics/roof-profile.js';
const CREAM=0xefe3cb,WOOD=0x96674a,TRIM=0xbc9a70;
const PALETTE={'pew-seat':WOOD,'pew-back':0x885637,'pew-end':0xd8c6ab,platform:WOOD,
  pulpit:0x79543a,gallery:CREAM,rail:0xc5b18e,'gallery-tier':0xad8161,
  'stone-step':0xb4aea4,'gallery-step':WOOD,'pulpit-step':WOOD};
function column(q,item,detail){
  const at=framed(item),y0=item.y0,y1=item.y1,r=item.hx;
  const inset=r*.83,outer=r*1.28;
  const levels=[[y0,outer],[y0+.14,outer],[y0+.22,r],[y0+.28,r*1.07],
    [y0+.33,r],[y1-.42,inset],[y1-.36,r],[y1-.19,outer],[y1,outer]];
  const n=detail&&r>.2?48:12;
  const p=(i,y,r)=>{
    const t=i*2*Math.PI/n;
    return at(Math.cos(t)*r,y,Math.sin(t)*r);
  };
  for(let j=1;j<levels.length;j++)for(let i=0;i<n;i++){
    const [a,w]=levels[j-1],[b,W]=levels[j];
    const flute=j===5&&n===48,low=flute&&i%2===1?.956:1,high=flute&&i%2===0?.956:1;
    q.quad([p(i,a,w*low),p(i,b,W*low),p(i+1,b,W*high),p(i+1,a,w*high)],CREAM,
      {shade:flute&&i%2?.91:1});
  }
  if(item.kind!=='portico-column'||!detail)return;
  // Rolled Ionic capitals on the four front columns.
  for(const side of [-1,1]){
    const point=(i,t)=>at(r+.035,y1-.18+t*Math.sin(i),side*r*.92+t*Math.cos(i));
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=a+Math.PI/8;
      for(const [lo,hi,hex] of [[0,.07,CREAM],[.07,.13,0x97836c],[.13,.2,CREAM]]){
        if(!lo)q.quad([point(a,0),point(b,hi),point(a,hi),point(a,hi)],hex);
        else q.quad([point(a,lo),point(b,lo),point(b,hi),point(a,hi)],hex);
      }
    }
  }
}
function furnishing(q,item,detail){
  if(item.kind.endsWith('column'))return column(q,item,detail);
  const {hx:x,hz:z,y0:a,y1:b,kind}=item,at=framed(item),hex=PALETTE[kind];
  const panel=(l,r,y,h,d,c)=>q.quad([at(l,y,d),at(r,y,d),at(r,h,d),at(l,h,d)],c);
  q.quad([at(-x,b,-z),at(-x,b,z),at(x,b,z),at(x,b,-z)],hex);
  if(kind==='gallery')q.quad([at(-x,a,-z),at(x,a,-z),at(x,a,z),at(-x,a,z)],hex,{shade:.8});
  for(const sign of [-1,1]){
    const t=x*sign;
    q.quad([at(t,a,z),at(t,b,z),at(t,b,-z),at(t,a,-z)],hex,{shade:.73});
    panel(-x,x,a,b,z*sign,hex);
    if(!detail)continue;
    if(kind==='rail'||kind==='pew-end'){
      const n=kind==='rail'?16:1;
      for(let i=0;i<n;i++){
        const l=-x+2*x*i/n+.085,r=-x+2*x*(i+1)/n-.085;
        panel(l,r,a+.16,b-.18,sign*(z+.01),0x805436);
        panel(l+.038,r-.038,a+.21,b-.23,sign*(z+.018),CREAM);
      }
      panel(-x,x,b-.105,b,sign*(z+.014),0x805436);
    }
    if(kind.endsWith('step')||kind==='pew-back'){
      const width=kind==='stone-step'?.034:.046;
      q.quad([at(t*1.001,b-width,z),at(t*1.001,b,z),at(t*1.001,b,-z),at(t*1.001,b-width,-z)],
        kind==='stone-step'?0x71665e:TRIM);
    }
  }
  if(kind==='pulpit')for(const k of [-1,0,1]){
    const t=k*.58;
    q.quad([at(x+.01,a+.11,t-.25),at(x+.01,b-.1,t-.25),
      at(x+.01,b-.1,t+.25),at(x+.01,a+.11,t+.25)],TRIM);
    q.quad([at(x+.02,a+.18,t-.19),at(x+.02,b-.17,t-.19),
      at(x+.02,b-.17,t+.19),at(x+.02,a+.18,t+.19)],0x79442e);
  }
}
function cofferedCeiling(q,at,eave,detail){
  // Close the dome perimeter with the level plaster margins shown at the spring line.
  for(const [u,U,v,V] of [[1.8,3,.87,21.96],[28.2,29.9,.87,21.96],[3,28.2,.87,1.4],[3,28.2,21.4,21.96]]){
    const y=eave-.58;
    q.quad([at(u,v,y),at(U,v,y),at(U,V,y),at(u,V,y)],CREAM);
    for(const t of [v,V])q.quad([at(u,t,y),at(u,t,y-.21),at(U,t,y-.21),at(U,t,y)],TRIM);
    for(const t of [u,U])q.quad([at(t,v,y),at(t,V,y),at(t,V,y-.21),at(t,v,y-.21)],TRIM);
  }
  // Fit each inset to a bilinear patch to avoid the corners fighting the domed surface.
  const high=(u,v)=>eave-.58+2.36*Math.max(0,1-((u-15.6)/12.6)**2-((v-11.4)/10)**2);
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
    const u=3+i*2.1,v=1.4+j*2;
    const y00=high(u,v),y10=high(u+2.1,v),y01=high(u,v+2),y11=high(u+2.1,v+2);
    const inset=(f,h,color)=>{
      const p=(a,b)=>at(u+2.1*a,v+2*b,(1-b)*((1-a)*y00+a*y10)+b*((1-a)*y01+a*y11)-h);
      q.quad([p(f,f),p(1-f,f),p(1-f,1-f),p(f,1-f)],color);
    };
    inset(0,0,CREAM);
    if(detail){inset(.062,.033,0x8b745e);inset(.097,.065,0xd3c2a5);}
  }
}
function apse(q,at,y,floor,backing){
  // Carry the pilaster pairs into the two returns of the sanctuary entablature.
  for(const side of [-1,1]){
    const v=11.4+side*3.6;
    const p=(x,a,h)=>at(x,v+a*side,h);
    for(const [h,H,x,t,c] of [[0,.11,4.75,.35,TRIM],[.11,.38,4.66,.26,CREAM],[.38,.51,4.8,.4,TRIM]]){
      q.quad([p(x,-t,y+h),p(x,-t,y+H),p(x,t,y+H),p(x,t,y+h)],c);
      for(const k of [-t,t])q.quad([p(2,k,y+h),p(x,k,y+h),p(x,k,y+H),p(2,k,y+H)],c);
      q.quad([p(2,-t,y+h),p(x,-t,y+h),p(x,t,y+h),p(2,t,y+h)],c);
    }
  }
  // Curved painted backing follows the recessed pulpit end of sheet 3.
  for(let i=1;i<backing.length;i++){
    const v=backing[i-1],w=backing[i];
    const p=([x,z],h,k)=>at(x+k,z,h);
    for(const [a,b,k,c] of [[floor,y,0,0xd5c3aa],[floor,floor+.27,.04,TRIM],
      [floor+.27,floor+1.18,.02,CREAM],[floor+1.18,floor+1.29,.05,TRIM],[y-.17,y,.055,TRIM]]){
      q.quad([p(w,a,k),p(w,b,k),p(v,b,k),p(v,a,k)],c);
    }
  }
  // The arched wooden canopy spans the paired pilasters behind the raised pulpit (section A–A).
  for(const [r,h,lift,hex] of [[3.55,.21,0,0x987755],[3.75,.15,.21,CREAM],[3.93,.14,.36,TRIM]]){
    const p=(a,z)=>at(2.18+2.52*Math.sin(a),11.4+r*Math.cos(a),y+lift+z);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
      q.quad([p(a,0),p(a,h),p(b,h),p(b,0)],hex);
      q.quad([at(2.18,11.4,y+lift),p(a,0),p(b,0),p(b,0)],CREAM);
    }
  }
  for(let i=0;i<12;i++){
    const p=(a,b)=>at(2.18+2.52*Math.sin(a)*Math.cos(b),
      11.4+3.7*Math.cos(a)*Math.cos(b),y+.5+2*Math.sin(b));
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    for(let j=0;j<6;j++){
      const t=j*Math.PI/12,v=(j+1)*Math.PI/12;
      q.quad([p(a,t),p(a,v),p(b,v),p(b,t)],CREAM);
    }
  }
}
export function unitedChurchMesh(q,s,detail){
  const {walls,furnishings,profile,eave,frame}=s.church;
  const c=Math.cos(frame.angle),sn=Math.sin(frame.angle);
  const at=(u,v,y)=>[(u+frame.u0)*c-(v+frame.v0)*sn,y,(u+frame.u0)*sn+(v+frame.v0)*c];
  for(const w of walls){
    const p=framed(w),{hx:x,hz:z,y0:a,y1:b}=w;
    for(const sign of [-1,1]){
      const t=sign*x,v=sign*z;
      q.quad([p(t,a,v),p(t,b,v),p(t,b,-v),p(t,a,-v)],0xe0d3b4);
      q.quad([p(-t,a,v),p(t,a,v),p(t,b,v),p(-t,b,v)],0xbbad98);
    }
    q.quad([p(-x,a,-z),p(x,a,-z),p(x,a,z),p(-x,a,z)],0xa79a81);
  }
  unitedElevation(q,s,at,detail);
  const ring=s.polygons[0][0];
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i];
    const u=a[0]*profile.nx+a[1]*profile.nz,v=b[0]*profile.nx+b[1]*profile.nz;
    const points=[a,b];if((u-profile.mid)*(v-profile.mid)<0){
      const t=(profile.mid-u)/(v-u);points.splice(1,0,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[X,Z]=points[j];
      q.quad([[x,eave,z],[X,eave,Z],[X,roofHeight(profile,X,Z),Z],[x,roofHeight(profile,x,z),z]],0x994e40);
    }
  }
  for(const item of furnishings)furnishing(q,item,detail);
  cofferedCeiling(q,at,eave,detail);
  apse(q,at,eave-3.8,s.church.floor,s.church.apse);
}
