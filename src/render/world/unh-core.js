import { unhRoomFront } from "./unh-residences.js";
import { recExterior } from "./unh-rec.js";
// Maxcy Hall, the original 1909 building. UNH's overhead and conference photographs
// constrain the six dormers, gables, chimneys, radial fanlights and recessed entry.
// The library's southeast strip glazing follows the university's 2024 exterior photograph.
import { ShapeUtils,Vector2 } from 'three';
import { elevation,column } from './stonework.js';
import { rod } from './chapel-park.js';
import { lettering } from './york-type.js';
import { maxcyQuad } from './unh-quad.js';

const brick=0x9f4c39,base=0x79382c,cream=0xf5e7ce,stone=0xd5c6ac,white=0xfff8e7,lead=0x33313b;
const sky=0x466379,slate=0x535464,gold=0xedc77b;

function arch(q,f,u,y,rx,ry,r,d,c,full=false){
  const pt=(i,m)=>f.at(u+(rx-m)*Math.cos(i*Math.PI/16),y+(ry-m)*Math.sin(i*Math.PI/16),d);
  for(let i=0;i<(full?32:16);i++)q.quad([pt(i,0),pt(i+1,0),pt(i+1,r),pt(i,r)],c);
}
function eye(q,f,y,d,r,detail){
  arch(q,f,0,y,r,r,r,d,sky,true);
  arch(q,f,0,y,r,r,.173,d+.04,stone,true);
  arch(q,f,0,y,r+.029,r+.029,.065,d+.075,white,true);
  for(let i=0;i<4;i++){
    const p=(u,v)=>f.at(u*Math.cos(i*1.571)-v*Math.sin(i*1.571),y+u*Math.sin(i*1.571)+v*Math.cos(i*1.571),d+.09);
    q.quad([p(r,-.099),p(r+.288,-.143),p(r+.288,.143),p(r,.099)],cream);
    if(!detail)continue;
    const bar=(t,a)=>f.at(t*Math.cos(a),y+t*Math.sin(a),d+.066);
    rod(q,bar(-r+.119,i*.785),bar(r-.119,i*.785),.042,cream);
  }
}

function windowBay(q,f,u,y,w,h,detail){
  const r=w/2,{rect,box}=f;
  rect(u-r,u+r,y,y+h,.042,cream);
  rect(u-r+.089,u+r-.089,y+.097,y+h-.099,.063,sky);
  rect(u-r+.089,u+r-.089,y+.106,y+h*.45,.076,0x304451);
  box(u,r+.101,y-.092,y+.075,.163,stone);
  if(!detail)return;
  rect(u-r,u+r,y+.457*h,y+.487*h,.098,white);
  for(let j=1;j<4;j++)rect(u-r+j*r/2-.016,u-r+j*r/2+.016,y,y+h,.107,stone);
  for(const k of [.164,.315,.597,.744,.856])rect(u-r,u+r,y+k*h,y+k*h+.029,.106,stone);
  q.quad([f.at(u-.127,y+h,.076),f.at(u+.127,y+h,.076),
    f.at(u+.225,y+h+.359,.099),f.at(u-.225,y+h+.359,.099)],cream);
}

