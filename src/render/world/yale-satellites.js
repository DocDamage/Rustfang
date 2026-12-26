// Satellite care sites. The photographed corner signs, materials and window rhythms
// are built as relief over the public CT outline. Relief depths and bay sizes are estimates.
import { ShapeUtils,Vector2 } from 'three';
import { station } from './chapel-park.js';
import { elevation,column } from './stonework.js';
import { lettering } from './york-type.js';
import { wharf,sargent } from './long-wharf.js';

const gray=0x95939a,white=0xfffbec,navy=0x092e66,blue=0x1688bb;
const dark=0x202a36,glass=0x465768,mint=0x698986,trim=0xd3cabc;

function wayfinding(q,p){
  const {box}=station(q,p),v=p.h-p.y;
  box(0,0,p.w,.152,-.17,v,navy);
  for(const k of [-1,1])box(k*p.w/2,0,.091,.174,-.15,v-.297,blue);
}
function doors(q,f,u,y,w,d){
  const {box,rect}=f;
  box(u,w/2,y-.446,y+2.842,d,dark);
  for(const i of [-1,1]){
    const c=u+i*.542;
    rect(c-.483,c+.483,y+.096,y+2.225,d+.046,glass);
    rect(c-.489,c+.489,y+2.289,y+2.717,d+.049,mint);
    box(u+i*.185,.024,y+.819,y+1.484,d+.171,white,d+.031);
    const a=u+i*(w*.25+.523),r=w*.25-.606;
    rect(a-r,a+r,y+.137,y+2.72,d+.04,mint);
    rect(a-r,a+r,y+2.23,y+2.298,d+.062,dark);
  }
}
function liberty(q,f,i,s,detail){
  const {l,at,box,rect}=f,m=l/2,y=11.24,t=s.roof;
  const old=i>=15&&i<=22,street=i===5||i===7||i===11;
  const brick=old?0x975140:0xb76850,stone=0xddd0b5;
  rect(-m,m,9.927,t,0,brick);
  box(0,m,t-.247,t,.117,gray);
  box(0,m,11.695,11.97,.096,stone);
  if(old){
    box(0,m,20.314,20.766,.172,stone);
    box(0,m,20.794,20.942,.208,white);
  }
  if(street){
    // Copper drum above the main block and the inset cream stairwell.
    if(i===5){
      const p=(j,h)=>at(Math.sin(j*Math.PI/24)*4.673,h,Math.cos(j*Math.PI/24)*3.6-2.853);
      for(let j=-12;j<12;j++){
        const a=p(j,24.79),b=p(j+1,24.79),c=at(0,24.79,-2.853);
        q.quad([p(j,18.665),p(j+1,18.665),b,a],j%2?0x554846:0x62544c);
        q.quad([a,b,c,c],gray);
        if(detail&&j%2===0)column(q,a[0],a[2],.024,.024,20.08,24.798,trim,5);
      }
      box(0,m,y-.519,20.052,.935,stone);
      for(let j=-2;j<=2;j++){
        const u=j*1.811;
        rect(u-.766,u+.766,16.022,18.635,1.006,mint);
        rect(u-.034,u+.036,16.022,18.635,1.024,dark);
      }
      doors(q,f,0,11.418,4.973,1.022);
      box(0,3.468,14.055,14.237,1.996,stone);
      q.quad([at(-3.463,14.223,1.996),at(3.463,14.223,1.996),
        at(3.463,15.155,.943),at(-3.463,15.155,.943)],mint);

      return;
    }
    if(i===7){
      box(-1.533,2.534,10.994,21.689,.4,stone);
      rect(-2.246,-.831,15.548,19.643,.428,dark);
      rect(-2.105,-.973,15.712,19.59,.441,glass);
      for(let i=0;i<8;i++){
        const v=15.71+i*.16;
        rect(-2.102,-1.947+i*.136,v,v+.162,.457,stone);
      }
      box(-1.524,.741,15.48,15.628,.528,trim,.408);
      for(let k=-2;k<=2;k++){
        const u=2.759+k*.747;
        rect(u-.331,u+.333,11.513,18.277,.108,glass);
        rect(u-.329,u+.331,13.984,16.992,.129,mint);
        box(u-.355,.025,11.535,18.296,.162,gray);
      }
      return;
    }
  }
  if(l<2.375)return;
  const n=Math.max(1,Math.floor(l/(old?3.117:3.887)));
  for(let k=0;k<n;k++){
    const u=(k-(n-1)/2)*l/n;
    for(let j=0;j<3;j++){
      const h=12.461+j*3.931,r=old?.674:.478;
      rect(u-r,u+r,h,h+2.423,.025,old?white:j===2?0xa35c49:trim);
      rect(u-r+.094,u+r-.094,h+.14,h+2.284,.052,old?glass:dark);
      box(u,r+.054,h-.097,h+.045,.119,stone);
      if(!detail||!old)continue;
      for(const a of [-.21,.207])rect(u+a-.023,u+a+.023,h,h+2.393,.074,white);
      for(let t=1;t<=4;t++)rect(u-r,u+r,h+.45*t,h+.45*t+.038,.081,stone);
    }
  }
}

