import {drawBeam} from '../arena/boxes.js';
import {enamel,details} from './rio-fronts.js';
import {tube} from './freeway.js';
const paint=[0xe77649,0xf2be37,0x419e9e,0x88c85a,0x497dab,0xdd655f,0xf5993a,0xc47ea3,
  0xeedcae,0x42bcb3,0xf6d75c,0x83bddd,0xcd4939,0x8ea447,0xe69473,0x9475b5];
const brick=[0xb66043,0xc36c51,0xc98056,0xad573e],cream=0xf4ebd1,slate=0x304853,ink=0x233139;
const shop=[0x148669,0xe24628,0x376dad,0xf7be30];
function fittings(q,s,near){
  if(!s.tank)return;
  const {x,z,radius:r}=s.tank,y=s.roof;
  const pipe=(a,b,r,c,n=8,end=r)=>tube(q,a,b,r,c,n,end);
  pipe([x,y,z],[x,y+1.19,z],r*.85,0x234f94,10,r);
  pipe([x,y+1.19,z],[x,y+1.35,z],r*1.06,0x5986ba,10,.01);
  if(!near)return;
  for(const j of [.24,.46,.72,1.12])pipe([x,y+j,z],[x,y+j+.052,z],r*(.91+j*.15),0x183a68,10);
  pipe([x+r,y,z],[x+r,y+1.47,z],.044,cream);
  pipe([x+r,y+1.47,z],[x+.32,y+1.47,z],.044,cream);
  if(s.id%2){
    pipe([x-.95,y,z],[x-.95,y+2.7,z],.038,slate);
    for(let j=0;j<5;j++)pipe([x-1.42+j*.05,y+2.16+j*.11,z],[x-.48-j*.05,y+2.16+j*.11,z],.022,ink,4);
  }else{
    pipe([x-1,y,z],[x-1,y+1.34,z],.048,ink);
    pipe([x-1,y+1.32,z],[x-1.22,y+1.5,z+.1],.075,cream,12,.58);
    pipe([x-1.22,y+1.5,z+.1],[x-1,y+1.32,z],.55,0xcac7ba,12,.03);
    pipe([x-1,y+1.32,z],[x-1.6,y+1.65,z+.22],.034,ink);
  }
}
export function communityHouse(q,s,near,roof){
  if(s.room&&near){
    const {ceiling,y,boxes}=s.room;
    roof(q,s.polygons[0],y,0xc8a57f);
    roof(q,s.polygons[0],ceiling,cream);
    for(const b of boxes){
      if(!b.wedge){drawBeam(q,b,b.color,'plain',8);continue;}
      const c=Math.cos(b.yaw),t=Math.sin(b.yaw);
      const pt=(u,v)=>[b.x+c*u*b.hx+t*v*b.hz,v>0?b.y1:b.y0,b.z-t*u*b.hx+c*v*b.hz];
      q.quad([pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)],b.color);
    }
    if(s.roof-ceiling<2){roof(q,s.polygons[0],s.roof,slate);fittings(q,s,near);return;}
    s={...s,base:ceiling,terrain:()=>ceiling};
  }
  const ring=s.polygons[0][0],height=s.roof-s.base;
  const seed=Math.imul(s.id,1597334677)>>>0;
  const mural=s.community===29||s.community===35||s.community===36;
  const raw=!mural&&seed%10<4;
  const wall=raw?brick[seed%4]:paint[(seed>>>4)%paint.length];
  const slab=seed%3?0xbcb7a6:0x9c9488;
  roof(q,s.polygons[0],s.roof,slab);
  fittings(q,s,near);
  let direction=0,longest=0,front=0;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[a,b]=ring[i],d=Math.hypot(a-x,b-z);
    direction+=x*b-a*z;
    if(d>longest){longest=d;front=i;}
  }
  const sign=direction>0?1:-1;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[a,b]=ring[i],len=Math.hypot(a-x,b-z);
    if(len<.05)continue;
    const dx=(a-x)/len,dz=(b-z)/len,face=seed+i*971;
    const pt=(u,h,d=0)=>[x+dx*u+sign*dz*d,s.base+h,z+dz*u-sign*dx*d];
    const panel=(l,r,y,t,d,color)=>q.quad([pt(l,y,d),pt(r,y,d),pt(r,t,d),pt(l,t,d)],color);
    const shelf=(l,r,y,d,color)=>q.quad([pt(l,y),pt(r,y),pt(r,y,d),pt(l,y,d)],color);
    panel(0,len,0,height,0,wall);
    if(!near){
      if(len>2.5)panel(.5,len-.5,height*.66,height*.86,.03,slate);
      continue;
    }
    if(len<1.8)continue;
    if(len>10){
      const plots=Math.max(2,Math.round(len/5.5));
      for(let k=0;k<plots;k++){
        const l=k*len/plots,r=(k+1)*len/plots,painted=(k+face)%3!==0;
        panel(l,r,0,height,.01,painted?paint[(face+k*7)%16]:brick[(face+k)%4]);
        if(near)panel(l,l+.13,0,height,.07,slab);
      }
    }
    if(mural&&len>3&&len<14){
      const col=paint[(seed+i*5)%16];
      q.quad([pt(0,0,.015),pt(.42*len,0,.015),pt(len,height,.015),pt(.61*len,height,.015)],col);
    }
    const street=near?s.terrain(x+dx*len*.5,z+dz*len*.5)-s.base:0;
    if(near&&len>2.4){
      panel(.12,.208,0,height,.117,0xd2ccc1);
      for(let j=1;j<height;j+=2.3)panel(.09,.24,j,j+.06,.14,ink);
      panel(0,len,street,street+.31,.048,0x886e5c);
    }
    const floors=Math.max(1,Math.min(9,Math.round(height/3.04))),rise=height/floors;
    const bays=Math.min(10,Math.max(1,Math.floor(len/3))),w=len/bays;
    if(near&&raw&&len<11){
      for(let j=1;j<height/.31;j++)panel(0,len,j*.31,j*.31+.018,.019,0xda9974);
      for(let j=0;j<=bays;j++)panel(Math.max(0,w*j-.095),Math.min(len,w*j+.095),0,height,.03,slab);
    }
    for(let j=0;j<floors;j++){
      const y=j*rise,top=y+rise;
      if(near||j===floors-1)panel(0,len,top-.155,top,.05,slab);
      if(!near&&j< floors-3)continue;
      for(let k=0;k<bays;k++){
        const m=w*(k+.5),r=Math.min(.83,w*.31),l=m-r,t=m+r;
        const entry=near?Math.max(0,Math.min(height-2.66,s.terrain(x+dx*m,z+dz*m)-s.base)):0;
        const ground=j===Math.max(0,Math.floor((entry+.36)/rise));
        if(near&&top<entry+.6)continue;
        const store=near&&ground&&(face+k)%4===1&&w>2.4;
        if(store){
          const hue=shop[(face>>>2)%4],y=entry,top=y+2.9;
          const board=(l,r,...args)=>panel(k*w+l,k*w+r,...args);
          board(.18,w-.18,y,top-.57,.086,ink);
          for(let n=0;n<6;n++){
            const u=k*w+.07+n*(w-.14)/6,v=u+(w-.14)/6;
            q.quad([pt(u,top-.63),pt(v,top-.63),pt(v,top-.98,.85),pt(u,top-.98,.85)],n%2?hue:cream);
            panel(u,v,top-1.13,top-.98,.85,n%2?hue:cream);
            panel(u+.05,v-.05,y+.86,y+1.07,.31,paint[(n+seed)%16]);
          }
          board(.12,w-.12,top-.62,top-.085,.113,hue);
          enamel(panel,m,top-.316,w-.32,-sign,face+k);
          board(.12,w-.12,y,y+.83,.38,hue);
          shelf(k*w+.1,(k+1)*w-.1,y+.83,.44,cream);continue;
        }
        const door=ground&&k%3===0&&len>2.4;
        const sill=door?entry:y+rise*.32,head=door?entry+2.24:y+rise*.77;
        if(near)panel(l-.085,t+.085,sill-.04,head+.09,.045,cream);
        panel(l,t,sill,head,.067,door?0x593e34:face%5?slate:0x6296ac);
        if(!near)continue;
        panel(m-.03,m+.03,sill,head,.092,cream);
        panel(l,t,head-.28,head-.238,.092,cream);
        if(door){
          for(let n=1;n<7;n++)panel(l,t,sill+n*.26,sill+n*.26+.024,.11,ink);
          shelf(l-.15,t+.15,sill+.125,.37,slab);
          panel(l-.15,t+.15,sill-.15,sill+.125,.37,slab);
          panel(t-.16,t-.09,sill+.91,sill+1.19,.14,cream);
        }else if(k===0||k%3===1)details(q,panel,pt,m,sill-.43,w,face+j+k);
        if(j>0&&k===0&&(face+j)%3===0){
          const depth=.59;
          shelf(.07,w-.07,y+.15,depth,slab);
          panel(.07,w-.07,y,y+.16,depth,cream);
          for(let u=.1;u<w;u+=.32)panel(u,u+.033,y+.13,y+1,depth,ink);
          panel(.07,w-.07,y+.94,y+1.01,depth,slate);
          panel(.08,w-.08,y+1.65,y+1.671,depth,ink);
          for(let n=0;n<4;n++){
            const u=.12+n*(w-.24)/4;
            panel(u,u+(w-.24)/5,y+.98+.115*(n%3),y+1.67,depth+.02,paint[(seed+n*3)%16]);
          }
        }
      }
    }
    if(near&&front===i){
      for(const k of [.15,len-.15])tube(q,pt(k,height-.3),pt(k,height+1.19),.052,ink,4);
      if(face%3===0){
        const w=Math.min(len-.22,4);
        for(let k=0;k<9;k++){
          const l=.11+w*k/9,r=l+w/9,h=height+1.91+.06*(k%2);
          q.quad([pt(l,h),pt(r,h),pt(r,h+.44,-2),pt(l,h+.44,-2)],k%2?0xbecad1:0x87999d);
        }
        for(const k of [.16,w])tube(q,pt(k,height),pt(k,height+2),.061,ink,5);
      }
    }
  }
}
