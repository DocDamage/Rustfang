import {unit,canopy,tau,red,ink,milk,gold,blue,pink,cyan,sky,wood,leaf,candy} from './grift-kit.js';

export function wheel(p,x,z){
  const b=unit(p,x,z,'last penny wheel');
  for(const k of [-1,1])for(const j of [-1,1]){
    b.box(k*16,j*6,6,5,0,4,ink);
    b.pipe([k*16,3,j*6],[0,37,j*4],1.25,cyan);
    b.pipe([k*16,3,j*6],[0,15,j*5],.5,gold);
  }
  b.box(0,0,4,11,35,4,gold);
  for(let j=-7;j<=7;j++){
    const h=Math.sqrt(32**2-(4*j)**2);
    b.hit(4*j,0,4,4,37-h,h*2);
  }
  b.a.motion='wheel';
}
export function spinner(p,x,z,space=false){
  const b=unit(p,x,z,space?'orbital junk':'merry go broke');
  b.box(0,0,4,4,0,12,gold);
  b.pipe([0,0,0],[0,.48,0],15,ink,32);
  b.pipe([0,.48,0],[0,.67,0],14,gold,32);
  if(!space)canopy(b,10,16,9,pink);
  else b.ball(0,15,0,5,cyan);
  b.a.motion=space?'orbit':'spin';
}
export function circuit(p,rail=false){
  const n=rail?48:40,route={rail,n,segments:[]};
  const curve=i=>{
    const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
    const edge=128/Math.max(Math.abs(c),Math.abs(s));
    return rail?[edge*c,14,edge*s]:[310+105*c,23+12*Math.sin(3*a)+4*s,310+79*s];
  };
  for(let i=0;i<n;i++){
    const [x,y,z]=curve(i),[X,Y,Z]=curve(i+1),l=Math.hypot(X-x,Z-z);
    const b=unit(p,x,z,rail?'sky shuttle':'coaster',Math.atan2(X-x,Z-z));
    route.segments.push(b.a);
    b.box(0,0,1.3,1.3,0,y,rail?milk:cyan);
    b.box(0,0,5,1,y-1.4,1,ink);
    for(const k of [-1,1]){
      b.pipe([0,y-6,0],[k*2,y,0],.32,ink);
      b.pipe([k*1.6,y,0],[k*1.6,Y,l],.27,rail?cyan:red);
    }
    for(let j=0;j<6;j++){
      const h=y+(Y-y)*(j+.5)/6;
      b.box(0,l*(j+.5)/6,rail?3.1:1,l/6+.08,h-.85,.8,rail?ink:gold);
      if(!rail)b.paint(0,l*j/6,4,.4,h-.55,.32,milk);
    }
  }
  route.segments[0].train=route;
}
export function splash(p,x,z,ice){
  const b=unit(p,x,z-54,'slide tower'),col=ice?blue:red;
  b.box(0,0,20,16,32,2,col);
  for(const j of [-1,1])for(const k of [-1,1])b.box(j*8,k*6,1.4,1.4,0,32,ink);
  for(let j=0;j<32;j++)b.box(0,-j*.9-7,6,1,31-j,1.2,milk);
  canopy(b,41,14,10,col);
  for(const j of [-1,1])b.box(j*8,-6,1,1,34,7,cyan);
  const at=(i,j)=>[x+j*6+Math.sin(i*Math.PI/9)*(ice?5:34),2+32*(1-i/27)**2,z-46+i*4];
  const lanes=[-1,0,1].map(j=>({label:(ice?'Frostbite':'Splash Tax')+' • '+(j+2),
    path:Array.from({length:28},(_,i)=>at(i,j)),hosts:[b.a]}));
  (p.slides??=[]).push(...lanes);
  for(let j=-1;j<=1;j++)for(let i=0;i<27;i+=3){
    const [X,H,Z]=at(i,j),s=unit(p,X,Z,'flume section');
    lanes[j+1].hosts.push(s.a);
    s.box(0,0,.65,.65,0,H,ink);
    for(let k=i;k<i+3;k++){
      const [u,h,v]=at(k,j),[U,L,V]=at(k+1,j);
      const c=j===0?gold:ice?sky:pink;
      s.pipe([u-X,h,v-Z],[U-X,L,V-Z],2.45,c,12);
      s.box((u+U)/2-X,(v+V)/2-Z,4,Math.hypot(U-u,V-v),(h+L)/2-1.6,3.2,c,Math.atan2(U-u,V-v),true);
      if(k%3===0)s.pipe([u-X,h,v-Z],[u-X+(U-u)*.09,h+(L-h)*.09,v-Z+.36],2.62,milk,12);
    }
  }
  for(const k of [-1,1])for(let i=0;i<9;i++){
    const s=unit(p,x+k*(66+i%3*15),z+40-i*15,ice?'glacier':'reef'),h=10+(i*17)%30;
    s.box(0,0,9,9,0,h*.65,ice?sky:wood);
    s.pipe([0,0,0],[0,h,0],12,ice?milk:0xaa5937,6,.2);
    if(!ice)s.ball(0,h,0,4,leaf);
  }
}
export function orbit(p,x,z){
  const b=unit(p,x,z,'debt planet');
  b.box(0,0,13,13,0,19,ink);
  b.pipe([0,0,0],[0,18,0],14,blue,12,9);
  b.ball(0,38,0,26,0x80c8fa);
  for(let i=0;i<15;i++){
    const y=13+i*3.55,w=Math.sqrt(Math.max(1,26**2-(y-38)**2))*1.55;
    // Inscribed collision bands within the sphere.
    b.hit(0,0,w,w,y,3.55);
  }
  for(let j=0;j<48;j++){
    const point=i=>[38*Math.cos(i*tau/48),38+14*Math.cos(i*tau/48),34*Math.sin(i*tau/48)];
    b.pipe(point(j),point(j+1),1.5,j%4?gold:pink);
    if(j%6===0)b.ball(...point(j),3,red);
  }
  for(const k of [-1,1]){
    const r=unit(p,x+68*k,z+10,'rocket');
    r.box(0,0,6,6,0,42,milk);
    r.pipe([0,0,0],[0,42,0],6,milk,12,5);
    r.pipe([0,42,0],[0,56,0],5,red,12,.2);
    for(let j=0;j<5;j++)r.ball(0,17+j*5,5.3,1.8,blue);
    for(const s of [-1,1])r.pipe([s*8,0,0],[s*4,16,0],3,red,5,1);
  }
}
export function wild(p,x,z){
  const b=unit(p,x,z,'money tree');
  b.box(0,0,13,13,0,44,wood);
  b.pipe([0,0,0],[0,51,0],14,wood,11,6);
  for(let i=0;i<18;i++){
    const u=Math.cos(i*2.4),v=Math.sin(i*2.4),r=18+i%4*6,h=65-i*1.45;
    b.pipe([0,21,0],[r*u,h,r*v],4,wood,6,2);
    b.pipe([0,14,0],[26*u,0,26*v],4,wood,6,1);
    b.ball(r*u,h,r*v,15,[leaf,0x579742,0x86ba38][i%3],10);
    b.ball(r*u,h-10,r*v,2,gold);
  }
  for(const k of [-1,1]){
    const t=unit(p,x+83*k,z+10,'sun temple');
    for(let j=0;j<10;j++)t.box(0,0,50-j*4,50-j*4,3*j,3,j%2?wood:0xc48744);
    for(let j=0;j<30;j++)t.box(0,35-j,7,1,0,j+1,milk);
    t.ball(0,34,0,6,gold);
  }
}