function portico(q,f,detail){
  const {at,box,rect}=f;
  const stair=35.1,head=43.84;
  for(let j=0;j<7;j++){
    const y=stair-j*.181,d=j===0?3.155:3.155+j*.304;
    box(0,j?2.273:3.32,y-.214,y,d,stone);
    box(0,j?2.314:3.34,y-.037,y+.017,d+.042,cream);
  }
  for(const side of [-1,1]){
    const u=2.153*side;
    rod(q,at(u,35.914,2.94),at(u,34.675,5.059),.051,lead);
    for(let j=0;j<=3;j++){
      const a=2.94+j*.706,y=35.914-j*.413;
      rod(q,at(u,y-.955,a),at(u,y,a),.051,lead);
    }
  }
  // Fanlight, bronze leaf doors and carved balcony piers.
  box(0,2.277,stair,39.25,.13,stone);
  rect(-1.334,1.334,stair,37.615,.183,lead);
  arch(q,f,0,37.615,1.636,1.046,.241,.247,cream);
  arch(q,f,0,37.615,1.355,.822,.824,.192,sky);
  for(const side of [-1,1]){
    const u=.644*side;
    rect(u-.545,u+.545,stair+.12,37.487,.218,sky);
    box(side*.215,.04,36.076,36.665,.297,gold,.181);
    box(side*1.58,.224,35.11,37.647,.304,cream,.13);
    windowBay(q,f,side*1.096,39.547,.588,2.728,detail);
    for(const d of [.855,2.105]){
      const [x,,z]=at(side*2.504,0,d);
      const post=(a,b,y,t,c)=>column(q,x,z,a,b,y,t,c,detail?18:9);
      post(.598,.598,35.103,35.499,stone);
      post(.566,.463,35.498,35.708,cream);
      post(.429,.341,35.7,42.789,white);
      post(.43,.48,42.782,43.003,stone);
      post(.461,.663,43.002,43.411,white);
      if(detail)for(let j=0;j<10;j++){
        const t=j*.628;
        column(q,x+Math.sin(t)*.455,z+Math.cos(t)*.455,.063,.108,43.011,43.394,cream,6);
      }
    }
  }
  windowBay(q,f,0,39.545,1.062,2.72,detail);
  box(0,2.141,39.093,39.42,1.55,cream);
  box(0,2.122,40.28,40.39,1.517,white,1.374);
  for(let i=-9;i<=9;i++){
    const [x,,z]=at(.218*i,0,1.449);
    column(q,x,z,.061,.043,39.416,40.287,cream,6);
  }
  // Projected curved pediment, deep soffit and oculus.
  const p=(i,d)=>at(3.403*Math.cos(i*Math.PI/24),43.359+2.815*Math.sin(i*Math.PI/24),d);
  for(let i=0;i<24;i++){
    q.quad([p(i,2.781),p(i+1,2.781),at(0,43.357,2.781),at(0,43.357,2.781)],brick);
    q.quad([p(i,2.781),p(i+1,2.781),p(i+1,-3.14),p(i,-3.14)],slate);
    if(detail)rod(q,p(i,2.877),p(i+1,2.877),.109,white);
  }
  arch(q,f,0,43.359,3.42,2.819,.329,2.817,cream);
  for(const i of [-1,1])box(i*2.544,.911,43.349,43.749,2.82,cream);
  eye(q,f,44.075,2.842,.822,detail);
}

function tiledRoof(q,roof,detail){
  const {i,depth,base:y,ridge,front,end}=roof;
  const f=elevation(q,end,front,-1),{l,at}=f,m=l/2;
  const edge=(u,d,h=0)=>at(u,ridge-(ridge-y)*Math.abs(u)/m+h,-d);
  for(const side of [-1,1]){
    const p=m*side;
    q.quad([edge(p,0),edge(p,depth),edge(0,depth),edge(0,0)],side>0?slate:0x464856);
    for(const d of [0,depth]){
      const v=edge(0,d);
      q.quad([edge(-m,d),edge(m,d),v,v],brick);
    }
    if(!detail)continue;
    rod(q,edge(p,-.145),edge(0,-.145),.269,white);
    rod(q,edge(p*.942,-.17,-.313),edge(0,-.17,-.313),.14,cream);
    if(i===4||i===14){
      const u=side*(m-.63);
      f.box(u,.293,y+.103,ridge+.712,-4.26,brick,-4.9);
      f.box(u,.353,ridge+.671,ridge+.829,-4.2,stone,-4.96);
    }
  }
  if(i===4||i===14)eye(q,f,y+1.527,.179,.694,detail);
}
function dormer(q,f,u,y){
  const {at,rect,box}=f;
  box(u,1.063,y,y+1.372,-.432,stone,-3.284);
  rect(u-.887,u+.887,y+.165,y+1.206,-.398,sky);
  for(let k=-2;k<=2;k++)rect(u+k*.319-.026,u+k*.319+.026,y+.164,y+1.22,-.368,cream);
  rect(u-.892,u+.892,y+.64,y+.695,-.345,cream);
  const a=at(u,y+1.935,-.298);
  q.quad([at(u-1.214,y+1.371,-.298),at(u+1.214,y+1.371,-.298),a,a],cream);
  for(const k of [-1,1]){
    const p=d=>at(u+k*1.23,y+1.387,d);
    q.quad([p(-.224),p(-3.632),at(u,y+1.955,-3.632),a],slate);
  }
}