function temple(q,f,i,s,detail){
  const {l,rect,box,at}=f,m=l/2,h=s.roof;
  const brick=0x8d7070,stone=0xaa9290,garage=i<=7||i>=42;
  const lifted=i>=2&&i<=10||i>=30&&i<=33||i>=38&&i<=42;
  const low=lifted?9.594:2.212;
  rect(-m,m,low,h,0,garage?0x978481:brick);
  box(0,m,h-.217,h,.091,gray);
  if(garage){
    if(l<4)return;
    const n=Math.max(1,Math.round(l/7.024));
    for(let k=0;k<n;k++){
      const u=(k-(n-1)*.5)*l/n,r=l/n*.5;
      for(let j=lifted?1:0;j<7;j++){
        const y=6.019+j*3.581;
        rect(u-r+.335,u+r-.335,y,y+2.234,.026,dark);
        rect(u-r+.341,u+r-.341,y+.23,y+.424,.04,gray);
        box(u,r,y+2.233,y+3.304,.137,trim);
      }
      box(u-r+.149,.164,low,h-.132,.213,stone);
    }
    if(i===0||i===46){
      box(0,8.347,23.428,27.108,.315,brick);
      lettering(q,f,0,25.333,.343,14.927,.995,'TEMPLE MEDICAL GARAGE',white);
    }
    return;
  }
  const main=i===36,side=i===33||i===31;
  if(l<3.54)return;
  const n=main?5:Math.max(1,Math.round(l/7.76));
  if(main||side){
    box(0,m,24.713,h,1.236,stone);
    rect(-m,m,24.524,24.71,.056,dark);
  }
  for(let j=lifted?1:0;j<7;j++){
    const y=6.042+j*3.764,d=(main||side)&&j>=5?1.281:.053;
    for(let k=0;k<n;k++){
      const u=(k-(n-1)/2)*l/n,r=l/n*.433;
      if(main&&k===1&&j<5)continue;
      if(i===31&&j===0&&Math.abs(u)<6.58)continue;
      rect(u-r,u+r,y,y+1.868,d,dark);
      for(let v=0;v<4;v++){
        const a=u-r+v*r*.5;
        rect(a+.059,a+r*.5-.053,y+.064,y+1.777,d+.024,(v+k*7+j*3)%6<2?0xb5a98b:glass);
        if(detail)rect(a+.06,a+r*.5-.052,y+1.451,y+1.764,d+.033,0x69777b);
      }
      box(u,r+.059,y-.143,y+.003,d+.117,gray,d-.041);
    }
  }
  if(main){
    const x=-l/n;
    box(x,l/n*.48,4.013,25.081,1.317,stone);
    for(const [i,t] of ['TEMPLE','MEDICAL','CENTER'].entries()){
      const w=5.52+(i===1?.917:0),y=23.756-i*1.261;
      lettering(q,f,x+.061,y-.096,1.357,w,.936,t,dark);
      lettering(q,f,x,y,1.429,w,.936,t,white);
    }
  }
  if(i===31){
    lettering(q,f,-5,31.484,1.367,20.17,.897,'TEMPLE MEDICAL CENTER',white);
    box(0,m,9.554,10.115,.264,0xe2dacd);
    lettering(q,f,0,9.846,.297,8.413,.366,'YALE NEW HAVEN HEALTH',navy);
  }
}

