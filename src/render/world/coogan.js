// Coogan Pavilion, A-frame after the 2015 reopening. Glazing, paint and plaque follow the
// New Haven Register photographs. The trim dimensions and standing seam spacing are estimates.
import { elevation } from './stonework.js';
import { lettering } from './york-type.js';
import { roofHeight } from '../../physics/roof-profile.js';

const chalk=0xf7f6e9,teal=0x72bd89,door=0x91dcd0,shadow=0x35465c,frame=0x1b2937,glass=0x436780;

function plaque(q,f,y){
  f.box(0,1.39,y+1.31,y+2.55,.084,chalk);
  lettering(q,f,0,y+2.252,.142,2.49,.183,'COOGAN PAVILION',frame);
  for(const [u,v,c] of [[-.07,1.71,glass],[.066,1.81,0x7dbb4a]]){
    const pt=i=>f.at(u+.61*Math.cos(i*Math.PI/8),y+v+.148*Math.sin(i*Math.PI/8),v===1.71?.11:.122);
    for(let i=0;i<8;i++)q.quad([pt(i),pt(i+1),pt(15-i),pt(16-i)],c);
  }
}

function portal(q,f,y,h,detail){
  const {at,rect,box}=f;
  const l=f.l/2,span=a=>l*(h-a)/(h-y),sill=y+2.49;
  const band=(a,b,d,color)=>{
    const r=span(a),t=span(b);
    q.quad([at(-r,a,d),at(r,a,d),at(t,b,d),at(-t,b,d)],color);
  };
  band(y-.24,sill,0,teal);
  band(h-.23,h,.01,glass);
  const head=h-.21;
  for(let v=sill;v<head;v+=1.71){
    band(v,Math.min(v+1.71,head),.029,v<sill+1.2?0x355068:v<sill+3?0x537484:0x89aebf);
    band(v,v+.092,.047,frame);
  }
  for(let i=-3;i<=3;i++){
    const u=i*.856;
    box(u,.042,sill,h-Math.abs(u)*(h-y)/l-.11,.074,frame);
  }
  for(const sign of [-1,1]){
    const u=.474*sign;
    box(u,.474,y-.12,sill,.095,door);
    rect(u-.36,u+.36,y+1.08,y+2.13,.123,frame);
    rect(u-.319,u+.319,y+1.12,y+2.08,.148,glass);
    box(sign*.11,.024,y+.876,y+1.18,.208,chalk,.108);
    box(sign*.055,.049,y-.07,sill,.112,teal);
    if(detail){
      box(sign*.48,.41,y+.056,y+.171,.142,0x95b7b3);
      rect(.175*sign,.73*sign,y+1.91,y+2.039,.183,0x67869b);
      box(sign*.331,.246,sill-.225,sill-.143,.159,0x759899);
    }
    for(let j=0;j<4;j++){
      const a=sign*(.99+j*.528),b=sign*(1.47+j*.528);
      rect(a,b,y+1.29,sill-.13,.038,j%2?glass:shadow);
      box(a,.024,y+1.24,sill,.054,door);
    }
    for(const [d1,d2,c] of [[.03,.3,shadow],[.3,.39,chalk]]){
      const p=(u,d)=>at(sign*u,y-.14,d),t=d=>at(0,h,d);
      q.quad([p(l,d1),p(l,d2),t(d2),t(d1)],c);
    }
    const p=(u,v)=>at(u*sign,v,.398);
    q.quad([p(l-.18,y-.14),p(l+.03,y-.14),p(.03,h),p(-.03,h)],chalk);
    if(detail){
      const a=sign*2.09;
      box(a,.115,sill-.144,sill-.026,.182,shadow);
      box(a,.083,sill-.176,sill-.104,.22,0xffdc92);
      for(let i=0;i<7;i++){
        const v=y+.163*i;
        rect(.978*sign,sign*(span(v)-.31),v,v+.017,.022,0x558e80);
      }
    }
  }
}

