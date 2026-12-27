import {unit,tau} from '../world/grift-kit.js';
const white=0xf6f2e2,steel=0x566573,glass=0x248aaa;
export function replaced(x,z){
  if(x>28950&&x<30200&&z>3200&&z<4050&&[[29029,3981],[29226,3536],[29375,3475],[30087,3301]].some(([u,v])=>Math.hypot(u-x,v-z)<24))return true;
  if(Math.abs(x-24567)<12&&Math.abs(z-3555)<12)return true;
  return ((x-22548)/158)**2+((z+846)/144)**2<1||
    Math.abs(z+747)<153&&Math.abs(x-27704+.273*(z+747))<6||
    Math.abs(z+2850)<162&&Math.abs(x-27763+.31*(z+2850))<25;
}
export function landmarks(p){
  const level=p.colliders.land.heightAt;
  // Each bay has its own collision and damage owner. Leave a gate in every quadrant.
  for(let j=0;j<48;j++){
    const a=tau*j/48,c=Math.cos(a),s=Math.sin(a),x=22548+136*c,z=-846+122*s;
    const b=unit(p,x,z,'Maracanã',Math.PI/2-a);
    const y=7.5;
    for(const k of [-6,6])b.box(k,6,2,3,y-5,33,0xbcb7af);
    b.box(0,0,18,9,y+22,7,white);
    for(let k=0;k<10;k++){
      if(j%12===0&&k<8)continue;
      b.box(0,-56+k*6,12+k*.7,6.3,y-3,4+k*2.5,k<4?0x399ed9:k===4?white:k<8?0x63ae96:0xffcc3c);
      for(let l=1;l<4;l++)b.paint(0,-59+k*6+l*1.5,12+k*.7,.25,y+1+k*2.5,.2,steel);
    }
    b.box(0,-29,19,77,y+31,1.3,white);
    for(const k of [-1,1])b.pipe([0,y+38,8],[k*6,y+32,-66],.38,steel);
    b.pipe([0,y+26,8],[0,y+38,8],.65,white);
  }
  const field=unit(p,22548,-846,'Gramado');
  for(let i=0;i<14;i++)field.paint(i*7.5-48.75,0,7.51,68,7.5,.04,i%2?0x55a951:0x459349);
  for(const k of [-1,1]){
    field.paint(0,k*34,105,.2,7.55,.03,white);
    field.paint(k*52.5,0,.2,68,7.55,.03,white);
    field.box(k*52.5,0,.18,7.32,9.94,.18,white);
    for(const v of [-1,1]){
      field.box(k*52.5,v*3.66,.18,.18,7.5,2.44,white);
      field.paint(k*44.25,v*20.16,16.5,.16,7.55,.03,white);
    }
    field.paint(k*36,0,.16,40.32,7.55,.03,white);
  }
  field.paint(0,0,.2,68,7.55,.03,white);
  for(let i=0;i<36;i++)field.paint(9.15*Math.cos(i*tau/36),9.15*Math.sin(i*tau/36),.15,1.63,7.55,.04,white,-i*tau/36);
  for(let i=-20;i<=20;i++){
    const x=27704+i*1.95,z=-747-i*7.14,b=unit(p,x,z,'Arcos da Lapa',1.304);
    const h=level(x,z);
    for(let j=0;j<2;j++){
      const y=h+j*8.6;
      b.box(-3.7,0,1.3,4,y-1,9.6,white);
      b.box(0,0,7.5,4,y+7.3,1.4,white);
      for(let k=0;k<8;k++){
        const a=Math.PI*(k+.5)/8;
        b.paint(3*Math.cos(a),0,1.5,4,y+4.3+3*Math.sin(a),3.1-2.1*Math.sin(a),white);
      }
    }
    b.paint(0,0,7.6,4.4,h+17.3,.5,steel);
  }
  for(let i=-15;i<=15;i++){
    const b=unit(p,27763+i*2.99,-2850-i*9.52,'Museu do Amanhã',-.304);
    b.box(0,0,46,10.2,-4,8,white);
    const y=12+10*Math.cos(i*.1);
    if(Math.abs(i)<11){
      for(const k of [-1,1])b.box(k*16,0,1,10.2,4,y-4,glass);
      b.box(0,0,34,10.2,y,1,white);
    }
    for(const k of [-1,1]){
      b.pipe([0,y+4,0],[k*23,y-3,0],1.3,white,6,.32);
      b.pipe([k*23,y-3,0],[k*15,4,0],.52,white);
      b.pipe([k*16,y+1,0],[k*6,y+6,-5],.8,white);
    }
  }
}

