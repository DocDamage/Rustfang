import {unit,tau} from '../world/grift-kit.js';
import {X,Z,H,yaw} from './redeemer.js';
const s=Math.sin(yaw),c=Math.cos(yaw);
const steel=0x405359,stone=0xb3aaa1,cream=0xf5ebcd,tile=0xbe6141;
const lower=H-21.6;
const local=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const site=(p,u,v,key)=>unit(p,...local(u,v),key,yaw);

// A smooth contact plane lies just beneath each set of stair treads.
export function approachLevel(u,v,y){
  if(v>-11||v< -76)return y;
  const t=Math.max(0,Math.min(42,-12-v)),flight=Math.floor(t/7);
  const walk=H-(flight*3.6+Math.min(3.6,(t-flight*7)*.6));
  const edge=Math.max(0,Math.abs(u)-3,-v-60);
  const k=Math.min(1,edge/6);
  const a=walk+(y-walk)*k;
  const platform=Math.min(Math.max(0,-v-62,v+46,-u-2,u-27,Math.min(7,Math.max(0,10-u))),
    Math.max(0,-v-54,v+24,14-u,u-24));
  return a+(lower-a)*Math.max(0,1-platform/7);
}
export function access(p){
  for(let i=0;i<6;i++){
    const b=site(p,0,-15.5-i*7,'Escadaria do Corcovado'),y=H-i*3.6;
    for(let j=0;j<20;j++){
      const h=y-.18*j,v=3.35-j*.3;
      b.paint(0,v,5.8,.31,h-.18,.24,j%2?0xbeb8ac:0xcac3b4);
      b.paint(0,v-.126,5.8,.04,h+.06,.015,cream);
    }
    b.box(0,-3,5.8,1,y-4,.46,stone);
    for(const k of [-1,0,1]){
      const x=k*2.83;
      for(let j=0;j<=5;j++){
        const t=j/5;
        b.pipe([x,y-3.6*t,3.5-6*t],[x,y+1.12-3.6*t,3.5-6*t],.055,steel);
      }
      for(const h of [.45,1.12]){
        b.pipe([x,y+h,3.5],[x,y+h-3.6,-2.5],.064,steel);
        b.pipe([x,y+h-3.6,-2.5],[x,y+h-3.6,-3.5],.064,steel);
      }
    }
    for(const k of [-1,1]){
      b.box(k*3,-2.85,.56,1.13,y-6,3.24,stone);
      b.ball(k*3,y-2.6,-2.85,.23,cream);
    }
  }
  for(let i=0;i<4;i++){
    const b=site(p,2.5+6*i,-55,'Estação Corcovado'),y=lower;
    b.box(0,i<2?-1.6:0,6,i<2?6.2:9.4,y-4,4.08,stone);
    for(const k of [-1,1]){
      b.box(k*2.9,-3,.21,.21,y,4.25,steel);
      b.pipe([k*2.9,y+3,-3],[k*2.9,y+4.3,-.6],.084,steel);
      b.pipe([k*2.9,y+3,-3],[k*2.9,y+4.3,-5.4],.084,steel);
    }
    for(let j=0;j<20;j++)b.paint(0,-5.85+j*.3,6.04,.32,y+4.2+.045*Math.min(j,19-j),.14,j%2?tile:0x9e4e35);
    b.paint(0,-5.86,6.04,.17,y+3.8,.5,cream);
    b.paint(0,-4.12,6,.25,y+.085,.02,0xe4b144);
    if(i!==0)b.box(0,-2,2.65,.53,y,.55,0x674332);
  }
  // The western approach follows the mapped railway centreline. Track and
  // sleepers share short destruction sections with their supporting viaduct.
  const points=[[-149.2,-9.6],[-140.9,-13.8],[-128.4,-17.2],[-119.3,-19.3],[-102.7,-18.9],[-77.3,-15.8],[-62.9,-13.9],[-43.9,-14.1],[-24.1,-18.5]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z);
    const h=x=>lower-.55+Math.min(0,x+43.9)*.28;
    const b=unit(p,X+(x+u)/2,Z+(z+v)/2,'Estrada de Ferro do Corcovado',Math.atan2(u-x,v-z));
    const a=h(x),end=h(u);
    for(const k of [-.5,0,.5])b.pipe([k,a,-d/2],[k,end,d/2],.075,k?steel:0x8c724d);
    const n=Math.ceil(d/.68);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      b.box(0,(t-.5)*d,2.65,d/n+.02,a+(end-a)*t-1,.84,stone);
      b.paint(0,(t-.5)*d,1.93,.21,a+(end-a)*t-.22,.17,0x503d31);
    }
    for(const t of [.22,.78]){
      const top=a+(end-a)*t-.77;
      const floor=p.colliders.land.heightAt(X+x+(u-x)*t,Z+z+(v-z)*t)-5;
      if(top>floor)b.box(0,(t-.5)*d,1.6,1.6,floor,top-floor,stone);
    }
  }
  // Continuous boarding side from the concourse to both carriages.
  for(let i=0;i<4;i++){
    const b=site(p,16.6,-47.1+i*6.8,'Plataforma');
    b.box(0,0,6.1,6.86,lower-5,5.08,stone);
    b.paint(2.64,0,.32,6.8,lower+.082,.028,0xffcb2e);
    for(const k of [-1,1]){
      b.box(-2.8,k*3.34,.15,.15,lower,4.12,steel);
      b.pipe([-2.8,lower+2.32,k*3.34],[.3,lower+4.04,k*3.34],.09,steel);
    }
    b.box(-.56,0,5.7,6.84,lower+4.1,.2,tile);
    b.paint(2.25,0,.08,6.84,lower+3.82,.4,cream);
    b.box(-2.82,0,.14,6.8,lower,1.05,steel);
  }
  for(let i=0;i<2;i++){
    const b=unit(p,X-31.3-i*12.6,Z-16.9+i*2.75,'Trem do Corcovado',-1.351),y=lower-.4;
    b.box(0,0,2.65,12,y+.25,1.19,0xbf2026);
    b.box(0,0,2.52,11.85,y+1.44,1.37,0x325268);
    b.box(0,0,2.72,12.1,y+2.81,.26,cream);
    for(const k of [-1,1]){
      b.paint(k*1.342,0,.04,12,y+1.15,.16,cream);
      for(let j=0;j<9;j++)b.paint(k*1.283,-5.86+j*1.465,.1,.14,y+1.39,1.44,0xd43034);
      for(const t of [-4,4])b.pipe([-.91,y+.28,t],[.91,y+.28,t],.39,steel,12);
      b.ball(k*.91,y+1.04,-6.03,.135,cream);
    }
  }
}
export function cafe(p){
  const b=unit(p,X-27,Z+17,'Café do Corcovado',-.45),y=p.colliders.land.heightAt(X-27,Z+17)+.3;
  b.box(0,0,17,14,y-16,16,stone);
  for(const k of [-1,1])for(const l of [-1,1])b.box(k*6,l*5,1.65,1.65,y-41,26,stone);
  // Short stair bridge from the café to the central landing.
  const [a,d]=local(-.05,-33),[e,f]=b.at(3,-6);
  const run=Math.hypot(e-a,f-d),join=unit(p,(e+a)/2,(f+d)/2,'Passarela',Math.atan2(e-a,f-d));
  const count=Math.ceil(run/.38);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,z=(t-.5)*run,h=H-10.8+(y-H+10.8)*t;
    join.box(0,z,2.24,run/count+.025,h-.52,.58,stone);
    if(i%3===0)for(const side of [-1,1])join.pipe([side,h,z],[side,h+1,z],.044,steel);
  }
  for(const side of [-1,1])join.pipe([side,H-9.8,-run/2],[side,y+1,run/2],.064,steel);
  b.box(0,-5.7,12,.4,y,3.6,cream);
  b.box(0,-3,12,5.7,y+3.6,.28,tile);
  b.box(0,-1.6,9,.86,y,1.15,0x89522f);
  for(const k of [-1,1])b.box(k*5.5,-.45,.25,.25,y,3.7,steel);
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
    const x=i*4.6,z=1.32+j*3.68;
    b.box(x,z,1.46,1.46,y+.77,.14,cream);
    b.pipe([x,y,z],[x,y+3.3,z],.06,steel);
    for(let m=0;m<10;m++){
      const at=(a,r,h)=>{const [u,v]=b.at(x+r*Math.cos(a*tau/10),z+r*Math.sin(a*tau/10));return [u,y+h,v];};
      b.a.art.push(['panel',[at(m,1.68,2.53),at(m+1,1.68,2.53),at(m+1,.1,3.24),at(m,.1,3.24)],m%2?0x208767:0x116451]);
    }
    for(const k of [-1,1])b.box(x+1.2*k,z,.49,.52,y,.5,bronze);
  }
}
const bronze=0x714f35;
