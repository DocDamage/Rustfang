// Local Y starts at the top of the pedestal. +Z faces the observation axis.
import {unit,tau} from '../world/grift-kit.js';
export const yaw=Math.PI/2+.157, X=24567,Z=3555,H=710;
const ivory=0xeee9d6,light=0xfffaea,stone=0xd4d5c7,shade=0xb3b7ac,hair=0x979e97,dark=0x676f70;
const {sin,cos,abs,pow,sign}=Math;
export function redeemer(p){
  const b=unit(p,X,Z,'Cristo Redentor',yaw),base=H+8;
  const point=([x,y,z])=>{const [u,v]=b.at(x,z);return [u,base+y,v];};
  const panel=(pts,c)=>b.a.art.push(['panel',pts.map(point),c]);
  const line=(a,d,r,c,end=r)=>b.pipe([a[0],a[1]+base,a[2]],[d[0],d[1]+base,d[2]],r,c,7,end);
  const oval=(x,y,z,w,h,d,c)=>b.ball(x,base+y,z,w,c,h,d);
  // Connect closed cross sections. Each profile samples the same angular stations.
  function loft(rows,n,at,color){
    let prev;
    rows.forEach((row,i)=>{
      const ring=Array.from({length:n},(_,j)=>at(row,j*tau/n,j));
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        panel([prev[j],prev[k],ring[k],ring[j]],typeof color==='function'?color(i,j):color);
      }
      prev=ring;
    });
  }
  const sq=a=>sign(a)*pow(abs(a),.62);
  const profile=([y,w,d,z=0],a)=>[w*sq(sin(a)),y,z+d*sq(cos(a))];
  loft([[0,3.05,2.26],[.38,3.04,2.25],[6,2.95,2],[12,2.9,1.82],[19,3.08,1.98],
    [22.7,3.57,2.18],[24,3.46,1.95],[24.95,2.45,1.64],[25.35,1.32,1.32],[25.5,.05,.05]],80,
    (row,a,j)=>{
      const q=profile(row,a),f=(j%4===0?-.13:.04)*Math.max(0,1-row[0]/17);
      q[0]+=f*sin(a);q[2]+=f*cos(a);return q;
    },(i,j)=>i<4&&j%4===0?shade:stone);
  b.hit(0,0,5.85,3.98,base,24.7);
  // Folded mantle with a descending diagonal hem, then the long narrow stole.
  function fabric(cols,rows,at,col){
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=i/cols,c=(i+1)/cols,u=j/rows,v=(j+1)/rows;
      panel([at(a,u),at(c,u),at(c,v),at(a,v)],col(i,j));
    }
  }
  for(const side of [-1,1]){
    fabric(48,18,(s,t)=>{
      const x=s*2-1,edge=abs(x)**4,hem=8.5-2.25*x+.4*cos(x*3);
      return [3.08*x,hem+(24.45-hem)*t,side*(2.12+.32*t-.86*edge+
        .13*cos(17*(t+x*.22))+.09*sin(26*(s+.18*t)))];
    },(i,j)=>j===0?shade:ivory);
    fabric(12,12,(s,t)=>[side*(1.3+s*1.75+.19*t),9.2+15.6*t-.45*s,
      side*(2.49+.21*t+.09*sin(s*11)-.51*s**4)],i=>i===0?shade:light);
    // Cowl loops beneath the shoulders.
    for(let r=0;r<3;r++)for(let i=0;i<24;i++){
      const pt=k=>{const x=k/12-1;return [x*(3.42-r*.35),18.75+r*1.4+3.33*x*x,side*(2.58-.65*x**4)];};
      line(pt(i),pt(i+1),.13,ivory);
    }
    loft([[2.55,21.72,3.02,2.08],[3.65,21.93,2.88,2.02],[5.4,22.04,2.42,1.71],
      [7,21.7,2.26,1.53],[9.4,21.47,2.09,1.32],[10.9,21.32,2.14,1.27],
      [11.9,21.86,1.46,1.03],[12.45,22.38,.77,.8],[12.48,22.38,.05,.05]],32,
      ([x,y,h,d],a)=>[side*(x+.75*sin(a)),y+h*sq(sin(a)),(d+.12*cos(x*4+3*sin(a)))*sq(cos(a))],ivory);
    // Pleated sleeves sweep from the upper arm towards the low cuff.
    for(const face of [-1,1])fabric(52,18,(u,v)=>{
      const x=3+8.75*u+(v-.5)*1.22;
      const drape=1.1-.52*u;
      const y=19.42+.54*Math.sin(u*3.14)+(5.28-1.82*u)*v;
      const wave=cos(23*(u+.17*v-.053*v*v));
      return [side*x,y,face*((2.07-.86*u)*(.68+.35*sin(v*3.14))+.19*wave*drape)];
    },(i,j)=>j===0?shade:ivory);
    b.hit(side*7.35,0,9.4,2.75,base+19.8,4.1);
    b.hit(side*13.85,0,4.3,1.15,base+21.5,1.66);
    oval(side*13.1,22.32,.06,1.22,.84,.49,stone);
    for(let j=0;j<4;j++){
      const y=22.77-.385*j,end=16-[.26,0,.12,.51][j];
      line([side*13.52,y,.11],[side*14.84,y-.15,.22],.218,ivory,.192);
      line([side*14.84,y-.15,.22],[side*(end-.15),y-.26,.31],.19,ivory,.15);
      oval(side*(end-.15),y-.26,.31,.15,.15,.15,ivory);
    }
    line([side*12.78,22.75,.34],[side*13.59,23.07,.76],.29,stone,.23);
    line([side*13.59,23.07,.76],[side*14.22,22.91,.83],.23,ivory,.14);
    oval(side*13.23,22.28,.552,.14,.13,.03,hair);
  }
  // Raised heart and collar.
  for(const s of [-1,1])oval(s*.22,22.48,2.61,.33,.34,.15,light);
  line([0,22.4,2.63],[0,21.77,2.65],.48,ivory,.025);
  loft([[24,1.14,1.18],[27,1.19,1.12]],20,profile,shade);
  loft([[24.35,.58,.57,1.22],[24.88,1.05,.95,1],[26.1,1.37,1.29,.86],[27.42,1.53,1.48,.59],
    [28.66,1.61,1.52,.31],[29.52,1.13,1.26,.17],[29.86,.16,.19,.12]],32,profile,ivory);
  b.hit(0,.5,3.26,3.28,base+24.7,5.25);
  // Parted hair, cheek planes and a downward gaze.
  for(const s of [-1,1]){
    fabric(24,14,(a,t)=>{
      const r=a*Math.PI,low=29.05-4.34*Math.min(1,Math.max(0,(a-.225)*7))+.08*cos(12*r);
      const radius=(1.86+.055*sin(r*28)+.18*(1-t))*Math.sqrt(1-t*t);
      return [s*sin(r)*radius,low+(30-low)*t,.13+cos(r)*radius];
    },i=>i%3===0?shade:stone);
    line([s*.09,27.46,2.19],[s*1.34,27.69,1.63],.235,light,.11);
    line([s*.24,27.24,2.24],[s*1.18,27.4,1.89],.137,dark,.065);
    line([s*.25,27.12,2.13],[s*1.08,27.24,1.94],.088,shade,.05);
    line([s*1.26,26.67,1.73],[s*.81,25.19,1.94],.26,shade,.31);
    line([s*.03,26.06,2.27],[s*.85,25.77,2.05],.133,hair,.11);
    for(let j=0;j<6;j++)line([s*(j+.35)*.151,25.55,2.11-.034*j],[s*j*.091,24.48+.09*j,2.03-.04*j],.115,shade,.065);
  }
  oval(0,29.07,.05,1.62,.92,1.57,stone);
  line([0,27.65,2],[0,26.39,2.51],.15,stone,.31);
  line([-.56,25.63,2.21],[.56,25.63,2.21],.062,dark);
  line([-.4,25.51,2.2],[.4,25.51,2.2],.09,ivory);
  return b.a;
}
