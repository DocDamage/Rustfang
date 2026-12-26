// Yorkside at 288 and Toad's at 300. Reference photographs from the restaurant, CTvisit,
// New Haven Register and the Yale Alumni Association. Depth and opening dimensions are estimated.
import { ShapeUtils,Vector2 } from 'three';
import { elevation,column } from './stonework.js';
import { facade } from './facades.js';
import { lettering } from './york-type.js';

const brick=0xa45743,milk=0xf4e6c9,iron=0x292636,teal=0x0d6858,copper=0x966443;
const red=0xbb3644,plum=0x712634,glass=0x365063,glow=0xffdb89,white=0xfff6db;

function panes(f,u,r,lo,hi,n,d,detail){
  f.rect(u-r,u+r,lo,hi,d,iron);
  const w=2*r/n;
  for(let j=0;j<n;j++){
    const a=u-r+w*j,b=a+w;
    f.rect(a+.035,b-.035,lo+.05,hi-.05,d+.021,j%2?glass:0x293e51);
    if(detail){
      f.rect(a+.046,b-.046,lo+.09,lo+.42,d+.035,j%2?0x43586b:0x435055);
      f.rect(a+.065,b-.065,hi-.27,hi-.08,d+.046,j%2?0x7e9395:0x687c84);
      f.rect(a,a+.043,lo,hi,d+.059,copper);
    }
  }
}
function doors(f,u,r,y,h,color,detail){
  f.rect(u-r,u+r,y-.21,h,.074,iron);
  for(const k of [-1,1]){
    const p=u+k*r/2,w=.45*r;
    f.box(p,w,y+.026,h-.04,.122,color);
    f.rect(p-w+.071,p+w-.071,y+.24,h-.14,.138,0x222737);
    if(!detail)continue;
    for(let i=1;i<5;i++)f.rect(p-w,p+w,y+i*.445,y+i*.445+.036,.146,color);
    f.box(p-k*.23,.021,y+.84,y+1.37,.225,glow,.138);
    f.rect(p-.022,p+.022,y+.24,h-.14,.151,color);
  }
}
function side(q,f,u,d,width,color,y,h){
  const point=(dir,x,t,p)=>f.at(u+p*dir*1.4,t,d+dir*x);
  for(const dir of [-1,1]){
    const face={at:(x,t,p)=>point(dir,x,t,p)};
    const r=width/2;
    q.quad([face.at(-r,y,.06),face.at(r,y,.06),face.at(r,h,.06),face.at(-r,h,.06)],color);
    if(color===milk){
      const say=(word,dy,w,h,c)=>lettering(q,face,0,y+dy,.085,w,h,word,c);
      say('YORKSIDE',1.79,width*.85,.31,iron);
      say('PIZZA',1.07,width*.79,.46,red);
      say('RESTAURANT',.59,width*.91,.178,teal);
      say('ICE CREAM',.19,width*.76,.149,glass);
    }else lettering(q,face,0,y+.23,.082,width*.8,.26,"TOAD'S",milk);
  }
}

