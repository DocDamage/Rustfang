import {fan,flag} from './sideline.js';
import {iron,white,steel,sun,red,sides,pi} from './kit.js';

// Follow the existing steps, aisle openings and entrance tunnels.
export function bowl(k,a,sign){
 const {box,oval,rod,rng}=k,ashe=a.arena,citi=a.style==='queens',radius=ashe?27:74;
 const tint=citi?0x275b4a:ashe?0x1e589a:0x243d61,rail=citi?0xf08a41:white;
 for(let i=0;i<56;i++){
  const t=i*pi/28,c=Math.cos(t),s=Math.sin(t),low=!ashe&&c<-.46;
  const skip=i%14===0||ashe&&(i%14===1||i%14===13);
  const place=(u,v)=>[u*c+v*s,v*c-u*s];
  const H=low?14:ashe?39:29,back=radius+(ashe?39:28);
  const width=r=>r*2*Math.tan(pi/56);
  if(!skip){
   for(let tier=0;tier<(low?1:ashe?3:2);tier++){
    const r=radius+tier*13,y=tier*12;
    for(let row=0;row<7;row++){
     const v=r+row*1.8,Y=y+1.83+row*1.13,n=Math.floor((width(v)-.4)/.86);
     for(let j=0;j<n;j++){
      if(i%4===0&&j===Math.floor(n/2))continue;
      const u=(j-(n-1)*.5)*.86;
      box(...place(u,v+.305),Y,.764,.16,.68,j%3?tint:0x466784,t);
      box(...place(u,v-.064),Y+.035,.74,.64,.11,tint,t);
      if(rng()<(ashe?.68:.51))fan(k,...place(u,v-.158),Y+.108,t+pi,rng()<.51?white:tint,true,true);
     }
    }
    box(...place(0,r-.98),y+1.8,width(r),.1,.08,rail,t);
    for(const u of sides)box(...place(u*width(r)*.42,r-.98),y+1.1,.08,.1,.75,steel,t);
    if(i%3!==0)sign.ribbon(...place(0,r+7.42),y+11.67,width(r+7.4)-.11,.81,t+pi,(i+tier)%3);
    for(let j=-2;j<=2;j++)box(...place(j*width(r+11)*.19,r+10.95),y+9.7,.097,.12,1.82,iron,t);
   }
   if(!ashe){
    // Distinct brick arch bays in Queens and a scalloped parapet in the Bronx.
    const v=back+(citi?1.96:-9);
    for(let j=-2;j<=2;j++){
     const X=j*width(v)*.183,z=citi?H-5:H+.2;
     for(const q of sides)box(...place(X+q*.78,v),z,.124,.17,citi?2.4:1.25,rail,t);
     for(let b=0;b<6;b++){
      const node=j=>[...place(X+.78*Math.cos(j*pi/6),v),z+(citi?2.4:1.25)+.75*Math.sin(j*pi/6)];
      rod(...node(b),...node(b+1),.092,rail);
     }
    }
   }
  }else{
   for(const q of sides)box(...place(q*(width(back)*.5-.83),back+1.41),.04,.65,.65,7.96,tint,t);
   sign.ribbon(...place(0,back-1.55),9.4,width(back)-1.4,1.37,t+pi,1);
  }
  if(i%4===2){
   flag(k,...place(0,back-2),i%8===2?tint:rail,H+6);
   if(ashe){
    const node=v=>[...place(0,v),40.3+(64-v)*.1];
    rod(...node(64),...node(39),.26,steel);
    for(let j=0;j<6;j++){
     const v=64-j*4;
     rod(...node(v),...place(0,v-4),40.31,.14,white);
    }
   }
  }
 }
 sign.board(0,ashe?-26.55:-74.56,20.87,ashe?18.25:39.62,10.92);
 if(ashe)return;
 for(const s of sides){
  for(let j=0;j<18;j++){
   const t=s*(j+.54)*.077,r=71.6,u=Math.sin(t)*r,v=-Math.cos(t)*r;
   if(j===0)continue;
   box(u,v,0,5.65,.38,2.62,tint,-t);
   box(u,v,2.62,5.7,.46,.14,sun,-t);
   if(j%2)sign.ribbon(u-.22*Math.sin(t),v+.22*Math.cos(t),1.43,5.37,1.34,-t,j%3);
  }
  for(const x of [0,.49])rod(s*(64.8+x),-25,.06,s*(64.8+x),-25,19,.075,sun);
  for(let h=3;h<19;h+=.6)rod(s*64.8,-25,h,s*65.3,-25,h+.31,.041,sun);
 }
 if(citi){
  oval(19,-70.3,6.8,5,4.7,5.1,red);oval(20,-70,9.13,2.2,1.8,1.21,0x429059);
  box(19,-70,0,5,4.8,4.9,iron);
 }
}

