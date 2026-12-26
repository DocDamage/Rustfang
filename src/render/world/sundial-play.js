// Burgundy posts, tan flume and climbing nets on the east play surface. Infant swings and spring riders west.
import { framed,drawBeam } from '../arena/boxes.js';
import { column } from './stonework.js';

const steel=0x43616b,wine=0x762e31,green=0x126557,ochre=0xd9a863,ink=0x363037,red=0xae4634;
function kit(q,s){
  const frame=framed(s),at=(u,h,v)=>frame(u,s.y+h,v);
  const box=(u,v,w,d,b,t,col)=>{
    const [x,,z]=at(u,0,v);
    drawBeam(q,{x,z,y0:s.y+b,y1:s.y+t,yaw:s.yaw,hx:w/2,hz:d/2},col,'plain',100);
  };
  const rail=(a,b,w,col)=>{
    for(const [u,h,v] of [[w/2,0,0],[0,w/2,w/2]]){
      const p=(k,i)=>at(k[0]+i*u,k[1]+i*h,k[2]+i*v);
      q.quad([p(a,1),p(a,-1),p(b,-1),p(b,1)],col);
    }
  };
  return {at,box,rail};
}
function swings(q,s,detail){
  const {box,rail}=kit(q,s),r=s.w/2,h=s.h;
  for(const u of [-r,r]){
    for(const v of [-.95,.95])rail([u,-.47,v],[u,h,0],.137,green);
    box(u,0,.098,1.27,.98,1.051,green);
  }
  box(0,0,s.w+.16,.128,h-.12,h,green);
  const n=Math.round(s.w/2.25);
  for(let i=0;i<n;i++){
    const u=-r+(i+.5)*s.w/n,v=(i%2?1:-1)*.17;
    for(const d of [-.204,.204]){
      rail([u+d,.54,v],[u+d*1.55,h-.06,0],.033,ink);
      if(detail)box(u+d*1.55,0,.101,.18,h-.167,h+.038,steel);
    }
    box(u,v,.46,.238,.495,.555,ink);
    if(n===2){
      box(u,v-.132,.466,.039,.55,.811,ink);
      box(u,v+.119,.466,.042,.742,.799,ink);
    }
  }
}
function slide(q,s,detail){
  const {at,rail}=kit(q,s);
  const path=(t,v,b)=>{
    const a=Math.PI*.525*t;
    return at(-4.98-1.69*Math.sin(a)-v*Math.sin(a),
      .287+1.883*(1-3*t*t+2*t*t*t)+b,1.69*(1-Math.cos(a))-v*Math.cos(a));
  };
  const n=detail?24:8;
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n;
    for(let j=0;j<8;j++){
      const pt=(t,k)=>path(t,.417*Math.sin(k*.37),.394*(1-Math.cos(k*.37)));
      q.quad([pt(u,j-4),pt(v,j-4),pt(v,j-3),pt(u,j-3)],j===0||j===7?0xf6c779:ochre);
    }
  }
  for(const d of [-1,1])rail([-5.003,2.2,.433*d],[-5.003,3.081,.433*d],.093,ochre);
  boxLintel(q,s);
}
function boxLintel(q,s){
  const {box}=kit(q,s);
  box(-5.003,0,.14,.947,3.077,3.238,ochre);
  box(-6.444,.845,.097,.095,-.52,.823,steel);
  box(-6.665,1.767,.105,.101,-.5,.281,steel);
}
function towers(q,{play:s,towers},detail){
  const {at,box,rail}=kit(q,s);
  for(const [u,h] of towers){
    box(u,0,1.251,1.251,h-.135,h,ink);
    for(const x of [-.598,.598])for(const z of [-.592,.592]){
      box(u+x,z,.125,.125,-.47,h+1.036,wine);
      if(detail)box(u+x,z,.143,.143,h+.895,h+.974,red);
    }
    for(const side of [-1,1]){
      if(side===1&&u===-2.28)continue;
      box(u,.596*side,1.081,.055,h+.081,h+.846,ochre);
      if(detail){
        for(const x of [-.39,.39])box(u+x,.633*side,.061,.032,h+.131,h+.791,0xc38748);
      }
    }
  }
  for(let i=0;i<3;i++){
    const [a,h]=towers[i],[b,H]=towers[i+1],net=i===2,n=net?13:21;
    const path=t=>[a+.577+t*(b-a-1.154),h+(H-h)*t-(net?.681*4*t*(1-t):0)];
    for(const side of [-.496,.496]){
      const post=(j,v)=>[path(j/n)[0],path(j/n)[1]+v,side];
      for(let k=0;k<n;k++){
        const [x,y]=path(k/n),[X,Y]=path((k+1)/n);
        if(net||side<0)rail([x,y,-.51],[x,y,.51],net?.041:.183,net?red:steel);
        rail(post(k,.83),post(k+1,.83),net?.04:.074,net?red:ochre);
        rail(post(k,0),post(k+1,0),.058,net?red:ink);
        if(detail)rail(post(k,0),post(k+1,.84),net?.024:.044,net?red:ochre);
        if(detail&&net)rail(post(k+1,0),post(k,.84),.019,red);
        if(!net)q.quad([at(x,y,0),at(X,Y,0),at(X,Y,side),at(x,y,side)],steel);
      }
    }
  }
  const wall=(u,t)=>at(-2.28+u,1.68*t,1.158-.569*t);
  q.quad([wall(-.528,0),wall(.528,0),wall(.528,1),wall(-.528,1)],0x32656a);
  for(let i=0;i<10;i++){
    const h=.162+i*.137;
    box(-2.28+(i%2?-.201:.201),1.184-.342*h,.161,.158,h,h+.082,0xd6b27f);
  }
  for(const side of [-.404,.404])rail([2.91,-.21,side],[2.91,1.49,side],.064,wine);
  for(let j=0;j<5;j++)box(2.88,0,.084,.86,j*.259+.13,j*.259+.198,ink);
  slide(q,s,detail);
}
function toddler(q,s){
  const {box,rail}=kit(q,s),wood=0xb8a789;
  box(0,0,1.73,1.63,.58,.71,wood);
  for(const side of [-.78,.78]){
    box(0,side,1.73,.078,1.334,1.442,wood);
    for(let i=-3;i<4;i++)box(.262*i,side,.106,.115,.67,1.37,wood);
    for(const u of [-.771,.771])box(u,side,.137,.147,-.27,1.5,wood);
    rail([.793,.749,side*.423],[2.669,.187,side*.423],.108,0x2b51b6);
    rail([-.74,1.34,side*.56],[-2.45,.638,side*.56],.084,wood);
  }
  for(let j=0;j<5;j++)box(-2.24+.316*j,0,.352,.85,-.35,.125+j*.112,wood);
  for(let k=-3;k<=3;k++)rail([.805,.689,k*.087],[2.682,.129,k*.087],.124,0x426ecf);
  box(2.889,0,.479,.71,.051,.138,0x3d6eca);
}
function rider(q,s,i){
  const {box,at}=kit(q,s),c=i?0x25866f:0xd14967;
  column(q,s.x,s.z,.091,.107,s.y-.26,s.y+.36,ink);
  for(let j=0;j<4;j++)column(q,s.x,s.z,.125,.124,s.y+.09*j,s.y+.09*j+.034,steel);
  box(0,0,.542,.36,.426,.488,ochre);
  for(const v of [-.178,.178]){
    const p=(u,h)=>at(u,h,v);
    q.quad([p(-.358,.341),p(.343,.341),p(.337,.64),p(-.412,.669)],c);
    q.quad([p(-.412,.669),p(.337,.64),p(.218,.829),p(-.273,.787)],c);
    q.quad([p(.274,.526),p(.491,.511),p(.49,.7),p(.277,.787)],c);
    if(i)q.quad([p(.437,.681),p(.487,.659),p(.527,.883),p(.502,.82)],ochre);
    box(.361,v,.049,.062,.662,.721,ink);
    box(-.213,v,.146,.047,.259,.43,c);
  }
  box(.134,0,.07,.608,.689,.767,ochre);
}
export function playYards(q,site,detail){
  for(const s of site.swings)swings(q,s,detail);
  for(const [i,s] of site.riders.entries())rider(q,s,i);
  towers(q,site,detail);toddler(q,site.toddler);
}