function yorkside(q,f,y,top,detail){
  const {rect,box,at,l}=f,r=l/2;
  rect(-r,r,y-.5,top,0,teal);
  box(0,r,y-.3,y+.25,.13,milk);
  box(0,r,top-.21,top,.31,white);
  box(0,r,top-.34,top-.21,.218,milk);
  box(0,r,y+4.14,y+4.26,.17,milk);
  for(const p of [-r+.088,-r/3,r/3,r-.088])box(p,.096,y+4.18,top-.21,.126,milk);
  for(const p of [-r+.086,r-.086])box(p,.094,y-.23,top-.2,.18,milk);
  for(const [a,b,n] of [[-r+.21,1.62,5],[3.72,r-.21,1]]){
    panes(f,(a+b)/2,(b-a)/2,y+.65,y+2.79,n,.064,detail);
    box((a+b)/2,(b-a)/2,y+.5,y+.66,.19,milk);
    rect(a,b,y+.24,y+.47,.065,0x17463e);
  }
  doors(f,2.67,1.032,y,y+2.79,copper,detail);
  for(const p of [1.62,3.72])box(p,.06,y-.09,y+2.85,.182,milk);
  box(0,r-.28,y+3.41,y+4.057,.196,glow);
  box(0,r-.34,y+3.46,y+4.012,.215,plum);
  lettering(q,f,0,y+3.74,.24,l-1.21,.337,'YORKSIDE PIZZA & RESTAURANT',glow);
  const a=.2-r,b=r-.2;
  q.quad([at(a,y+2.94,1.24),at(b,y+2.94,1.24),at(b,y+3.43,.09),at(a,y+3.43,.09)],red);
  rect(a,b,y+2.71,y+2.945,1.242,red);
  for(const p of [a,b]){
    const corner=at(p,y+2.94,1.24);
    q.quad([at(p,y+2.94,.09),at(p,y+3.43,.09),corner,corner],plum);
  }
  box(0,.055,y+6,y+6.117,1.97,iron);
  box(0,.062,y+3.88,y+6.05,1.86,iron,.39);
  side(q,f,0,1.125,1.41,milk,y+3.89,y+5.99);
  if(!detail)return;
  for(const u of [-3.15,3.15])lettering(q,f,u,y+2.831,1.265,2.48,.134,'288 YORK STREET',milk);
  lettering(q,f,0,y+2.831,1.265,1.72,.134,'EST 1969',milk);
  for(const u of [-3.97,-2.49,-.884,.884,2.49,3.97]){
    box(u,.027,y+4.88,y+4.932,.682,teal);
    const [x,,z]=at(u,y,.65);
    column(q,x,z,.21,.054,y+4.62,y+4.89,0x368470);
    column(q,x,z,.17,.2,y+4.59,y+4.635,glow);
  }
  for(const u of [-r+.48,r-.48]){
    const [x,,z]=at(u,y,.55);
    column(q,x,z,.258,.331,y-.18,y+.48,0x564139,12);
    column(q,x,z,.318,.36,y+.455,y+.534,iron,12);
    column(q,x,z,.356,.23,y+.53,y+.87,0x4b763c,8);
    column(q,x,z,.237,.087,y+.86,y+1.11,0x719344,8);
  }
  for(let i=0;i<40;i++)box((i-19.5)*l/40,.06,top-.437,top-.281,.158,milk);
  lettering(q,f,-2.95,y+1.91,.163,1.13,.213,'PIZZA',0x7bbde9);
  lettering(q,f,.48,y+1.91,.163,.92,.212,'OPEN',0xff9376);
}

function barrel(q,f,a,b,y,d,detail){
  const {at,rect}=f;
  const arch=(u,theta,w)=>at(u,y+3.013+1.18*Math.sin(theta),d-1.18+1.18*Math.cos(theta)+w);
  for(let i=0;i<10;i++){
    const v=i*Math.PI/20,w=v+Math.PI/20;
    q.quad([arch(a,v,0),arch(b,v,0),arch(b,w,0),arch(a,w,0)],0x13986c);
    if(detail)for(let k=a+.34;k<b-.08;k+=1.16){
      q.quad([arch(k,v,.017),arch(k+.017,v,.017),arch(k+.017,w,.017),arch(k,w,.017)],0x197156);
    }
    for(const u of [a,b]){
      const p=at(u,y+3.013,d-1.18);
      q.quad([arch(u,v,0),arch(u,w,0),p,p],teal);
    }
  }
  rect(a,b,y+2.49,y+3.015,d,milk);
  q.quad([at(a,y+2.49,0),at(b,y+2.49,0),at(b,y+2.49,d),at(a,y+2.49,d)],milk);
}

