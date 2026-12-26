// Brick, concrete parking decks and dark glass banding on the measured parcel edges.
import { elevation } from './stonework.js';
import { lettering } from './york-type.js';

const navy=0x153864,glass=0x37546a,ink=0x242634,limestone=0xd9c8ab,white=0xfff5dc,bronze=0x594941;
const entrances={
  1215533:{0:'YALE PHYSICIANS BUILDING',16:'YALE PHYSICIANS'},
  1215199:{21:'YALE HEALTH',14:'YALE HEALTH'},
  1185901:{59:'GRIMES CENTER',51:'GRIMES CENTER'},
  1215438:{23:'CONNECTICUT MENTAL HEALTH CENTER'},
};
function doors(q,f,label,lo,stone){
  const {box,l}=f,w=Math.min(l*.47,5.1),h=lo+3.11;
  box(0,w,lo-.27,h,.42,glass);
  for(let j=-4;j<=4;j++)box(w*j*.245,w*.008,lo-.04,h,.494,limestone,.41);
  box(0,w,h-.59,h-.51,.498,limestone,.41);
  for(const j of [-1,1])box(j*.139,.031,lo+.76,lo+1.42,.537,white,.48);
  box(0,w+.12,h,h+.92,1.5,stone?limestone:navy);
  box(0,w+.12,h+.92,h+1.04,1.55,bronze);
  lettering(q,f,0,h+.47,1.527,Math.min(w*1.81,label.length*.413),.353,label,stone?ink:white);
  box(0,w*.72,h-.054,h,1.396,white,.886);
}
function deck(f,lo,hi,detail){
  const {l,box,rect}=f,h=l/2,levels=Math.max(1,Math.round((hi-lo)/3.38));
  rect(-h,h,lo-.52,hi,.01,ink);
  for(let i=0;i<levels;i++){
    const y=hi-(hi-lo)*i/levels;
    box(0,h,y-1.46,y,.214,0xaba59a);
    if(detail){
      box(0,h,y-1.43,y-1.34,.251,0xe0d6bd,.2);
      for(let x=-h+.65;x<h-.47;x+=1.78)rect(x,x+.082,y-1.34,y,.234,0x928c84);
      for(let x=-h+1.7;x<h-1;x+=6.18)rect(x-.73,x+.73,y-1.78,y-1.7,.044,0xffdf98);
    }
  }
  for(let x=-h+.3;x<h;x+=5.77)box(x,.262,lo-.11,hi,.37,0xbfb7a2);
}
function gate(q,f,lo,hi,detail){
  const {l,at,box,rect}=f,x=l*.5-3.8,top=lo+3.46;
  const u=x-3.08,v=x+3.08,d=-2.38;
  deck(f,top,hi,detail);
  rect(-l*.5,u,lo-.66,top,.02,0xada79b);
  rect(v,l*.5,lo-.66,top,.02,0xada79b);
  rect(u,v,lo-.66,top,d,0x40434b);
  q.quad([at(u,top),at(v,top),at(v,top,d),at(u,top,d)],ink);
  for(const a of [u,v]){
    q.quad([at(a,lo-.66),at(a,top),at(a,top,d),at(a,lo-.66,d)],0x615c57);
    if(detail)box(a,.08,lo-.25,lo+1.66,.1,0xe4b551);
  }
  if(!detail)return;
  for(let i=0;i<21;i++)rect(u,v,lo+i*.16,lo+i*.16+.037,d+.01,0x242730);
  box(x,3.31,top,top+.86,.36,navy);
  lettering(q,f,x,top+.45,.384,5.61,.34,'HOWARD AVE GARAGE',white);
  for(let j=-7;j<=7;j++)box(x+.4*j,.2,top-.16,top,.19,j%2?ink:0xffd86a);
}
function garage(q,s,detail,triangles){
  const {soffit,wings}=s.george;
  const rings=s.polygons[0];
  for(const v of triangles(rings,s.roof)){
    q.quad([...v,v[2]],0x888785);
    const a=v.map(([x,,z])=>[x,soffit,z]);
    q.quad([...a,a[2]],0x5e5a59);
  }
  for(const r of [rings[0],...wings])for(let i=1;i<r.length;i++){
    const up=r===rings[0],f=elevation(q,r[i],r[i-1],-1);
    if(f.l>.003)deck(f,up?soffit:s.base,up?s.roof:soffit,detail);
  }
}
function facade(q,f,s,k,detail){
  const y=s.base,h=s.roof,{rect,box,l}=f,a=l/2;
  const lock=s.id===1215199,ypb=s.id===1215533,grimes=s.id===1185901,cmhc=s.id===1215438;
  const garage=ypb&&k>=20&&k<=23||lock&&(k<8||k>30);
  const wall=lock?0x524538:cmhc?0x9c5940:grimes?0x824533:0xae6044;
  const panel=lock?bronze:limestone;
  const title=entrances[s.id]?.[k];
  if(ypb&&k===20)return gate(q,f,y,h,detail);
  if(garage)deck(f,y,h,detail);
  else{
    rect(-a,a,y-1.41,h,0,wall);
    box(0,a,y-.71,y+.62,.105,panel);
    box(0,a,h-.51,h+.18,.197,panel);
    const n=Math.max(1,Math.round((h-y)/3.77)),dy=(h-y)/n;
    const bays=Math.max(1,Math.round(l/(lock?2.97:3.77))),w=l/bays;
    const atrium=ypb&&k<=3;
    if(l>1.46)for(let floor=0;floor<n;floor++){
      const b=y+floor*dy+.86,top=y+(floor+1)*dy-.73;
      const ribbon=lock||atrium||cmhc&&floor===0;
      if(ribbon)rect(-a,a,b,top,.069,ink);
      for(let j=0;j<bays;j++){
        const x=-a+(j+.5)*w,r=(ribbon?.472:.319)*w;
        if(!floor&&title&&Math.abs(x)<5.2)continue;
        const shade=(j+3*floor+k)%7===0?0x6c808c:glass;
        rect(x-r,x+r,b,top,.081,shade);
        if(!detail)continue;
        const metal=lock?0x8e8475:0xcfc7b2;
        box(x,r,b-.087,b+.035,.19,panel);
        box(x-r,.058,b,top,.126,metal);
        box(x+r,.058,b,top,.126,metal);
        rect(x-r,x+r,top-.446,top-.383,.109,metal);
        if(atrium||lock)box(x,.034,b,top,.123,metal);
        if(!ribbon)rect(x-r,x+r,top,top+.152,.04,bronze);
      }
      if(lock&&detail)for(let i=0;i<5;i++){
        const low=top+.126+i*.184;
        box(0,a,low,low+.042,.161,0x312d2b);
      }
    }
    if(atrium)for(let i=0;i<=bays;i++)box(-a+i*w,.094,y+.18,h,.34,0xc3c6bd);
    if(cmhc)box(0,a,h-2.26,h-1.94,.2,limestone);
    if(grimes&&l>7)box(0,a,h-.97,h-.66,.19,0x533930);
  }
  if(title&&detail)doors(q,f,title,y,cmhc||grimes);
}
export function medicalFront(q,s,detail,triangles){
  if(!s.clinic)return false;
  if(s.george)garage(q,s,detail,triangles);
  else for(const rings of s.polygons){
    for(const tri of triangles(rings,s.roof))q.quad([...tri,tri[2]],0x665f5b);
    for(const r of rings)for(let i=1;i<r.length;i++){
      const f=elevation(q,r[i],r[i-1],-1);
      if(f.l>.002)facade(q,f,s,i-1,detail);
    }
  }
  return true;
}
