// HABS CT-3-1, sheets 1–2. Dimensions in metres in the registered church frame.
// Each window is located on the corresponding elevation, independent of footprint segmentation.
const BRICK=0x994e40, RED=0xb4664d, INK=0x472f31, SASH=0xf3ecd9, SHADE=0xb7b4aa, GLASS=0x304555;
const {PI,cos,sin}=Math;
function plane(q,p){
  // x increases to the viewer's left. y is above the sanctuary floor. d is projection.
  const rect=(a,b,l,h,d,color)=>q.quad([p(a,l,d),p(a,h,d),p(b,h,d),p(b,l,d)],color);
  const block=(a,b,l,h,d,color,back=0)=>{
    rect(a,b,l,h,d,color);
    for(const x of [a,b])q.quad([p(x,l,back),p(x,h,back),p(x,h,d),p(x,l,d)],color,{shade:.75});
    for(const y of [l,h])q.quad([p(a,y,back),p(b,y,back),p(b,y,d),p(a,y,d)],color,{shade:y===l?.55:1});
  };
  const arc=(y,r,R,d,color,start=0,end=PI,n=16)=>{
    const pt=(t,w)=>p(w*cos(t),y+w*sin(t),d);
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      if(r===0)q.quad([pt(a,0),pt(b,R),pt(a,R),pt(a,R)],color);
      else q.quad([pt(a,r),pt(b,r),pt(b,R),pt(a,R)],color);
    }
  };
  const bar=(x,y,X,Y,width,d,color)=>{
    const k=width*.5/Math.hypot(X-x,Y-y),u=(y-Y)*k,v=(X-x)*k;
    q.quad([p(x-u,y-v,d),p(x+u,y+v,d),p(X+u,Y+v,d),p(X-u,Y-v,d)],color);
  };
  return {rect,block,arc,bar};
}
function windowBay(q,p,detail,inside=false,big=false,upperOnly=false){
  const {rect,block,arc,bar}=plane(q,p),glass=inside?0xd9e4df:GLASS;
  for(const upper of upperOnly?[true]:[false,true]){
    const low=upper?5.95:1.17,high=upper?8.54:3.85;
    if(!inside){
      rect(-.98,.98,low-.11,high+.08,.012,INK);
      if(upper){
        const r=big?1.95:1.46;
        arc(high,r-.14,r+.22,.024,INK);
        arc(high,r-.09,r+.22,.052,RED);
        block(-.105,.105,high+r-.2,high+r+.34,.12,BRICK);
        for(const side of [-1,1]){
          const x=side*r;
          block(x-.24,x+.24,high-.12,high+.04,.08,RED);
        }
      }else block(-.98,.98,high+.06,high+.29,.08,RED);
    }
    rect(-.91,.91,low,high,.04,SASH);
    rect(-.805,.805,low+.09,high-.07,.055,glass);
    block(-1,1,low-.1,low+.015,.18,inside?SASH:SHADE);
    if(upper){
      arc(high,0,.95,.07,SASH);
      arc(high,0,.805,.08,glass);
      if(detail)for(let i=-2;i<=2;i++){
        const x=i*.29,h=high+Math.sqrt(.805**2-x*x);
        for(const sign of [-1,1])bar(x+.145*sign,high,x,h,.032,.112,SASH);
      }
    }
    if(!detail)continue;
    rect(-.78,.78,low+.12,(low+high)/2,.07,inside?0xb4cccd:0x23313d);
    for(let i=1;i<6;i++){
      const y=low+(high-low)*i/6,w=i===3?.048:.018;
      rect(-.82,.82,y-w,y+w,.094,SASH);
    }
    for(let i=1;i<5;i++){
      const x=(i-2.5)*.323;
      rect(x-.018,x+.018,low+.06,high,.099,SASH);
    }
  }
}
function portal(q,p,center,detail){
  const {rect,block,arc,bar}=plane(q,p),w=center?1.21:.96,h=center?3.4:3.14;
  arc(h,0,w+.23,.038,INK);
  arc(h,0,w+.13,.064,SASH);
  arc(h,0,w,.078,GLASS);
  arc(h,.37*w,.415*w,.085,SASH);
  for(let i=1;i<10;i++){
    const t=i*PI/10;
    bar(0,h,cos(t)*w,h+sin(t)*w,.035,.094,SASH);
  }
  block(-w-.14,w+.14,h,h+.1,.14,SASH);
  for(const side of [-1,1]){
    const x=side*(w+.08);
    block(x-.07,x+.07,0,h,.14,SASH);
    if(center)for(const k of [1.52,1.94]){
      const t=side*k;
      block(t-.115,t+.115,0,4.66,.24,SASH);
      for(const y of [0,4.49])block(t-.175,t+.175,y,y+.22,.3,SHADE);
    }
  }
  if(center){
    block(-2.18,2.18,4.71,5.03,.34,SHADE);
    block(-2.27,2.27,5.02,5.15,.43,SASH);
  }else{
    rect(-w,w,0,h,.055,SASH);
    rect(-.014,.014,0,h,.067,INK);
    if(detail)for(const x of [-.69,-.25,.25,.69]){
      for(const [a,b] of [[.18,1.25],[1.39,1.72],[1.85,2.72],[2.81,3.02]]){
        rect(x-.16,x+.16,a,b,.068,SHADE);
        rect(x-.126,x+.126,a+.034,b-.034,.082,SASH);
      }
    }
    for(const x of [-.09,.09])block(x-.027,x+.027,1.25,1.5,.15,0x61422e);
  }
  // Three black iron lanterns above the fanlights.
  const y=center?5.2:4.68;
  block(-.15,.15,y,y+.44,.27,INK);
  block(-.2,.2,y+.43,y+.51,.31,INK);
  rect(-.11,.11,y+.07,y+.4,.28,0xffdb96);
}
function pediment(q,at,height,detail){
  const p=(x,y,d)=>at(34.57+d,11.35+x,y),{block,bar}=plane(q,p);
  block(-7.81,7.81,height-1.26,height-.3,.32,SHADE,-1.1);
  block(-7.91,7.91,height-1.26,height-1.08,.39,SASH,-1.1);
  block(-8.03,8.03,height-.36,height,.49,SASH,-1.1);
  const top=height+3.91;
  const left=p(-7.95,height,.12),right=p(7.95,height,.12),peak=p(0,top,.12);
  q.quad([left,peak,right,right],0xe4dccd);
  for(const side of [-1,1]){
    const x=side*7.95;
    q.quad([p(x,height,.12),p(0,top,.12),p(0,top,-1.2),p(x,height,-1.2)],0x605c56);
    bar(x,height,0,top,.64,.2,SHADE);
    bar(x,height+.17,0,top+.17,.27,.48,SASH);
    if(detail)for(let i=0;i<21;i++){
      const t=(i+.5)/21,v=x*t,h=top+(height-top)*t;
      block(v-.09,v+.09,h-.28,h-.08,.38,SASH,.12);
      block(v-.09,v+.09,height-.56,height-.35,.46,SASH,.32);
    }
  }
}
export function unitedElevation(q,s,at,detail){
  const {floor,eave,edges}=s.church,height=eave-floor;
  for(const {a,b,y0,y1} of edges){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const p=(t,y,d)=>[a[0]+dx*t+dz*d/len,y,a[1]+dz*t-dx*d/len];
    const skin=(l,h,d,c)=>q.quad([p(0,l,d),p(0,h,d),p(1,h,d),p(1,l,d)],c);
    skin(y0,y1,.307,BRICK);
    if(y0<floor)skin(y0,floor,.329,SHADE);
    skin(eave-.36,eave,.34,SASH);
    skin(eave-.47,eave-.36,.334,INK);
    // Mortar lines stop at the physical portal, including the two split front edges.
    if(detail)for(let y=floor+.105;y<eave-.48;y+=.105){
      if(y>y0)skin(y,y+.009,.314,0xad6551);
    }
  }
  const local=(u,v,y)=>at(u,v,y+floor);
  for(const [v,u] of [[1.81,30.18],[20.72,30.48]]){
    windowBay(q,(x,y,d)=>local(u+.34+d,v+x,y),detail,false,true);
  }
  // Rear corner windows flank the projected west apse, on separate CT wall planes.
  for(const [v,u] of [[3.04,1.52],[20.77,2.13]]){
    windowBay(q,(x,y,d)=>local(u-.34-d,v-x,y),detail,false,true);
    if(detail)windowBay(q,(x,y,d)=>local(u+.31+d,v+x,y),true,true);
  }
  for(const side of [-1,1])for(const u of [4.96,9.49,14.02,18.55,23.08,27.61]){
    const wall=side===1?22.86:(u<12.5?.61:0);
    windowBay(q,(x,y,d)=>local(u-side*x,wall+side*(.34+d),y),detail);
    if(detail)windowBay(q,(x,y,d)=>local(u+side*x,wall-side*(.31+d),y),true,true);
  }
  for(const v of [6.38,11.4,16.42]){
    const p=(x,y,d)=>local(33.69+.0258*(v+x-11.28)+.336+d,v+x,y);
    windowBay(q,p,detail,false,v===11.4,true);
    portal(q,p,v===11.4,detail);
  }
  pediment(q,local,height,detail);
}