function toads(q,f,y,top,detail){
  const {rect,box,at,l}=f,r=l/2;
  rect(-r,r,y-.6,top,0,brick);
  if(detail)for(let i=0;i<2000;i++){
    const u=(i*79%73)*.305-r+.08,h=y+4.22+(i*97%37)*.13;
    if(h>top-.15||i%4)continue;
    rect(u,u+.288,h,h+.117,.01,[0xb16859,0x914832,0xb6694e][i%3]);
  }
  box(0,r,top-.88,top-.64,.214,milk);
  box(0,r,top-.62,top-.49,.345,white);
  box(0,r,top-.092,top,.13,iron);
  for(const [u,radius,n] of [[-9.61,1.375,3],[-5.62,2.17,4],[-1.567,1.418,3],[2.58,2.23,4],[8.13,2.628,4]]){
    box(u,radius,y+4.68,top-1.45,.087,white);
    const step=2*radius/n;
    for(let k=0;k<n;k++){
      const a=u-radius+k*step,b=a+step;
      rect(a+.069,b-.068,y+4.79,top-2.11,.106,k%2?glass:iron);
      rect(a+.069,b-.068,top-1.99,top-1.55,.116,0x334754);
      if(detail)rect(a+.127,b-.124,top-2.34,top-2.13,.129,0x6f8d9d);
    }
    box(u,radius+.081,y+4.614,y+4.74,.216,milk);
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const u=s*(3.25+3.71*i);
      box(u,1.867,y-.47,y+.91,.096,0xb73935);
      panes(f,u,1.78,y+.92,y+2.6,3,.063,detail);
      if(detail){
        for(const k of [-1,0,1]){
          const x=u+k*1.187;
          const colors=[0x9b403b,0x337987,0xc47d3e,0x894953,0x5f506f,0x995352];
          const bg=colors[(k+1+i*3+(s>0?1:0))%6];
          rect(x-.319,x+.319,y+1.15,y+1.962,.115,milk);
          rect(x-.299,x+.299,y+1.181,y+1.932,.128,bg);
          const pt=(a,b)=>at(x+a,y+1.556+b,.144);
          for(let j=0;j<11;j++){
            const p=n=>pt(.181*Math.cos(n*.5712),.181*Math.sin(n*.5712));
            q.quad([p(j),p(j+1),pt(0,0),pt(0,0)],iron);
          }
          rect(x-.246,x+.246,y+1.821,y+1.868,.147,glow);
          rect(x-.227,x+.227,y+1.237,y+1.26,.147,white);
        }
      }
      box(u,1.84,y+.815,y+.927,.204,milk);
    }
    for(const x of [1.346,5.115,8.886,r-.152])box(s*x,.146,y-.2,y+2.68,.214,white);
    doors(f,s*10.033,1.038,y,y+2.55,teal,detail);
  }
  doors(f,0,1.206,y,y+2.58,teal,detail);
  barrel(q,f,-r,r,y,1.49,detail);
  for(const [u,str] of [[-6.385,'ROCK  HIP HOP  METAL  DANCE'],[6.385,'DANCE  REGGAE  BLUES  JAZZ  ROCK']])
    lettering(q,f,u,y+2.757,1.514,9.257,.268,str,teal);
  side(q,f,1.34,2.073,1.24,teal,y+2.5,y+3.77);
  side(q,f,-1.34,2.073,1.24,teal,y+2.5,y+3.77);
  for(let j=0;j<18;j++){
    const arc=i=>[1.421*Math.cos(i*Math.PI/18),y+3.64+1.421*Math.sin(i*Math.PI/18)];
    const [a,v]=arc(j),[b,w]=arc(j+1);
    q.quad([at(b,y+2.482,2.76),at(a,y+2.482,2.76),at(a,v,2.76),at(b,w,2.76)],milk,{shade:2.77});
    q.quad([at(a,v,2.76),at(b,w,2.76),at(b,w,0),at(a,v,0)],teal);
  }
  lettering(q,f,0,y+4.119,2.803,1.998,.384,"TOAD'S",teal);
  lettering(q,f,0,y+3.63,2.803,1.856,.34,'PLACE',teal);
  lettering(q,f,0,y+2.927,2.803,1.879,.208,'LIVE MUSIC',plum);
}

