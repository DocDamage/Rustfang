// Boston Post Road gateway. Buff stone belts and finials, two curved running-bond walls,
// raised serif letters and bedding based on the university's 2020–26 entrance photos.
import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';
import { inked } from '../ink/shared.js';
import { column } from './stonework.js';

const granite=0xd7c2a3,steel=0x899399,iron=0x2e2c31,brick=0x96402d,soil=0x563629;
const brickColors=[0x974631,0x8d3729,0xae5137,0xa44c33,0x813222,0x9d422f,0x9a462c];
const wallPoint=(g,a,y,d)=>[g.x+(g.r+d)*Math.cos(a),g.y+y,g.z+(g.r+d)*Math.sin(a)];

function masonry(q,g,detail){
  const pt=(t,h,d)=>wallPoint(g,g.a+(g.b-g.a)*t,h,d);
  const span=(g.b-g.a)*g.r;
  function belt(b,t,w,c,n){
    for(let j=0;j<n;j++){
      const l=j/n,r=(j+1)/n;
      q.quad([pt(r,b,w),pt(l,b,w),pt(l,t,w),pt(r,t,w)],c);
      q.quad([pt(l,b,-w),pt(r,b,-w),pt(r,t,-w),pt(l,t,-w)],c,{shade:.92});
      q.quad([pt(r,t,w),pt(l,t,w),pt(l,t,-w),pt(r,t,-w)],c,{shade:1.15});
    }
  }
  belt(-.599,2.355,.215,detail?0xbd8461:brick,40);
  if(detail){
    const n=Math.round(span/.22);
    for(let j=0;j<36;j++){
      const b=2.36-(36-j)*.074,half=.5*(j%2);
      for(let i=0;i<n;i++){
        const l=(i+.024+half)/n,r=(i+.976+half)/n,c=brickColors[(j*29+i*13+i*j)%7];
        q.quad([pt(r,b,.223),pt(l,b,.223),pt(l,b+.065,.223),pt(r,b+.065,.223)],c);
        q.quad([pt(l,b,-.222),pt(r,b,-.222),pt(r,b+.065,-.222),pt(l,b+.065,-.222)],c);
      }
    }
  }
  for(const h of [1.014,1.341])belt(h,h+.119,.242,granite,40);
  belt(2.31,2.338,.244,iron,40);
  belt(2.338,2.442,.268,granite,40);
}
function sphere(q,x,y,z,r,stretch,color,n=8){
  const p=(i,h,w)=>[x+r*w*Math.cos(i*Math.PI*2/n),y+h*r*stretch,z+r*w*Math.sin(i*Math.PI*2/n)];
  const rings=[[-1,.134],[-.634,.751],[0,1],[.667,.767],[.981,.14],[1,0]];
  for(let k=1;k<rings.length;k++){
    const [h,w]=rings[k-1],[H,W]=rings[k];
    for(let i=0;i<n;i++)q.quad([p(i,h,w),p(i,H,W),p(i+1,H,W),p(i+1,h,w)],color);
  }
}
function stonework(q,s,detail){
  const {x,z,y,yaw,w=.633,h=s.ball?1.777:2.44}=s,r=s.w?.217:.318;
  const frame=framed(s),beam=(b,t,u,v,c)=>drawBeam(q,{x,z,y0:y+b,y1:y+t,yaw,hx:u,hz:v},c,'plain',100);
  beam(-.65,h-.1,w/2,r,brick);
  if(detail){
    const n=Math.max(3,Math.round(w/.224)),l=w/n;
    for(const d of [-1,1])for(let j=0;j<h/.074+3;j++){
      const b=h-.103-j*.074;
      const p=(u,k)=>frame(u,b+y+k,d*(r+.009));
      for(let i=0;i<n;i++){
        const a=i*l-w/2+(j%2)*l/2,t=Math.min(a+l-.012,w/2);
        q.quad([p(a,.001),p(t,.001),p(t,.066),p(a,.066)],brickColors[(7*j+11*i+i*j)%7]);
      }
    }
  }
  for(const b of [1.014,1.341,h-.109])beam(b,b+.122,w/2+.019,r+.032,granite);
  if(s.ball)sphere(q,x,y+h+.187,z,.194,1,granite,detail?12:6);
}
function fence(q,s,detail,height){
  const frame=framed(s),n=Math.round(s.w/(detail?.154:.534));
  for(let j=0;j<=n;j++){
    const x=s.w*(j/n-.5),[u,,v]=frame(x,0,0),y=height(u,v),r=j%13?.011:.033;
    drawBeam(q,{x:u,z:v,y0:y-.09,y1:y+s.h,hx:r,hz:r,yaw:s.yaw},iron,'plain',100);
  }
  for(const h of [.171,s.h-.086]){
    const [x,,z]=frame(-s.w/2,0,0),[a,,b]=frame(s.w/2,0,0);
    const A=height(x,z)+h,B=height(a,b)+h;
    q.quad([[x,A,z],[a,B,b],[a,B+.042,b],[x,A+.042,z]],iron);
  }
}
function crossing(q,s){
  const {x,y,z}=s;
  column(q,x,z,.127,.121,y-.217,y+.38,iron);
  column(q,x,z,.073,.061,y+.382,y+3.196,steel);
  column(q,x,z,.112,.039,y+3.157,y+3.233,iron);
  const frame=framed(s);
  function box(a,b,d,u,v,h,c){
    const [x,Y,z]=frame(a,y+b,d);
    drawBeam(q,{x,z,y0:Y,y1:Y+h,hx:u/2,hz:v/2,yaw:s.yaw},c,'plain',100);
  }
  box(0,2.53,.13,.496,.309,.527,0xd2993a);
  box(0,2.556,.29,.457,.127,.471,iron);
  box(0,3.016,.291,.504,.343,.039,iron);
  box(0,2.709,.368,.117,.021,.112,0xff8644);
  for(let i=-2;i<=2;i++)box(i*.022,2.812,.368,.014,.019,.084-.011*i*i,0xff8644);
  box(0,1.057,.089,.146,.134,.189,0xdb9f35);
  box(0,1.089,.149,.083,.062,.102,iron);
}

