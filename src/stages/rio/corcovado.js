import {access,cafe,approachLevel} from './summit-access.js';
import {unit,tau} from '../world/grift-kit.js';
import {addBlock} from '../../physics/colliders.js';
import {redeemer,X,Z,H,yaw} from './redeemer.js';

const stone=0xaca292,pale=0xe6decd,bronze=0x705741,steel=0x424e51,gold=0xc59b51;
const c=Math.cos(yaw),s=Math.sin(yaw);
const at=(u,v)=>[X+u*c+v*s,Z+v*c-u*s];
function section(p,u,v,name){
  const [x,z]=at(u,v);
  return unit(p,x,z,name,yaw);
}
export const summit='Rio · Corcovado';
// Positions face down the observation axis or back towards the monument.
export function summitGrid(){
  return [[0,41],[-2,29],[2,33],[0,16],[-8,1],[8,1]].map(([u,v])=>[...at(u,v),yaw+(v>10?Math.PI:0)]);
}
export function crest(x,z,h){
  const dx=x-X,dz=z-Z;
  if(Math.abs(dx)>116||Math.abs(dz)>80)return h;
  const u=dx*c-dz*s,v=dx*s+dz*c;
  const edge=Math.max(0,Math.abs(u)-10,Math.hypot(u,v)-14);
  const ridge=Math.max(0,Math.abs(u)-3.4,v-50,-v);
  const fall=Math.min(edge*1.56,ridge*1.85);
  const weight=Math.max(0,Math.min(1,(76-Math.hypot(dx,dz))/23));
  const cap=H-Math.min(fall,Math.max(0,-v)*.68+Math.max(0,Math.abs(u)-10)*2+Math.max(0,v-50)*1.7);
  const height=Math.min(cap,H-fall*.77);
  return approachLevel(u,v,h+(height-h)*weight);
}
function chapel(p){
  const b=section(p,0,0,'Capela de Nossa Senhora Aparecida');
  // Clipped corners and recessed portal on the railway side.
  for(let j=0;j<8;j++){
    const a=j*tau/8,w=j%2?2.29:4.86,d=j%2?4.68:4.13;
    const x=Math.sin(a)*d,z=Math.cos(a)*d;
    if(j===4){
      for(const k of [-1,1])b.box(k*1.95,z,1.06,.56,H,7.8,0x514c49);
      b.box(0,z,2.9,.56,H+4.25,3.55,0x514c49);
      for(let i=0;i<16;i++){
        const t=Math.PI*(i+.5)/16;
        b.paint(1.58*Math.cos(t),z-.32,.31,.19,H+2.67+1.58*Math.sin(t),.25,gold);
      }
      continue;
    }
    b.box(x,z,w,.5,H,7.9,0x554f49,a);
    for(let i=0;i<12;i++)for(let k=0;k<(j%2?2:4);k++){
      const l=w*((k+.5)/(j%2?2:4)-.5);
      b.paint(x*1.001+l*Math.cos(a),z*1.001-l*Math.sin(a),w/(j%2?2:4)-.021,.526,H+.64*i,.615,
        [0x574e48,0x625952,0x514b47,0x5b5552][(i*3+k+j)%4],a);
    }
    for(const y of [0,7.35,7.72])b.paint(x,z,w+.24,.72,H+y,.245,0x827b72,a);
  }
  b.box(0,0,8.1,5,H+7.7,.3,stone);
  b.box(0,0,5,8.1,H+7.7,.3,stone);
  b.paint(0,0,7.5,6,H,.055,0xcaad87);
  b.box(0,2.57,3,.94,H,1.04,bronze);
  b.paint(0,2.57,3.3,1.12,H+1.04,.14,pale);
  b.paint(0,3.77,.18,.19,H+1.6,3.3,gold);
  b.paint(0,3.76,1.8,.22,H+3.66,.19,gold);
  for(const k of [-1,1]){
    b.paint(k*1.49,-4.42,.21,.13,H,2.75,gold);
    for(let i=0;i<3;i++){
      b.box(k*2.44,-2.3+1.37*i,1.96,.45,H,.48,bronze);
      b.paint(k*2.44,-2.5+1.37*i,2,.13,H+.45,.58,0x604336);
      b.pipe([k*1.1,H+1.2,2.6+i*.16],[k*1.1,H+1.65,2.6+i*.16],.055,pale);
    }
  }
  const statue=redeemer(p);statue.host=b.a;
}
function rail(b,x1,z1,x2,z2,y=H){
  const length=Math.hypot(x2-x1,z2-z1),n=Math.ceil(length/1.6);
  for(let i=0;i<=n;i++){
    const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n;
    b.pipe([x,y,z],[x,y+1.2,z],.052,steel);
  }
  for(const h of [.24,.51,.78,1.19])b.pipe([x1,y+h,z1],[x2,y+h,z2],h>1?.068:.032,steel);
  b.box((x1+x2)/2,(z1+z2)/2,.2,length,y,.2,pale,Math.atan2(x2-x1,z2-z1));
}
function terrace(p){
  // Width stations follow the mapped platform (OSM way 141708228).
  const rows=[[-12,4],[-6,10],[-3,12],[4,12],[8,8.6],[12,4],[15,2.35],[24,2.35],
    [25.7,4.65],[33.7,4.65],[35.6,2.35],[48,2.35],[49.7,1.45],[50.3,.08]];
  for(let j=1;j<rows.length;j++){
    const [z,w]=rows[j-1],[v,r]=rows[j],d=v-z,m=(z+v)/2;
    const b=section(p,0,m,'Mirante do Corcovado');
    const h=d/2;
    const pt=(x,y,t)=>{const [a,c]=b.at(x,t);return [a,H+y,c];};
    const quad=(ring,col)=>b.a.art.push(['panel',ring,col]);
    for(const k of [-1,1]){
      for(const [l,f,col] of [[0,.215,0x625f5c],[.215,1,0xd6c9b3]]){
        const U=l?k*1.48:0,A=f===1?k*w:k*1.48,B=f===1?k*r:k*1.48;
        quad([pt(U,.053,-h),pt(A,.053,-h),pt(B,.053,h),pt(U,.053,h)],col);
      }
      quad([pt(k*w,0,-h),pt(k*r,0,h),pt(k*r,-7,h),pt(k*w,-7,-h)],stone);
      if(!(j===2&&k===1)&&!(j===1&&k===-1))rail(b,k*w,-h,k*r,h);
      for(let i=0;i<d;i+=1.15){
        const a=w+(r-w)*i/d;
        b.paint(k*a*.5,i-h,a,.018,H+.055,.012,stone);
      }
    }
    b.hit(0,0,Math.min(w,r)*2,d,H-2,2.05);
    if(j>5)for(const k of [-1,1])b.box(k*1.42,0,.75,.86,H-10,9.8,stone);
    if(j===9)for(const k of [-1,1]){
      b.box(k*3.9,0,.6,3,H,.46,bronze);
      b.paint(k*4.15,0,.12,3,H+.4,.61,bronze);
    }
  }
}
function woods(p){
  let seed=5287;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const level=p.colliders.land.heightAt;
  for(let i=-288;i<288;i+=8)for(let j=-288;j<288;j+=8){
    const x=X+i+rand()*8,z=Z+j+rand()*8,d=Math.hypot(x-X,z-Z);
    if(d>286||d<21||i<0&&i>-163&&j>-35&&j<31||i>0&&i<92&&Math.abs(j+i*.16)<30)continue;
    const y=level(x,z),h=7+rand()*12;
    if(Math.abs(level(x+4,z)-y)>6.5)continue;
    const shape=addBlock(p.colliders,{x,z,hx:.25,hz:.25,y0:y-1,y1:y+h*.73});
    p.trees.push({x,y:y-1,z,h,w:3.2+rand()*3,evergreen:true,kind:'broadleaf',shape});
  }
}
export function corcovado(p){chapel(p);terrace(p);access(p);cafe(p);woods(p);}
