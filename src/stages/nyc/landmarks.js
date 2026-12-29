import {unit} from '../world/grift-kit.js';
const grid=-.506,stone=0xc7b599,metal=0x485866,light=0xffdb7a;
const level=(p,x,z)=>p.colliders.land.surfaceHeightAt(x,z);
function empire(p){
  const x=-44.6,z=1061.4,y=level(p,x,z);
  const parts=[[0,22,127,59],[22,53,105,52],[53,69,78,46],[69,197,60,41],[197,259,54,38],
    [259,311,47,33],[311,320,39,28]];
  for(const [h,H,w,d] of parts){
    const b=unit(p,x,z,'Empire State Building',grid);
    b.box(0,0,w,d,y+h,H-h,stone);
    b.paint(0,0,w+.85,d+.85,y+H-.8,.88,0xf1d9a9);
    for(const k of [-1,1]){
      for(let u=-w/2+2.4;u<w/2-1;u+=3.05)b.paint(u,k*d/2,1.5,.32,y+h+1,H-h-2,0x425562);
      for(let v=-d/2+2.4;v<d/2-1;v+=3.05)b.paint(k*w/2,v,.32,1.5,y+h+1,H-h-2,0x425562);
      for(let j=h+3.6;j<H;j+=3.64){
        b.paint(0,k*d/2,w,.49,y+j,.6,stone);
        b.paint(k*w/2,0,.49,d,y+j,.6,stone);
      }
    }
  }
  const b=unit(p,x,z,'Empire State · crown',grid);
  for(const [h,H,r,R,c] of [[320,332,14,11,stone],[332,354,10,5,light],[354,373,5,3,metal],
    [373,381,3,2,stone],[381,443.2,1.6,.36,metal]]){
    b.pipe([0,y+h,0],[0,y+H,0],r,c,16,R);b.hit(0,0,2*r,2*r,y+h,H-h);
  }
  for(let j=0;j<12;j++)b.pipe([0,y+389+j*4,0],[0,y+390+j*4,0],1.7,j%2?0xbb3624:light);
  b.ball(0,y+443.2,0,.78,0xff3914);
}
function freedom(p){
  const x=-2371,z=4997,y=level(p,x,z),yaw=-.475;
  const b=unit(p,x,z,'One World Trade Center · podium',yaw);
  b.box(0,0,65,65,y-2,58,0x657b8a);
  for(let i=-31;i<=31;i+=2)for(const k of [-1,1]){
    b.paint(i,k*32.5,.56,.4,y,56,0xb6dae5);b.paint(k*32.5,i,.4,.56,y,56,0xb6dae5);
  }
  // The square podium transitions to a rotated square at the parapet.
  for(let i=0;i<12;i++){
    const a=unit(p,x,z,'One World Trade Center · glass',yaw),lo=i/12,hi=(i+1)/12;
    const pt=(k,t)=>{
      const theta=Math.PI/2*Math.floor(k/2)+Math.PI/4,beta=Math.PI/2*Math.ceil(k/2);
      const [u,v]=a.at(45.96*(1-t)*Math.cos(theta)+32.5*t*Math.cos(beta),
        45.96*(1-t)*Math.sin(theta)+32.5*t*Math.sin(beta));
      return [u,y+56+361*t,v];
    };
    for(let k=0;k<8;k++){
      a.a.art.push(['panel',[pt(k,lo),pt(k+1,lo),pt(k+1,hi),pt(k,hi)],k%2?0x457793:0x85b3c9]);
      for(let j=0;j<8;j++){
        const t=lo+j/96;
        a.a.art.push(['panel',[pt(k,t),pt(k+1,t),pt(k+1,t+.0012),pt(k,t+.0012)],0xacc7d4]);
      }
    }
    a.hit(0,0,65-18*lo,65-18*lo,y+56+361*lo,361/12);
  }
  const top=unit(p,x,z,'One World Trade Center · spire',yaw+Math.PI/4);
  top.box(0,0,46,46,y+416,1.1,metal);
  for(const h of [421,425,429])top.pipe([0,y+h,0],[0,y+h+1,0],14,metal,24);
  top.pipe([0,y+417,0],[0,y+541.3,0],2.9,0xbac6ca,10,.42);
  top.hit(0,0,3,3,y+417,124.3);
  top.ball(0,y+541.3,0,.8,0xff5131);
}
function liberty(p){
  const x=-5019,z=7633,y=level(p,x,z),copper=0x53a58e,dark=0x367d70,pale=0x86c8a8;
  const b=unit(p,x,z,'Fort Wood',.85);
  for(let i=0;i<11;i++){
    const a=i*Math.PI*2/11;
    b.box(28*Math.sin(a),28*Math.cos(a),16,15,y-1,9,0x96836b,a+.73);
  }
  for(const [h,H,w] of [[0,10,46],[10,15,29],[15,20,24],[20,36,20],[36,39,23],[39,44,18],[44,47,15]]){
    b.box(0,0,w,w,y+h,H-h,stone);
    b.paint(0,0,w+.55,w+.55,y+H-.55,.55,0xe1cfb0);
  }
  for(const k of [-1,1])for(let i=-2;i<=2;i++){
    b.paint(k*10,i*3,1,1.6,y+24,10,0x544e46);b.paint(i*3,k*10,1.6,1,y+24,10,0x544e46);
  }
  const a=unit(p,x,z,'Statue of Liberty',.85);
  const rim=(i,h,r,u)=>{
    const theta=i*Math.PI/16,dr=r*(i%2?.9:1);
    const [X,Z]=a.at(u+dr*Math.cos(theta),.79*dr*Math.sin(theta));
    return [X,y+h,Z];
  };
  const folds=[[47,7,0],[52,6.4,.5],[59,5,1],[65,4,-.3],[72,5.2,0],[75,4,0],[76,1.65,0]];
  for(let j=1;j<folds.length;j++)for(let i=0;i<32;i++){
    const A=folds[j-1],B=folds[j];
    a.a.art.push(['panel',[rim(i,...A),rim(i+1,...A),rim(i+1,...B),rim(i,...B)],i%2?copper:dark]);
  }
  a.hit(0,0,8,7,y+47,35);
  a.ball(0,y+78.4,0,2.47,copper,3.2,2.23);
  a.ball(0,y+78.1,2.1,.42,pale,.68,.5);
  for(const k of [-1,1])a.ball(.84*k,y+78.65,2,.45,dark,.16,.15);
  a.pipe([0,y+80,0],[0,y+81.3,0],2.95,dark,16,2.52);
  for(let i=-3;i<=3;i++)a.pipe([0,y+80,0],[6*Math.sin(i*.47),y+80+6*Math.cos(i*.47),0],.51,pale,5,.03);
  a.pipe([-3,y+72,0],[-6,y+78,1],2.8,copper,9,1.4);
  a.pipe([-6,y+78,1],[-6.8,y+86,2],1.42,pale,9,.93);
  a.ball(-6.8,y+86,2,1.17,copper);
  a.pipe([-6.8,y+85,2],[-6.8,y+89,2],.65,dark,12,2.1);
  a.pipe([-6.8,y+89,2],[-6.1,y+93,2],1.64,0xffbf32,10,.08);
  a.hit(-6.6,1.7,2,2,y+76,16);
  a.pipe([3,y+73,0],[5.6,y+66,2],2.4,copper,10,1.65);
  a.box(4,3,4.2,.98,y+66,7,dark,-.6);
  a.ball(4.7,y+68,3,1.42,pale);
}
export function landmarks(p){empire(p);freedom(p);liberty(p);}