function dropOff(q,{top,walls,piers}){
  for(const path of walls)for(let i=1;i<path.length;i++){
    const f=elevation(q,path[i],path[i-1],-1),{l,box,rect}=f,m=l/2;
    rect(-m,m,2.214,top,0,0x947c74);
    if(l<6)continue;
    box(0,m,top-.246,top,.141,white);
    box(0,m,top-.399,top-.246,.088,navy);
    if(path!==walls[2]||l<28)continue;
    doors(q,f,0,4.709,8.94,.262);
    for(const k of [-1,1]){
      rect(k*10.49-5.957,k*10.49+5.957,5.324,7.628,.046,glass);
      for(let j=-3;j<=3;j++)box(k*10.49+j*1.619,.033,5.299,7.72,.098,trim);
    }
    box(0,6.44,7.621,8.46,.233,navy);
    lettering(q,f,0,8.049,.272,10.723,.527,'TEMPLE MEDICAL CENTER',white);
  }
  for(const [x,z] of piers)column(q,x,z,.459,.431,3.201,top,trim,8);
}

function approach(q,r,s){
  const {kind,land}=s.yaleSatellite;
  if(kind==='temple')return;
  const i={liberty:5,wharf:0,sargent:35}[kind];
  const {at}=elevation(q,r[i+1],r[i],-1);
  const point=(u,v,lo)=>{
    const [x,,z]=at(u,0,v);
    return [x,land(x,z)+lo,z];
  };
  const tile=(a,b,v,t,c,h=.113)=>q.quad([point(a,v,h),point(a,t,h),point(b,t,h),point(b,v,h)],c);
  const w=kind==='liberty'?5:14,reach=kind==='liberty'?4.1:4.76;
  for(let u=-w;u<w;u++)for(let i=0;i<3;i++){
    tile(u,u+1,i*reach/3,(i+1)*reach/3,u%2?0xbdb3a2:0xbab0a0);
  }
  if(kind!=='liberty')for(let j=0;j<8;j++){
    const v=reach+.638+j*.892;
    tile(-1.875,1.875,v,v+.435,white);
  }
  for(const side of [-1,1]){
    const u=side*(kind==='liberty'?3.986:7.453),d=kind==='liberty'?2.747:4.436;
    const n=kind==='liberty'?3:6;
    for(let j=0;j<n;j++){
      const [x,y,z]=point(u+(j-(n-1)/2)*.557,d+.181*Math.cos(j*7.13),.069);
      column(q,x,z,.284,.449,y,y+.567,0x394a29,8);
      column(q,x,z,.451,.227,y+.565,y+.938+.154*Math.sin(j*7.37),0x63713f,8);
    }
  }
}
export function satelliteFront(q,s,detail){
  if(!s.yaleSatellite)return false;
  const {kind,sites}=s.yaleSatellite,r=s.polygons[0][0];
  const {drop}=s.yaleSatellite;
  if(drop)dropOff(q,drop);
  const flat=r.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const t of ShapeUtils.triangulateShape(flat,[])){
    const a=t.reverse().map(i=>[flat[i].x,s.roof,flat[i].y]);
    if(drop){
      const b=a.map(([x,,z])=>[x,drop.top,z]);
      q.quad([...b,b[2]],trim);
    }
    q.quad([...a,a[2]],kind==='wharf'?0xcac6bb:gray);
  }
  if(detail)approach(q,r,s);
  const facade={liberty,temple,sargent,wharf}[kind];
  for(let i=0;i<r.length-1;i++)facade(q,elevation(q,r[i+1],r[i],-1),i,s,detail,doors);
  for(const p of sites){
    if(p.type==='sign')wayfinding(q,p);
    if(p.type==='pier'&&kind==='wharf'){
      column(q,p.x,p.z,.296,.262,p.y-.364,p.h,white);
      column(q,p.x,p.z,.394,.361,p.y-.27,p.y+.486,trim);
    }
  }
  return true;
}