export function waterfront(p){
  const land=p.colliders.land;
  // A wave mosaic and individual trees follow the ocean-side carriageway of Avenida Atlântica.
  let n=0;
  for(const road of p.roads){
    if(road.name!=='Avenida Atlântica')continue;
    const a=road.path;
    for(let i=1;i<a.length;i++){
      const [x,z]=a[i-1],dx=a[i][0]-x,dz=a[i][1]-z;
      if(x<25500||x>29800||z<4100||z>7300||dx<=0)continue;
      const d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,steps=Math.ceil(d/10);
      for(let j=0;j<steps;j++){
        const u=x+dx*(j+.5)/steps-uz*11,v=z+dz*(j+.5)/steps+ux*11;
        const y=land.heightAt(u,v),w=d/steps;
        if(Number.isFinite(land.waterAt(u,v)))continue;
        const b=unit(p,u,v,'Calçadão',Math.atan2(-dz,dx));
        b.box(0,0,w+.1,8,y-.32,.45,white);
        for(let k=0;k<20;k++){
          const l=(k+.5)/20-.5;
          for(const t of [-2,1])b.paint(l*w,t+Math.sin(l*tau)*.95,w/20+.04,1.34,y+.13,.03,0x303538);
        }
        if(n++%2)continue;
        const h=y+6+n%5;
        b.box(0,3,.45,.45,y,h-y,0x846343);
        for(let k=0;k<9;k++){
          const t=tau*k/9+n,c=Math.cos(t),s=Math.sin(t),col=k%2?0x327e43:0x649737;
          b.pipe([0,h,3],[1.65*c,h+1,3+1.65*s],.19,col,5,.64);
          b.pipe([1.65*c,h+1,3+1.65*s],[4*c,h-.5-k%2,3+4*s],.64,col,5,.04);
        }
      }
    }
  }
  // Stations and segmented cables, using the mapped ends of both aerial spans.
  for(const [x,z,X,Z] of [[29029,3981,29226,3536],[29375,3475,30087,3301]]){
    const h=land.heightAt(x,z)+12,H=land.heightAt(X,Z)+12;
    for(const [u,v,t] of [[x,z,h],[X,Z,H]]){
      const b=unit(p,u,v,'Bondinho');
      for(const s of [-1,1])b.box(6*s,0,1.8,13,t-19,18,white);
      b.box(0,0,18,16,t,1.2,0xe36336);
    }
    const at=t=>[x+t*(X-x),h+t*(H-h)-12*Math.sin(t*Math.PI),z+t*(Z-z)];
    for(let i=0;i<16;i++){
      const [u,y,v]=at(i/16),[a,k,c]=at((i+1)/16);
      const b=unit(p,u,v,'Teleférico');
      for(const s of [-2,2]){
        b.pipe([0,y,s],[a-u,k,c-v+s],.11,steel);
        if(i===(s<0?5:11)){
          b.box(0,s,5,3,y-5,2.8,glass);
          b.box(0,s,5.2,3.1,y-5.4,.55,0xf19a23);
          b.box(0,s,.3,.3,y-2.2,2.2,steel);
        }
      }
    }
  }
}

export function corcovado(p){
  const b=unit(p,24567,3555,'Corcovado',1.78),y=710;
  const stone=0xc6cfc6,shadow=0x98a69e;
  b.box(0,0,18,15,y-3,3.3,0x938a82);
  b.box(0,0,10,9,y,7.4,0x878481);
  b.box(0,0,11,10,y+7.4,.6,0xaaa9a4);
  b.box(0,4.55,3,.2,y,4,0x41433c);
  b.pipe([0,y+8,0],[0,y+31,0],5.25,stone,12,2.85);
  b.hit(0,0,6,6,y+8,23);
  for(let j=0;j<16;j++){
    const a=j*tau/16,s=Math.sin(a),c=Math.cos(a);
    b.pipe([s*5.15,y+8,c*5.15],[s*2.8,y+29,c*2.8],.38,j%3?stone:shadow,6,.12);
  }
  for(const side of [-1,1]){
    b.pipe([side*1.8,y+28,0],[side*12,y+30,.2],3.7,stone,9,1.4);
    b.pipe([side*12,y+30,.2],[side*14.9,y+30.1,.3],1.1,stone,8,.6);
    b.hit(side*7.4,0,13,3,y+27.2,4.1);
    for(let j=0;j<4;j++)b.pipe([side*14,y+29.65+j*.31,.5],[side*(15.2-j*.12),y+29.65+j*.31,.5],.18,stone);
  }
  b.ball(0,y+34.55,0,1.86,shadow,3.28,1.87);
  b.ball(0,y+34.12,.75,1.48,stone,2.46,1.44);
  b.hit(0,0,3.4,3.4,y+31,6.8);
  b.pipe([0,y+35,2],[0,y+33.9,2.46],.12,stone,5,.34);
  for(const k of [-1,1])b.pipe([k*.23,y+34.8,2.06],[k*1.22,y+34.92,1.65],.14,shadow);
}