function walk(q,site){
  const {heightAt:h}=site;
  const slab=(x,z,a,b,c)=>q.quad([[x,h(x,z)+.076,z],[a,h(a,z)+.076,z],[a,h(a,b)+.076,b],[x,h(x,b)+.076,b]],c);
  for(let j=0;j<6;j++)slab(-3959.53,1835.18+j*1.833,-3955.87,1836.993+j*1.833,0xc5b193);
  const [g]=site.gates;
  for(let i=0;i<44;i++){
    const p=(j,r)=>{
      const x=g.x+r*Math.cos(j*Math.PI/22),z=g.z+r*Math.sin(j*Math.PI/22);
      return [x,h(x,z)+.086,z];
    };
    for(let j=0;j<9;j++){
      const a=1.469+j*.292,b=a+.292;
      q.quad([p(i,b),p(i+1,b),p(i+1,a),p(i,a)],j===8?granite:(i+j)%3?0xab6751:0xac7461);
    }
  }
  // A tree well in the round walk behind the west sign.
  column(q,g.x,g.z,1.485,1.485,g.y-.366,h(g.x,g.z)+.093,soil,22);
  column(q,g.x,g.z,.228,.122,g.y-.181,g.y+6.58,0x674430);
  for(let i=0;i<9;i++){
    const a=i*2.397,l=1.85+.43*Math.sin(i),x=g.x+l*Math.cos(a),z=g.z+l*Math.sin(a);
    const y=g.y+7.375+.687*Math.sin(i*5);
    const branch=(a,b,r,R)=>{
      const p=([x,y,z],k)=>[x+k,y,z-k*.52];
      q.quad([p(a,-r),p(a,r),p(b,R),p(b,-R)],0x523b2e);
    };
    const joint=[g.x+.41*(x-g.x),g.y+4.926+.388*Math.sin(i),g.z+.41*(z-g.z)];
    branch([g.x,g.y+3.358+i*.118,g.z],joint,.104,.078);
    branch(joint,[x,y,z],.078,.033);
    branch(joint,[x-.341,y-.69,z+.41],.057,.017);
    sphere(q,x,y,z,1.694,1.11,[0x54703e,0x78823b,0x627837][i%3],7);
  }
  sphere(q,g.x,g.y+8.527,g.z,2.134,1.187,0x687c3e);
}
function flowers(q,g,detail,heightAt){
  const at=(t,u,h=0)=>{
    const angle=g.a+t*(g.b-g.a),radius=g.r+.299+u*(.588+.781*Math.sin(Math.PI*t));
    const x=g.x+radius*Math.cos(angle),z=g.z+radius*Math.sin(angle);
    return [x,heightAt(x,z)+h,z];
  };
  for(let j=0;j<32;j++){
    const a=j/32,b=(j+1)/32;
    q.quad([at(a,0,.108),at(b,0,.108),at(b,1,.108),at(a,1,.108)],soil);
    q.quad([at(a,1,.13),at(b,1,.13),at(b,1.122,.13),at(a,1.122,.13)],granite);
    q.quad([at(a,1.122,.13),at(b,1.122,.13),at(b,1.122,-.214),at(a,1.122,-.214)],granite);
  }
  for(let j=0;j<10;j++){
    const [x,y,z]=at(.116+.085*j,.242,.421);
    sphere(q,x,y,z,.304+.031*Math.sin(j),1.192,j%2?0x637731:0x4a5f2f,detail?7:4);
  }
  if(!detail){
    for(let i=0;i<3;i++)for(let j=0;j<15;j++){
      const d=.432+i*.196,a=.085+j*.055,b=a+.055,h=.423-i*.065;
      q.quad([at(a,d,h),at(b,d,h),at(b,d+.212,h-.057),at(a,d+.212,h-.057)],
        [0x8660a6,0xffbc32,0xd33d57][i]);
      if(i===2)q.quad([at(a,d+.212,h-.057),at(b,d+.212,h-.057),at(b,d+.212,.087),at(a,d+.212,.087)],0x506931);
    }
    return;
  }
  for(let i=0;i<3;i++)for(let j=0;j<35;j++){
    const t=.092+.024*j,d=.477+i*.195+.037*Math.sin(16*j),h=.398-.064*i+.045*Math.sin(3*j+i);
    const [x,y,z]=at(t,d,h);
    sphere(q,x,y-.076,z,.157,1.32,i%2?0x455732:0x506931,5);
    const color=[0x8660a6,0xffbc32,0xd33d57][i];
    for(let k=0;k<5;k++){
      const X=x+.094*Math.sin(k*2.37+j),Z=z+.087*Math.cos(k*2.37+j);
      const Y=y+.085*(1.39+Math.sin(k*7.11+j)),r=.065;
      const c=k===0&&j%2===1?0xffde79:color;
      q.quad([[X-r,Y,Z],[X,Y-.051,Z-r],[X+r,Y,Z],[X,Y+.087,Z+r]],c);
      q.quad([[X,Y,Z-r],[X-r,Y-.047,Z],[X,Y,Z+r],[X+r,Y+.094,Z]],c);
      q.quad([[X-r,Y+.05,Z],[X,Y+.063,Z-r],[X+r,Y+.05,Z],[X,Y+.065,Z+r]],c);
    }
  }
}
export function unhEntryMesh(site,detail){
  const q=createMeshBuilder();
  for(const g of site.gates){
    masonry(q,g,detail);flowers(q,g,detail,site.heightAt);
  }
  for(const p of [...site.piers,...site.walls])stonework(q,p,detail);
  for(const r of site.rails)fence(q,r,detail,site.heightAt);
  crossing(q,site.crossing);
  walk(q,site);
  return q.build();
}
export function unhEntrySigns(site){
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=256;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff7dd';c.textAlign='center';c.strokeStyle='#564735';c.lineWidth=3.6;
  function line(text,w,y,h){
    c.save();c.translate(1024,y);c.font='bold '+h+'px serif';
    c.scale(w/c.measureText(text).width,1);
    c.strokeText(text,0,6);c.strokeText(text,0,3);c.fillText(text,0,0);c.restore();
  }
  line('UNIVERSITY OF NEW HAVEN',2014,131,142);
  line('FOUNDED  1920',786,229,98);
  const q=createMeshBuilder(),n=56;
  for(const g of site.gates){
    const at=(t,h)=>wallPoint(g,(g.a+g.b)/2+(.5-t)*4.83/g.r,h,.262);
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n;
      q.quad([at(a,1.555),at(b,1.555),at(b,2.241),at(a,2.241)],0xffffff,{uv:[a,0,b,1]});
    }
  }
  const map=new CanvasTexture(canvas);map.anisotropy=8;map.colorSpace=SRGBColorSpace;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,alphaTest:.38,side:DoubleSide}),{line:.14,lift:.94}));
}