export function terrace(k,x,z,s,rows,tint,sign){
 const {box,rod,rng}=k;
 for(let j=0;j<rows;j++){
  const X=x+s*j*.86,y=.66+j*.48;
  for(let i=-7;i<=7;i++){
   if(!i)continue;
   const Z=z+i*.648;
   box(X+s*.22,Z,y,.088,.58,.38,tint);
   if(rng()<.72)fan(k,X-s*.056,Z,y,-s*pi/2,tint,true,j>3);
  }
  for(const q of sides)rod(X,z+5.35*q,y,X,z+5.35*q,y+.84,.034,iron);
 }
 const back=x+s*(rows-.56),y=(rows-1)*.48+.66;
 for(const q of sides)rod(x,z+q*5.35,1.5,back,z+q*5.35,y+.84,.04,steel);
 rod(back,z-5.35,y+.84,back,z+5.35,y+.84,.04,steel);
 sign.ribbon(x-s*.46,z,.32,10.8,.53,-s*pi/2,z>0?1:0);
}

// Same sections and tread heights as the campus collision geometry.
export function college(k,a,p,sign){
 const {rng,rod,flat}=k;
 if(a.title==='Yale Bowl'){
  for(let i=0;i<48;i++){
   if(i%12===0)continue;
   const t=i*pi/24,s=Math.sin(t),c=Math.cos(t);
   const place=(u,d)=>[(72+d)*s+u*c,(95+d)*c-u*s];
   for(let j=0;j<15;j++){
    const d=(j-7)*3.35,w=(49+j*3.35+23*s*s)*pi/24,y=1.26+j*.94;
    for(let u=-w*.5+.69;u<w*.5-.38;u+=.84){
     if(rng()<.54)fan(k,...place(u,d),y,t+pi,j%3?p.primary:white,true,true);
    }
    if(j%3===0)rod(...place(-w*.43,d-1),y-.35,...place(-w*.43,d-1),y+.76,.051,steel);
   }
   const A=place(-3,-24.62),B=place(-6.2,24.6);
   rod(...A,1.58,...B,15.48,.06,white);
   if(i%2===0)flag(k,...place(0,25.2),p.primary,18);
  }
  sign.board(0,-96.73,21.5,31,8.8);
 }else if(a.title==='DellaCamera Stadium'){
  const banks=[[-38.6,0,78,16],[38.76,0,40.43,10],[38.76,30.6,17.43,7],[38.76,-30.6,17.43,7]];
  for(const [x,z,w,rows] of banks){
   const dir=Math.sign(x),bays=x<0?7:Math.max(2,Math.round(w/8.7)),bw=w/bays,y=flat(x,z);
   for(let i=0;i<rows;i++)for(let j=0;j<bays;j++){
    for(let u=1;u<bw-.7;u+=.77)if(rng()<.68){
     fan(k,x+dir*.69*(i+.5),z+j*bw+u-w/2,y+.158+.311*(i+1),-dir*pi/2,p.primary,true,i>2);
    }
   }
  }
 }else if(a.title==='Kathy Zolad Stadium'){
  for(const q of sides){
   const z=-26.48+q*7.4,y=flat(37.06,z);
   for(let i=0;i<9;i++)for(let j=-8;j<=8;j++)if(rng()<.65){
    fan(k,37.06-1.818+i*.497,z+j*.77,y+.29+i*.349,-pi/2,p.primary,true,i>3);
   }
  }
 }
}
