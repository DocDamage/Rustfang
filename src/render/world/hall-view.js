// SOM Beinecke public hall. Marble is painted with pale mineral veins outside and backlit amber inside.
import { framed } from '../arena/boxes.js';
import { bookTower, exhibitionStairRails } from './hall-stacks.js';

const STONE=0xbab5a9,DARK=0x383334,STEEL=0x8c8173,GLASS=0x34434c;
function marble(q,at,w,h,columns,inside,detail){
  const tone=inside?[0xe7bc77,0xebc68d,0xe3ae68,0xf0cf97]:[0xe7ecee,0xf1f4f5,0xe4e8e9,0xeff0f3];
  const bevel=inside?[0x846b58,0xa58a6b,0x725749,0xbfa483]:[0xb4b1ae,0xd7d3cd,0x8f9094,0xc3c0b9];
  const pitch=w/columns,rise=h/5;
  for(let i=0;i<columns;i++)for(let j=0;j<5;j++){
    const u=(i+.5)*pitch-w/2,y=(j+.5)*rise,key=i*23+j*53+columns;
    const x=pitch/2,z=rise/2,X=x-.2,Z=z-.2;
    const p=(a,b,d)=>at(u+a,y+b,d);
    const corners=(a,b,d)=>[p(-a,-b,d),p(a,-b,d),p(a,b,d),p(-a,b,d)];
    const outer=corners(x,z,.39),rim=corners(X,Z,.043),pane=corners(X-.045,Z-.045,0);
    q.quad(detail?pane:rim,tone[key%4]);
    if(detail&&!inside){
      // Shadow cast across the stone by the projecting granite cross.
      q.quad([p(-X+.06,Z-.06,.007),p(X-.06,Z-.06,.007),
        p(-X+.28,Z-.67,.007),p(-X+.06,-Z+.15,.007)],0xc4c5c7);
    }
    for(let n=0;n<4;n++){
      const m=(n+1)%4;
      q.quad([outer[n],outer[m],rim[m],rim[n]],bevel[n]);
      if(detail)q.quad([rim[n],rim[m],pane[m],pane[n]],inside?0x624837:0x8a8681);
    }
    if(!detail)continue;
    for(let k=0;k<2;k++){
      const d=Math.sin(key*1.29+k*3)*.41;
      const vein=(t,b)=>p((t-.5)*(2*X-.12),d+.46*(t-.5)+.08*Math.sin(t*11+key)+b,.012);
      const ink=inside?0xdca86d:0xd6d1c9;
      for(let a=0;a<5;a++){
        const t=a/5,T=(a+1)/5;
        q.quad([vein(t,0),vein(T,0),vein(T,.027),vein(t,.055)],ink);
      }
    }
  }
}
function enclosure(q,s,detail){
  const {hx,hz,frame,deck,soffit}=s.hall,at=framed(frame);
  for(const sign of [-1,1])for(const long of [true,false]){
    const width=2*(long?hx:hz),height=s.roof-deck-.85;
    const p=(x,y,d)=>long?at(x*sign,y,sign*(hz+d)):at(sign*(hx+d),y,-x*sign);
    const face=(a,b,d,c)=>q.quad([p(-width/2,a,d),p(width/2,a,d),p(width/2,b,d),p(-width/2,b,d)],c);
    face(deck-.03,s.roof,-.42,STONE);
    face(deck+height,s.roof,0,STONE);
    face(soffit,deck,0,0xaaa699);
    for(const interior of [true,false]){
      const f=(x,y,d)=>p(x,deck+y,interior?-.466-d:d-.39);
      marble(q,f,width,height,long?15:10,interior,detail);
    }
    // Folded pyramidal fascia below the grille.
    for(let i=0,n=long?15:10;i<n;i++){
      const a=i*width/n-width/2,b=a+width/n,m=(a+b)/2;
      const A=p(a,soffit,.011),B=p(b,soffit,.011),C=p(m,deck,.12);
      q.quad([A,B,C,C],0xe0ddd6);
      q.quad([A,C,p(a,deck,.012),p(a,deck,.012)],0x959298);
      q.quad([B,p(b,deck,.012),C,C],0xb1afb5);
    }
  }
}
function curtain(q,w){
  const at=framed(w),side=w.hx<w.hz,span=side?w.hz:w.hx;
  const p=(x,y,d)=>side?at(d,y,x):at(x,y,d);
  const panel=(l,r,b,t,d,c)=>q.quad([p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d)],c);
  for(const sign of [-1,1]){
    const n=Math.round(span*2/2.48);
    for(let i=0;i<n;i++){
      const a=2*span*i/n-span,b=a+2*span/n;
      panel(a,b,w.y0,w.y1,.075*sign,i%3===0?0x384e56:GLASS);
      panel(a,a+.058,w.y0,w.y1,.092*sign,DARK);
      panel(a,b,w.y1-.14,w.y1,.095*sign,DARK);
      panel(a,b,w.y0,w.y0+.13,.095*sign,STEEL);
      q.quad([p(a+.12,w.y0+.2,.08*sign),p(a+.22,w.y0+.2,.08*sign),
        p(b-.22,w.y1-.23,.08*sign),p(b-.35,w.y1-.23,.08*sign)],0x52666b);
    }
  }
}
function entryFrame(q,hall){
  // The stationary frame around the revolving door leaves a clear playable opening.
  const p=framed(hall.frame),{floor,gz,portal,soffit}=hall;
  for(const sign of [-1,1]){
    const point=(t,h)=>p(sign*(portal+.24*Math.cos(t)),h,gz+1.08*Math.sin(t));
    for(let i=0;i<16;i++){
      const a=(i/16-.5)*Math.PI,b=a+Math.PI/16;
      q.quad([point(a,floor),point(b,floor),point(b,soffit),point(a,soffit)],DARK);
      const trim=(t,y)=>p(portal*Math.cos(t),y,gz+portal*Math.sin(t)*sign);
      const t=a+Math.PI/2,v=b+Math.PI/2;
      q.quad([trim(t,soffit-.16),trim(v,soffit-.16),trim(v,soffit),trim(t,soffit)],STEEL);
    }
  }
}
function exhibitCase(q,w){
  const p=framed(w),{hx:x,hz:z,y0:a,y1:b}=w;
  for(const sign of [-1,1]){
    for(const [lo,hi,c] of [[a,a+.12,DARK],[a+.12,b-.32,0x734b38],[b-.32,b,0x799194]]){
      q.quad([p(-x,lo,z*sign),p(x,lo,z*sign),p(x,hi,z*sign),p(-x,hi,z*sign)],c);
      q.quad([p(x*sign,lo,-z),p(x*sign,lo,z),p(x*sign,hi,z),p(x*sign,hi,-z)],c);
    }
    for(const t of [-x,0,x]){
      const v=(z+.01)*sign;
      q.quad([p(t-.024,b-.32,v),p(t+.024,b-.32,v),p(t+.024,b,v),p(t-.024,b,v)],DARK);
    }
  }
  q.quad([p(-x,b,z),p(x,b,z),p(x,b,-z),p(-x,b,-z)],0xbbc7be);
}
function element(q,w,detail){
  const at=framed(w),{hx:x,hz:z,y0:a,y1:b,kind}=w;
  if(kind==='case')return exhibitCase(q,w);
  if(kind==='books')return bookTower(q,w,detail);
  const color=kind==='rail'?DARK:kind==='stair'?0xd2cbbb:kind==='paving'?0xc5bcab:STONE;
  const small=kind==='pier'?.46:1,big=kind==='pier'?1.36:1;
  const grid=kind==='paving'||kind==='balcony',n=grid?Math.ceil(x*1.45):1,m=grid?Math.ceil(z*1.45):1;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const p=(u,v)=>at(x*small*(u*2/n-1),b,z*small*(v*2/m-1));
    q.quad([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],color,{shade:1-.025*((i*31+j*19)%4)});
  }
  if(kind==='balcony'||kind==='stair'){
    q.quad([at(-x,a,-z),at(x,a,-z),at(x,a,z),at(-x,a,z)],0xaba394);
  }
  for(const sign of [-1,1]){
    for(const along of [true,false]){
      const half=along?x:z;
      const p=(u,y,k)=>along?at(u*k,y,z*sign*k):at(x*sign*k,y,u*k);
      const strip=(l,r,lo,hi,L,H,tone)=>q.quad([p(l,lo,L),p(r,lo,L),p(r,hi,H),p(l,hi,H)],tone);
      if(kind==='rail'&&half>.1){
        const posts=Math.max(1,Math.round(half*2/1.45));
        for(let i=0;i<=posts;i++){
          const l=half*(2*i/posts-1);
          strip(l-.022,l+.022,a,b,1,1,DARK);
        }
        strip(-half,half,b-.06,b,1,1,DARK);
        strip(-half,half,a+.28,a+.304,1,1,STEEL);
      }else strip(-half,half,a,b,big,small,kind==='stair'?0xaa9c81:color);
    }
  }
}
export function hallMesh(q,s,detail=true){
  const h=s.hall;
  enclosure(q,s,detail);
  for(const wall of h.walls)if(wall.kind==='glass')curtain(q,wall);
  for(const f of h.furniture)element(q,f,detail);
  entryFrame(q,h);
  exhibitionStairRails(q,h);
  const at=framed(h.frame),top=s.roof-.46;
  for(let x=0;x<15;x++)for(let z=0;z<10;z++){
    const p=(u,v,d)=>at(h.hx*(2*u/15-1),top-d,h.hz*(2*v/10-1));
    const cell=(a,d,c)=>q.quad([p(x+a,z+a,d),p(x+1-a,z+a,d),p(x+1-a,z+1-a,d),p(x+a,z+1-a,d)],c);
    cell(0,0,STONE);cell(.075,.022,0x8f816a);cell(.09,.04,0xe3d7b6);
  }
}