function library(q,f,detail,i){
  const {at,l,box,rect}=f,m=l/2;
  rect(-m,m,28.5,44.214,0,0x92523e);
  box(0,m,44.02,44.255,.129,lead);
  if(i!==26&&i!==23)return;
  const span=i===26?m-3.313:m-1.871;
  for(const y of [30.442,34.531,38.818]){
    const t=y+2.257,n=Math.round(span*1.19);
    rect(-span,span,y,t,.041,lead);
    for(let j=0;j<n;j++){
      const u=-span+(j+.5)*span*2/n;
      rect(u-span/n+.044,u+span/n-.044,y+.072,t-.088,.067,j%5===2?0x958e7d:sky);
      if(detail)rect(u-span/n+.044,u+span/n-.044,t-.308,t-.094,.081,0x708897);
    }
    box(0,span+.062,t,t+.16,.316,stone);
    box(0,span+.047,y-.134,y,.195,lead);
  }
  if(i===26){
    lettering(q,f,0,42.516,.149,15.671,.815,'UNIVERSITY OF NEW HAVEN',white);
    box(0,5.4,32.887,33.136,1.981,lead);
    rect(-5.089,5.089,29.402,32.884,.135,sky);
    for(let k=-4;k<=4;k++)box(k*1.204,.051,29.411,32.879,.19,lead);
  }else{
    box(0,3.716,36.936,37.186,1.596,lead);
    rect(-3.671,3.671,32.247,36.923,.168,sky);
    lettering(q,f,0,37.919,.24,12.137,.554,'MARVIN K PETERSON LIBRARY',cream);
    for(let k=-3;k<=3;k++)box(k*1.169,.05,32.248,36.944,.224,lead);
  }
}

export function unhCore(q,s,detail){
  if(s.unhRooms)return unhRoomFront(q,s,detail);
  if(!s.unhCore)return recExterior(q,s,detail);
  const ring=s.polygons[0][0],{eave,roofs}=s.unhCore;
  const pts=ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const tri of ShapeUtils.triangulateShape(pts,[])){
    const a=tri.reverse().map(i=>[pts[i].x,eave,pts[i].y]);
    q.quad([...a,a[2]],slate);
  }
  for(const roof of roofs)tiledRoof(q,roof,detail);
  for(let i=0;i<ring.length-1;i++){
    const f=elevation(q,ring[i+1],ring[i],-1),{l,box,rect,at}=f,m=l/2;
    if(i>=20&&i<=31){library(q,f,detail,i);continue;}
    const wing=i===4||i===14,main=i===8,front=i===6||i===12;
    rect(-m,m,32.312,eave,0,brick);
    rect(-m,m,32.283,34.573,.017,base);
    box(0,m,34.476,34.635,.091,stone);
    box(0,m,39.212,39.473,.121,cream);
    box(0,m,eave-.328,eave,.252,white);
    if(l<2.556)continue;
    const n=wing?5:front?4:Math.max(1,Math.round((l-.61)/2.736));
    const span=(l-.487)/n;
    for(let k=0;k<n;k++){
      const u=(k-(n-1)/2)*span;
      if(main&&Math.abs(u)<3.212)continue;
      for(const h of [35.276,39.883])windowBay(q,f,u,h,Math.min(span*.565,1.578),2.836,detail&&i<=18);
      rect(u-.538,u+.538,33.75,34.28,.021,lead);
      if(front)arch(q,f,u,38.115,.979,.855,.177,.058,base);
    }
    if(detail&&(wing||main||front)){
      for(let k=0;k<l/.38-1;k++)box(-m+.209+k*.38,.083,43.341,43.553,.151,cream);
      for(const side of [-1,1])for(let k=0;k<21;k++){
        const w=k%2?.256:.151,h=34.656+k*.414;
        box(side*(m-w),w,h,h+.39,.059,cream);
      }
    }
    if(main)portico(q,f,detail);
    if(front||main){
      for(const side of [-1,1]){
        dormer(q,f,side*(main?4.56:2.094),44.098);
        if(!main||!detail)continue;
        box(side*6.791,.334,43.557,47.632,-1.514,brick,-2.588);
        box(side*6.791,.394,47.612,47.805,-1.467,stone,-2.642);
      }
    }
    if(i===4){
      box(0,.82,35.073,42.881,.237,0x0c3878,.181);
      lettering(q,{at:(u,h,d)=>at(h,39.001-u,d)},0,0,.251,6.91,.471,'UNIVERSITY OF NEW HAVEN',white);
    }
  }
  maxcyQuad(q,s.unhCore,detail);
  return true;
}
