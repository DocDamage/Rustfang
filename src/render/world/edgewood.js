// Pavilion, courts and field equipment. Collider and drawing frames come from the same mapped objects.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { basket,rod,station } from './chapel-park.js';
import { drawEdgeBridge } from './edgewood-bridges.js';
import { column } from './stonework.js';

const wood=0x785138,steel=0x778687,iron=0x2c433e,white=0xecebdd,sides=[-1,1];

function picnic(q,s,detail){
  const {box,bar}=station(q,s);
  for(const n of [-1,0,1])box(0,n*.211,1.87,.203,.708,.762,n?0x97704e:0xab835b);
  for(const d of sides){
    box(0,d*.673,1.87,.28,.4,.448,0x906543);
    if(!detail)continue;
    for(const x of [-.676,.676]){
      const path=[[x,.7,.212*d],[x,.062,.315*d],[x,.028,.59*d],[x,.073,.675*d],[x,.417,.675*d]];
      for(let i=1;i<path.length;i++)bar(path[i-1],path[i],.048,steel);
      bar([x,.36,.664*d],[x,.36,.218*d],.04,steel);
      bar([x,.12,.304*d],[0,.684,.19*d],.032,steel);
    }
  }
}

function pavilion(q,s,detail){
  const {ring,x,z,y}=s;
  // City facility directory photo 538 shows a low shingled hip, broad fascia and square timber posts.
  const point=(i,k,h)=>[x+k*(ring[i][0]-x),y+h,z+k*(ring[i][1]-z)];
  function band(i,r,h,R,H,color){
    q.quad([point(i,r,h),point(i,R,H),point(i+1,R,H),point(i+1,r,h)],color);
  }
  for(let i=0;i<ring.length-1;i++){
    const [a,b]=ring[i];
    band(i,1.12,-.46,1.12,.085,0x898172);
    band(i,1.12,.085,0,.085,i%2?0xc6bfad:0xbeb7a6);
    column(q,a,b,.155,.155,y+.07,y+3.27,wood,4,.18);
    band(i,1.104,2.9,1.104,3.26,0x5e4233);
    band(i,1.12,3.255,1.12,3.322,0x312c2b);
    band(i,1.104,2.9,1,2.9,0x503529);
    band(i,1.12,3.32,0,4.86,i%2?0x6e5a50:0x796354);
    band(i,1.104,3.22,0,4.74,0x51392c);
    if(!detail)continue;
    column(q,a,b,.162,.162,y+.08,y+.24,0x403b36,4,.18);
    for(let j=1;j<21;j++){
      const r=1.12*(1-j/21),h=3.32+1.54*j/21;
      band(i,r,h+.009,r-.009,h+.02,0x463838);
    }
    rod(q,point(i,1.12,3.35),point(i,0,4.89),.071,0x8b7161);
    rod(q,point(i,1,2.94),point(i,0,4.68),.128,wood);
    rod(q,point(i,1,2.21),point(i,.81,3.26),.102,wood);
  }
}

function tennis(q,s,detail){
  const {at,box}=station(q,s),mini=s.w<8,r=s.w/2+(mini?.37:.65);
  const top=u=>(mini?.86:.914)+.153*(u/r)**2;
  for(const d of sides){
    box(r*d,0,.089,.089,-.19,top(r)+.04,iron);
    box(r*d,0,.106,.106,top(r)+.023,top(r)+.068,steel);
  }
  const strip=(a,b,lo,hi,color)=>q.quad([at(a,lo(a),0),at(b,lo(b),0),at(b,hi(b),0),at(a,hi(a),0)],color);
  for(let i=0;i<16;i++){
    const a=r*(i/8-1),b=a+r/8;
    strip(a,b,u=>top(u)-.054,top,white);
    if(detail)for(let k=1;k<11;k++)strip(a,b,u=>k*top(u)/11-.009,u=>k*top(u)/11,iron);
  }
  if(detail)for(let j=-r;j<r;j+=.105)strip(j,j+.01,()=>.033,top,iron);
  box(0,0,.052,.026,.02,top(0),white);
}

function fence(q,s,detail){
  const {at,box}=station(q,s),r=s.l*.5,n=Math.ceil(s.l/3);
  for(let j=0;j<=n;j++){
    const t=j*s.l/n-r;
    box(0,t,.076,.076,-.36,3.03,iron);
    if(detail)box(0,t,.098,.098,2.986,3.065,steel);
  }
  for(const h of [.15,2.94])box(0,0,.063,s.l,h,h+.061,iron);
  // Open diamonds keep the background readable through the wire at eye level.
  if(detail)for(const sign of sides)for(let u=-r-2.83;u<r;u+=.21){
    const a=Math.max(-r,u),b=Math.min(r,u+2.83);
    const p=(t,d)=>at(0,1.55+sign*(t-u-1.415)+d,t);
    q.quad([p(a,0),p(b,0),p(b,.009),p(a,.009)],iron);
  }
}

function goal(q,s,detail){
  const {at,box,bar}=station(q,s);
  box(0,0,6.22,.1,2.08,2.18,white);
  for(const d of sides){
    const a=d*3.06;
    box(a,0,.105,.105,-.26,2.18,white);
    bar([a,2.1,0],[a,.022,-1.32],.058,steel);
    bar([a,.022,-1.32],[a,.022,0],.058,steel);
  }
  if(!detail)return;
  const pt=(u,h)=>at(u,h,-1.32+h*.604);
  for(let j=-25;j<=25;j++){
    const t=j*.12;
    q.quad([pt(t,0),pt(t,2.08),pt(t+.014,2.08),pt(t+.014,0)],white);
  }
  for(let h=.014;h<2.08;h+=.12)q.quad([pt(-3.06,h),pt(3.06,h),pt(3.06,h+.013),pt(-3.06,h+.013)],white);
}
const draw={shelter:pavilion,picnic,basket,court:tennis,fence,goal};
export function edgewoodMesh(items,detail){
  const q=createMeshBuilder();
  for(const item of items){
    if(item.kind==='bridge')drawEdgeBridge(q,item.span,detail);
    else draw[item.kind](q,item,detail);
  }
  return q.build();
}
