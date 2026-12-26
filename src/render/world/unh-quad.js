// The six converging paths and inset seal follow the w5 orthophoto and UNH's Maxcy Quad photos.
import { column } from './stonework.js';
import { lettering } from './york-type.js';

export function maxcyQuad(q,{land,lights,seal},detail){
  const [x,z]=seal;
  const stone=0xddd1b8,white=0xe4e1ce,silver=0xbcbdb7,brass=0xdfae64,bronze=0x695346;
  function path(a,b,w){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=Math.ceil(length/1.73);
    const p=(i,k)=>{
      const u=a[0]+dx*i/n+dz*w*k/length,v=a[1]+dz*i/n-dx*w*k/length;
      return [u,land(u,v)+.118,v];
    };
    for(let i=0;i<n;i++)q.quad([p(i,-1),p(i,1),p(i+1,1),p(i+1,-1)],i%3?stone:0xdaceb5);
  }
  const a=[-3895.4,1874.5],b=[-3854.54,1872.72],c=[-3850.64,1968.4],d=[-3893.1,1970.32];
  const field=(u,v)=>{
    const x=a[0]+u*(b[0]-a[0])+v*(d[0]-a[0]),z=a[1]+u*(b[1]-a[1])+v*(d[1]-a[1]);
    return [x,land(x,z)+.081,z];
  };
  for(let i=0;i<20;i++)for(let j=0;j<48;j++){
    const u=i/20,v=j/48;
    q.quad([field(u,v),field(u,v+1/48),field(u+.05,v+1/48),field(u+.05,v)],j%4<2?0x718445:0x768846);
  }
  for(const p of [a,b,c,d,[-3898.5,1915.95],[-3842.49,1917.15]])path(p,seal,1.46);
  for(const [p,r] of [[a,b],[b,c],[c,d],[d,a]])path(p,r,1.65);
  function annulus(lo,hi,color,n=56){
    const pt=(i,r)=>{
      const t=i*2*Math.PI/n,u=x+r*Math.cos(t),v=z+r*Math.sin(t);
      return [u,land(u,v)+.193,v];
    };
    for(let i=0;i<n;i++){
      const ink=hi===4.11&&i%4===0?stone:color;
      q.quad([pt(i+1,hi),pt(i,hi),pt(i,lo),pt(i+1,lo)],ink);
    }
  }
  annulus(0,1.69,bronze);
  annulus(1.69,1.92,brass);
  annulus(1.92,3.74,0x979889);
  annulus(3.74,4.11,0x999786);
  annulus(4.11,4.29,0xb7824d);
  annulus(4.29,5.48,stone);
  const plaque={at:(u,h,d)=>[x-u,land(x-u,z+h)+.214+d,z+h]};
  if(detail){
    lettering(q,plaque,0,.94,.01,1.86,.161,'UNIVERSITY',brass);
    lettering(q,plaque,0,-.91,.01,1.97,.173,'NEW HAVEN',brass);
    lettering(q,plaque,0,0,.01,1.34,.62,'UNH',brass);
  }
  for(const [a,b,y] of lights){
    const lamp=(r,R,h,t,c)=>column(q,a,b,r,R,y+h,y+t,c,10);
    lamp(.18,.15,-.11,.23,silver);
    lamp(.082,.049,.21,4.035,white);
    lamp(.089,.256,4.032,4.381,0xfff6c6);
    lamp(.257,.481,4.38,4.47,white);
    lamp(.485,.43,4.47,4.571,silver);
    lamp(.442,.12,4.571,4.634,white);
  }
}