function shop(f,s,detail){
  const y=s.base,h=s.roof,r=f.l/2,n=Math.max(1,Math.round(f.l/5.64)),rug=s.york.kind==='rug';
  f.rect(-r,r,y-.44,h,0,rug?0x385940:0x895344);
  f.box(0,r,h-.235,h,.252,milk);
  for(let i=0;i<n;i++){
    const x=-r+(i+.5)*f.l/n,w=f.l/n/2;
    panes(f,x-.52,w-.73,y+.54,y+2.68,3,.065,detail);
    doors(f,x+w-.682,.557,y,y+2.75,iron,detail);
    f.box(x-w+.137,.137,y-.14,y+2.87,.245,milk);
    f.box(x,w-.058,y+2.715,y+3.362,.266,rug?plum:0x51423d);
    f.box(x,w-.046,y+3.347,y+3.473,.327,copper);
    if(h-y>6)panes(f,x,w-.38,y+4.18,h-.754,4,.076,detail);
  }
}
export function yorkFront(q,s,detail){
  if(!s.york)return false;
  const {A,B,kind}=s.york,t=s.roof,ring=s.polygons[0][0];
  const flat=ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const tri of ShapeUtils.triangulateShape(flat,[])){
    const v=tri.reverse().map(k=>[flat[k].x,t,flat[k].y]);
    q.quad([...v,v[2]],0x615c58);
  }
  const f=A?elevation(q,A,B,-1):null;
  if(f){
    for(const item of s.york.fixtures)furniture(q,f,item,detail);
    if(kind==='toads')toads(q,f,s.base,t,detail);
    else if(kind==='yorkside')yorkside(q,f,s.base,t,detail);
    else shop(f,s,detail);
  }
  for(let j=1;j<ring.length;j++){
    const a=ring[j-1],b=ring[j];
    if(f){
      const distance=p=>Math.abs((p[0]-A[0])*(B[1]-A[1])-(p[1]-A[1])*(B[0]-A[0]))/f.l;
      if(distance(a)<.03&&distance(b)<.03)continue;
    }
    if(!f||kind==='elm')facade(q,a,b,s.base,t,s,detail,1);
    else{
      const face=elevation(q,a,b);
      face.rect(-face.l*.5,face.l*.5,s.base-.38,t,-.008,kind==='toads'?brick:0x8a5a46);
    }
  }
  return true;
}

function furniture(q,f,{type,x,y,z,u,d},detail){
  const drum=(r,R,a,b,c)=>column(q,x,z,r,R,y+a,y+b,c,12);
  if(type==='lamp'){
    drum(.25,.253,-.22,.152,iron);
    drum(.214,.119,.16,.739,iron);
    drum(.108,.079,.73,3.73,0x28314b);
    for(const h of [.21,.68,3.42,3.75])drum(.149,.149,h,h+.072,iron);
    drum(.152,.281,3.81,4.383,0xfae7b5);
    drum(.324,.293,4.38,4.47,iron);
    drum(.294,.061,4.47,4.66,iron);
    drum(.06,.027,4.64,4.76,iron);
    if(detail)for(let i=0;i<6;i++){
      const at=(j,r,h)=>[x+Math.cos(j)*r,y+h,z+Math.sin(j)*r],a=i*Math.PI/3;
      q.quad([at(a,.16,3.81),at(a+.137,.16,3.81),at(a+.106,.287,4.39),at(a,.287,4.39)],iron);
    }
  }else if(type==='bin'){
    drum(.276,.292,-.096,.867,iron);
    drum(.305,.305,.855,.92,0x444349);
    drum(.258,.258,.921,.929,iron);
    if(detail)for(let i=0;i<17;i++){
      const [X,,Z]=[x+.287*Math.cos(i*.3696),0,z+.287*Math.sin(i*.3696)];
      column(q,X,Z,.026,.026,y+.09,y+.84,0x514b49,4);
    }
  }else{
    drum(.239,.218,-.16,.071,iron);
    drum(.055,.055,.06,.72,iron);
    drum(.409,.415,.713,.769,0x555455);
    if(!detail)return;
    for(const side of [-1,1]){
      const center=u+.633*side;
      const [X,,Z]=f.at(center,y,d);
      column(q,X,Z,.214,.214,y+.398,y+.454,teal,9);
      for(const t of [-1,1])for(const p of [-1,1]){
        const [a,,b]=f.at(center+t*.14,y,d+p*.14);
        column(q,a,b,.018,.018,y-.16,y+(side===t?.877:.398),iron,4);
      }
      f.box(center+.14*side,.022,y+.804,y+.875,d+.158,teal,d-.158);
    }
  }
}
