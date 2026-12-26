// College Street, fronting the Green. The passage uses the same two surveyed wall segments as collision.
import { gateRise } from '../../stages/elm-city/college-street.js';
import { elevation,column,lead } from './stonework.js';
const red=0x9e6353,terra=0xc18b70,stone=0x965c4a,cream=0xeadac1,glass=0x3b5261;
function gateFace(q,A,B,ground,spring,top,radius){
  const {at,l,rect,box}=elevation(q,A,B);
  const r=l/2,arch=spring+gateRise(0),frieze=arch+.83;
  for(const k of [-1,1]){
    const mid=k*(r+radius)*.5;
    box(mid,(r-radius)*.5,ground-1.28,arch,.05,red);
    box(k*3.53,.26,ground-.2,top-.4,.39,stone);
    box(k*3.53,.4,ground-.39,ground+1.23,.54,terra);
    rect(k*4.55-.38,k*4.55+.38,ground+1.08,spring+.67,.13,glass);
    box(k*(radius+.11),.12,ground-.26,spring,.36,terra);
    const [x,,z]=at(k*r,ground,.05);
    const tier=(a,b,R,S,c)=>column(q,x,z,R,S,a,b,c,8,.491);
    tier(ground-.6,top+1.8,.93,.91,red);
    for(let i=0;i<6;i++)tier(ground+1.35+i*4.7,ground+1.57+i*4.7,1.07,1.07,terra);
    tier(top+1.8,top+2.15,1.03,1.07,cream);
    tier(top+2.15,top+3.06,1.07,.13,0x82af94);
    tier(top+3,top+3.72,.092,.035,0x857552);
  }
  for(let j=0;j<28;j++){
    const a=j*Math.PI/28,b=(j+1)*Math.PI/28;
    const p=(v,d,h)=>at((radius+d)*Math.cos(v),spring+(2.24+d)*Math.sin(v),h);
    const rail=v=>at(radius*Math.cos(v),arch,.05);
    q.quad([p(a,0,.05),p(b,0,.05),rail(b),rail(a)],red);
    for(const [d,h,c] of [[0,.23,stone],[.19,.31,terra],[.38,.26,stone],[.57,.43,terra]])
      q.quad([p(a,d,h),p(a,d+.19,h),p(b,d+.19,h),p(b,d,h)],c);
  }
  rect(-r,r,arch,top,0,red);box(0,r,arch+.36,frieze,.32,terra);
  const dy=(top-frieze-2)/4;
  for(let j=0;j<4;j++){
    const lo=frieze+.62+j*dy,hi=lo+dy-1.1;
    for(const k of [-1,1]){
      for(const [mid,w,n] of [[1.65,1.44,3],[4.31,.47,1]]){
        const u=k*mid;
        box(u,w+.06,lo-.13,hi+.09,.17,terra);
        rect(u-w,u+w,lo,hi,.2,lead);
        for(let i=0;i<n;i++){
          const a=u-w+2*w*i/n,b=u-w+2*w*(i+1)/n;
          rect(a+.1,b-.1,lo+.1,hi-.13,.25,glass);
          rect(a+.1,b-.1,hi-.79,hi-.69,.27,lead);
        }
      }
    }
  }
  box(0,r,top-1.85,top-1.53,.4,terra);
  for(let j=-8;j<=8;j++)box(j*.55,.16,top-1.39,top-.8,.15,stone);
  for(let j=-2;j<=2;j++){
    box(j*2.1,.61,top,top+.53,.2,red,-.46);
    box(j*2.1,.68,top+.53,top+.67,.28,terra,-.55);
  }
}
export function phelpsGate(q,{gate:g,roof}){
  const {A,B,C,D,ground,spring,top,radius,front,back,count}=g;
  for(const [a,b] of [[A,B],[C,D]])gateFace(q,a,b,ground,spring,top,radius);
  for(const [a,b] of [[B,C],[D,A]]){
    const {box,l,rect}=elevation(q,a,b);
    rect(-l/2,l/2,roof,top,0,red);box(0,l/2,top-.56,top,.27,terra);
    for(let j=-3;j<=3;j++)rect(j*2.22-.55,j*2.22+.55,top-4.52,top-1.71,.05,glass);
  }
  const pt=([x,z],y)=>[x,y,z];
  q.quad([A,D,C,B].map(p=>pt(p,top)),0x626361);
  for(const k of [-1,1]){
    const a=front(k),b=back(k);
    q.quad([pt(a,ground-1.5),pt(a,spring),pt(b,spring),pt(b,ground-1.5)],stone);
  }
  for(let j=0;j<count;j++){
    const a=2*j/count-1,b=2*(j+1)/count-1,h=t=>spring+gateRise(t);
    q.quad([pt(front(a),h(a)),pt(front(b),h(b)),pt(back(b),h(b)),pt(back(a),h(a))],j%4?red:terra);
  }
}

export function taftWall(q,A,B,lo,hi,normal,base){
  const {rect,l,box,arch}=elevation(q,A,B,normal),r=l*.5;
  rect(-r,r,lo,hi,0,base?cream:0xa04d37);
  box(0,r,hi-.44,hi,.38,cream);
  if(l<2.4)return;
  const bays=Math.max(1,Math.round(l/(base?4.22:3.18))),w=l/bays;
  for(let i=0;i<bays;i++){
    const u=-r+(i+.5)*w;
    if(base){
      box(u,w*.445,lo+.15,lo+3.8,.07,lead);
      rect(u-w*.41,u+w*.41,lo+.31,lo+3.6,.12,0x30484a);
      box(u,w*.46,lo+3.39,lo+3.83,.95,0x214b46);
      arch(u,w*.403,lo+4.83,lo+9.2,.063,0xb79a78);
      arch(u,w*.35,lo+4.98,lo+8.91,.097,glass);
      for(let k=-1;k<=1;k++)rect(u+k*.72-.06,u+k*.72+.06,lo+4.9,lo+8.59,.108,cream);
      rect(u-w*.35,u+w*.35,lo+7.7,lo+7.87,.109,cream);
      rect(u-.71,u+.71,lo+10.13,hi-.6,.11,glass);
      continue;
    }
    const step=(hi-lo)/11;
    for(let j=0;j<9;j++){
      const a=lo+j*step+.67,b=a+step*.65;
      rect(u-.79,u+.79,a,b,.055,glass);
      rect(u-.79,u+.79,a+.82,a+.94,.1,cream);
      rect(u-.76,u+.76,b-.54,b-.09,.1,0xb1b6ae);
      box(u,.91,a-.18,a,.18,cream);box(u,.88,b,b+.19,.14,cream);
    }
    const y=hi-step*2;
    box(u-w*.47,.19,y,hi,.17,cream);
    arch(u,w*.43,y+.1,hi-.79,.08,cream);arch(u,w*.34,y+.31,hi-1.12,.12,glass);
    box(u,w*.39,hi-step-.12,hi-step+.16,.25,cream);
    box(u,w*.48,hi-1.31,hi-1.08,.31,cream);
  }
  if(base)box(0,r,lo+9.41,lo+9.8,.34,0xc5ad90);
  else{
    box(0,r,hi-1.08,hi-.83,.47,cream);box(0,r,hi-(hi-lo)*2/11,hi-(hi-lo)*2/11+.34,.28,cream);
    for(let i=0;i<l-.6;i+=.56)box(i-r+.34,.135,hi-.82,hi-.51,.41,cream);
  }
}