function roof(q,f,p,extent,width,detail,central){
  const {at}=f;
  const offset=([x,,z])=>p.mid-x*p.nx-z*p.nz;
  const mid=offset(at(0,0));
  for(const k of [-1,1]){
    const color=k<0?0x7594aa:0x54718e;
    const point=(x,d,t)=>at(x,p.ridge-(p.ridge-p.eave)*d/(p.max-p.mid)+t,mid+k*d);
    const strip=(a,b,start,end,t,c)=>{
      const pts=[point(a,start,t),point(b,start,t),point(b,end,t),point(a,end,t)];
      q.quad(k<0?pts:pts.reverse(),c);
    };
    strip(-extent,extent,0,width,0,color);
    strip(-extent,extent,0,.11,.055,chalk);
    if(!central)strip(-extent,extent,width-.13,width,.022,chalk);
    if(detail)for(let u=-extent+.16;u<extent-.02;u+=.532){
      strip(u,u+.043,.12,width,.043,k>0?0x425770:0x95afbd);
    }
  }
}

export function cooganFront(q,s,detail){
  if(!s.coogan)return false;
  const r=s.coogan,[wing,peak]=s.shapes.map(a=>a.roofProfile);
  const y=s.base,h=peak.ridge;
  const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  const A=mid(r[12],r[13]),B=mid(r[0],r[1]),C=mid(r[7],r[8]),D=mid(r[19],r[20]);
  const hall=elevation(q,A,B,-1);
  roof(q,hall,wing,hall.l/2+.17,7.68,detail,false);
  const entry=elevation(q,C,D,-1);
  roof(q,entry,peak,entry.l/2+.37,4.85,detail,true);
  for(const [a,b] of [[8,7],[20,19]])portal(q,elevation(q,r[a],r[b],-1),y,h,detail);
  const ring=s.polygons[0][0];
  for(let i=1;i<ring.length;i++){
    const a=ring[i],b=ring[i-1],face=elevation(q,a,b,-1);
    const {at,l,box,rect}=face;
    const height=u=>{
      const [x,,z]=at(u,y);
      return roofHeight(wing,x,z);
    };
    const end=a===r[1]||a===r[13],p=l/2;
    const color=end?0x578e86:l<4?shadow:teal;
    for(const [lo,hi] of [[-p,0],[0,p]]){
      q.quad([at(lo,y-.53),at(hi,y-.53),at(hi,height(hi)),at(lo,height(lo))],color);
    }
    box(0,p,y-.38,y+.111,.05,0x808880);
    if(l<4){
      if(l>1&&l<2.7){
        box(0,p-.029,y+1.67,y+2.97,.046,chalk);
        box(0,p-.081,y+1.76,y+2.91,.07,shadow);
        if(detail)for(let j=0;j<11;j++)box(0,p-.105,y+1.8+j*.099,y+1.864+j*.099,.118,0xaebbc9,.068);
      }
      continue;
    }
    if(end){
      for(const u of [-4.68,4.68]){
        box(u,.864,y+1.794,y+2.57,.062,frame);
        if(detail)for(let j=0;j<6;j++)box(u,.81,y+1.84+j*.11,y+1.9+j*.11,.106,shadow);
      }
      continue;
    }
    box(0,p+.044,y+2.988,y+3.126,.45,chalk);
    box(0,p,y+2.926,y+2.99,.19,shadow);
    if(detail){
      const u=a===r[12]||a===r[14]?p-1.24:1.24-p;
      box(u,.423,y+1.29,y+2.13,.069,frame);
      rect(u-.366,u+.366,y+1.35,y+2.066,.077,glass);
      box(u,.023,y+1.334,y+2.09,.09,shadow);
      box(-u,.065,y+.04,y+3.03,.097,door);
      for(let j=1;j<15;j++)rect(-p,p,y+j*.2,y+j*.2+.013,.012,0x629e8b);
    }
    if(a===r[12]||a===r[0])plaque(q,face,y);
  }
  return true;
}
