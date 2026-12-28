// Additional trim is baked into the existing chunk. Fine pieces cost no
// individual objects or draw calls and disappear with the parent structure.
import {tube} from './freeway.js';
const ink=0x172337,silver=0xaab9c0,brass=0xf7b849,bone=0xf5e8c9,red=0xd34935;
const tau=2*Math.PI;
export function riverDetail(q,a,at){
 const pipe=(p,b,r,c,n=6,end=r)=>tube(q,at(...p),at(...b),r,c,n,end);
 function disk(x,y,z,r,c,n=16,axis=2){
  const pt=i=>{
   const u=r*Math.cos(i*tau/n),v=r*Math.sin(i*tau/n);
   return axis===2?at(x+u,y+v,z):axis===1?at(x+u,y,z-v):at(x,y+u,z+v);
  };
  const center=at(x,y,z);
  for(let i=0;i<n;i+=2)q.quad([center,pt(i),pt(i+1),pt(i+2)],c);
 }
 function ring(x,y,z,r,t,c,axis=2,n=24){
  const pt=(i,R)=>{
   const u=R*Math.cos(i*tau/n),v=R*Math.sin(i*tau/n);
   return axis===2?at(x+u,y+v,z):axis===1?at(x+u,y,z-v):at(x,y+u,z+v);
  };
  for(let i=0;i<n;i++)q.quad([pt(i,r-t),pt(i,r),pt(i+1,r),pt(i+1,r-t)],c);
 }
 if(a.gantry){
  for(const k of [-1,1]){
   for(let i=0;i<10;i++){
    const point=j=>[-34+4.4*j,24+(j%2)*3,k*1.12];
    pipe(point(i),point(i+1),.19,brass,5);
   }
   pipe([-34,27,k*1.12],[10,27,k*1.12],.22,brass);
   for(const x of [-32,-19,9])pipe([0,35,k],[x,27,k],.095,ink);
   for(let i=0;i<6;i++)pipe([k*1.6,3+i*3.1,-1.7],[k*1.6,6.1+i*3.1,1.7],.14,ink);
  }
  pipe([-30,10,0],[-30,8.5,0],.27,silver);
  ring(-30,8,0,.74,.21,brass);
 }
 if(a.pier){
  for(const x of [-60,-30,0,30,60]){
   ring(x,3.38,5.12,.64,.19,red);
   for(let i=0;i<4;i++){
    const v=i*Math.PI/2;
    pipe([x+Math.cos(v)*.46,3.38+Math.sin(v)*.46,5.15],[x+Math.cos(v)*.63,3.38+Math.sin(v)*.63,5.15],.07,bone);
   }
   ring(x,1.15,5.66,.84,.31,ink);
  }
 }
 if(a.hull){
  const {length,r,historic}=a.hull;
  const top=r-.72;
  for(const v of [-.26,-.19,.044,.133,.223]){
   const y=top+.06-(v>.2?.19:0);
   pipe([0,y-.32,length*v],[0,y,length*v],.78,ink,16);
   disk(0,y+.01,length*v,.78,silver,16,1);
   disk(0,y+.02,length*v,.64,ink,16,1);
  }
  for(const k of [-1,1]){
   for(const u of [-2,-1,0,1,2])pipe([1.48*k,7.06,-length*.09+u*1.57],[1.48*k,7.6,-length*.09+u*1.57],.075,ink);
   if(!historic&&k===1)for(const v of [-.31,.28]){
    const z=v*length;
    for(let i=0;i<12;i++){
     const t=i/12,T=(i+1)/12;
     const line=t=>[r*.62+(13.35-r*.62)*t,top-.8+(3.06-top)*t-2.4*t*(1-t),z+t*5];
     pipe(line(t),line(T),.068,bone,5);
    }
   }
  }
  if(historic){
   pipe([0,1,36],[0,8,36],.07,silver);
   for(let j=0;j<13;j++){
    const y=7.94-j*.11;
    for(let i=0;i<6;i++){
     const wave=(m,h)=>at(-m*.44,h-.14*m/6,36+Math.sin(m*.95)*.19);
     q.quad([wave(i,y),wave(i+1,y),wave(i+1,y-.11),wave(i,y-.11)],i<3&&j<7?0x244278:j%2?bone:red);
    }
   }
  }
 }
 if(a.scaleModel){
  const {len,r,y,tint}=a.scaleModel;
  // Turned exhibition models with rounded bows and tapered tails.
  const stations=[[-.5,.04],[-.47,.68],[-.4,.95],[-.25,1],[.21,1],[.36,.7],[.48,.24],[.5,.06]];
  for(let i=1;i<stations.length;i++){
   const [s,w]=stations[i-1],[t,v]=stations[i];
   pipe([0,y,len*s],[0,y,len*t],r*w,tint,14,r*v);
  }
  for(const k of [-1,1])pipe([0,y,len*.4],[k*r*1.7,y,len*.4],.13,silver,5);
  for(const z of [-len*.22,len*.22])pipe([0,0,z],[0,y,z],r*.22,brass);
 }
 if(a.concertRig){
  const {w,z,h,accent}=a.concertRig;
  for(let i=0;i<18;i++){
   const truss=j=>[w*(j/18-.5),h-(j%2)*.93,z+1.34];
   pipe(truss(i),truss(i+1),.078,silver,4);
  }
  pipe([-w/2,h-.94,z+1.34],[w/2,h-.94,z+1.34],.085,silver);
  for(const k of [-1,1]){
   for(let j=0;j<4;j++){
    const x=k*(w*.5-1.3),y=1.88+j*1.25;
    disk(x,y,z+2.66,.51,0x384354);
    disk(x,y,z+2.675,.4,0x101824);
    disk(x,y,z+2.69,.19,0x465160);
   }
   for(let i=0;i<3;i++){
    const x=k*(1+i*.45),y=3.26+(i%2)*.46;
    pipe([x,1.78,z],[x,y,z],.036,silver);
    pipe([x,y,z],[x,y+.11,z],.49,brass,12,.1);
    pipe([k*.5,2.95,z+.27],[k*.5,3.33,z+.27],.34,accent,12);
    disk(k*.5,3.34,z+.27,.34,bone,12,1);
   }
   for(const x of [.12,.25,.38]){
    const u=k*w*x;
    pipe([u,h-.8,z+1.3],[u,h-1.46,z+1.8],.29,ink,10,.42);
    disk(u,h-1.45,z+1.85,.32,x===.25?bone:accent);
   }
  }
  pipe([0,2.42,z-.15],[0,2.42,z+.76],.67,accent,16);
  disk(0,2.42,z+.77,.68,silver);disk(0,2.42,z+.79,.6,ink);
  ring(0,2.42,z+.81,.39,.06,accent);
 }
 if(a.rink){
  for(const k of [-1,1]){
   const v=26*k;
   for(const u of [-1.18,1.18])pipe([u,.16,v],[u,1.65,v],.068,red);
   pipe([-1.18,1.65,v],[1.18,1.65,v],.075,red);
   for(let j=-7;j<=7;j++)pipe([j*.166,1.62,v],[j*.166,.19,v+k*1.05],.015,bone,4);
   for(let j=0;j<8;j++)pipe([-1.17,1.62-j*.2,v+k*j*.15],[1.17,1.62-j*.2,v+k*j*.15],.015,bone,4);
   for(let j=-1;j<=1;j+=2)for(let i=0;i<5;i++)
    pipe([j*1.17,1.62-i*.33,v],[j*1.17,1.62-i*.33,v+k*i*.24],.022,bone,4);
  }
  ring(0,.155,0,3.5,.34,a.x<0?red:0x1561ae,1,40);
  for(let i=0;i<10;i++){
   const p=(j,r)=>at(Math.cos(j*tau/10)*r,.165,Math.sin(j*tau/10)*r);
   q.quad([at(0,.165,0),p(i,i%2?1.25:2.96),p(i+.5,1.72),p(i+1,i%2?2.96:1.25)],a.x<0?red:0x1561ae);
  }
 }
}
