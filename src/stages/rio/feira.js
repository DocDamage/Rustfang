import {unit} from '../world/grift-kit.js';
import {openGround} from '../world/plan.js';
import {addBlock} from '../../physics/colliders.js';
const palette=[0xda3c38,0x11946e,0xffc538,0x3699c9,0xee7863,0xdb537a];
const white=0xfff4d9,iron=0x354046,wood=0x965435;
const labels=['CALDO DE CANA','AÇAÍ','PASTEL','FRUTAS','SUCO GELADO','PÃO DE QUEIJO'];
function stand(p,x,z,angle,i){
  const b=unit(p,x,z,'Feira',angle),y=p.colliders.land.heightAt(x,z),ink=palette[i%6];
  b.box(0,0,3.4,1.88,y-.7,.86,0xb7ad98);
  b.box(0,.57,3.28,.78,y+.16,.77,ink);
  b.paint(0,.57,3.4,.84,y+.93,.08,white);
  for(const side of [-1,1]){
    b.box(side*1.53,-.75,.093,.093,y,2.9,iron);
    b.box(side*1.53,.75,.093,.093,y,2.5,iron);
    b.pipe([side*1.53,y+2.4,.96],[side*1.53,y+2.99,-1],.047,iron);
  }
  for(let j=0;j<12;j++){
    const u=-1.74+j*.29,v=u+.295;
    const pt=(x,h,z)=>{const [a,c]=b.at(x,z);return [a,y+h,c];};
    b.a.art.push(['panel',[pt(u,2.48,1.16),pt(v,2.48,1.16),pt(v,3,-1.04),pt(u,3,-1.04)],j%2?white:ink]);
    b.paint((u+v)/2,1.16,.296,.04,y+2.25,.24,j%2?white:ink);
  }
  b.banner(labels[i%6],y+2.95,.66,2.92,.52,ink);
  for(let j=-1;j<=1;j++){
    const x=j*.97;
    b.paint(x,.58,.91,.68,y+1.02,.17,wood);
    for(let k=0;k<5;k++)for(let l=0;l<3;l++)
      b.ball(x+(k-2)*.16,y+1.21,.39+l*.18,.099,[0xffad24,0x9ace3f,0xe7463c,0x854477][(j+1+i)%4]);
  }
}
function pole(p,x,z,angle,span,i){
  const b=unit(p,x,z,'Poste',angle),y=p.colliders.land.heightAt(x,z);
  b.box(0,0,.23,.23,y-.5,8.64,0x8d8274);
  b.paint(0,0,1.95,.18,y+7.61,.14,wood);
  b.pipe([0,y+6,0],[1.4,y+6.7,0],.051,iron);
  b.paint(1.5,0,.6,.31,y+6.58,.15,0xffe99c);
  if(i%3===1){
    b.paint(-.33,0,.52,.54,y+5.05,.97,0x889594);
    for(let j=0;j<5;j++)b.paint(-.33,0,.59,.6,y+5.13+j*.16,.042,iron);
  }
  for(let k=-1;k<=1;k++){
    const u=k*.71;
    b.paint(u,0,.12,.13,y+7.7,.28,white);
    if(!span)continue;
    const h=p.colliders.land.heightAt(...b.at(0,span));
    for(let j=0;j<7;j++){
      const pt=t=>[u,y+7.91+(h-y)*t-(.71+.16*k)*Math.sin(t*Math.PI),t*span];
      b.pipe(pt(j/7),pt((j+1)/7),.022,iron,4);
    }
  }
}
function flags(p,x,z,angle,width){
  const b=unit(p,x,z,'Bandeirinhas',angle),h=p.colliders.land.heightAt(x,z);
  for(const k of [-1,1])b.box(k*width,0,.09,.09,h-1,7.5,iron);
  const pt=t=>[(t*2-1)*width,h+6.45-1.14*Math.sin(t*Math.PI),.08*Math.cos(12*t)];
  const n=Math.ceil(width*3.3);
  for(let j=0;j<n;j++){
    const a=pt(j/n),c=pt((j+1)/n);
    b.pipe(a,c,.018,iron,4);
    const corner=(t,y)=>{const [u,h,v]=pt(t),[x,z]=b.at(u,v+y*.32);return [x,h-y,z];};
    b.a.art.push(['panel',[corner((j+.1)/n,0),corner((j+.91)/n,0),corner((j+.68)/n,.44),
      corner((j+.35)/n,.44)],palette[j%6]]);
  }
}
export function feira(p,starts){
  const level=p.colliders.land.heightAt;
  for(const [u,v,h] of p.rio.green){
    const x=u*.25,z=v*.25,y=level(x,z);
    if(p.rio.courts.covers(x,z)||p.colliders.land.waterAt(x,z)>y)continue;
    const shape=addBlock(p.colliders,{x,z,y0:y-.5,y1:y+.71*h,hx:.22,hz:.22});
    p.trees.push({x,y,z,h,w:h*.32,shape,evergreen:true,kind:h%5?'broadleaf':'palm'});
  }
  let id=0;
  for(const [,cx,cz] of starts){
    const roads=new Set();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const r of p.rio.streets.get((Math.floor(cx/250)+i)*1000+Math.floor(cz/250)+j)??[])roads.add(r);
    let count=0;
    for(const {path,width} of roads)for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z,d=Math.hypot(dx,dz);
      if(Math.hypot(x+dx/2-cx,z+dz/2-cz)>175||d<9||width>12)continue;
      const angle=Math.atan2(dx,dz),w=width/2+.68,n=Math.ceil(d/21);
      for(let k=0;k<n;k++){
        const u=x+k*dx/n,v=z+k*dz/n;
        const a=u-dz/d*w,b=v+dx/d*w;
        const left=openGround(p,a,b,.6);
        if(left&&id%4===1&&width>=6&&openGround(p,u+dz/d*w,v-dx/d*w,.5)){flags(p,u,v,angle,w);id++;}
        else if(left)pole(p,a,b,angle,d/n,id++);
        if(count>=13)continue;
        for(const side of [-1,1]){
          const l=u+dx/n*.5+side*dz/d*(w+1.05),m=v+dz/n*.5-side*dx/d*(w+1.05);
          if(p.rio.courts.covers(l,m)||!openGround(p,l,m,2.1))continue;
          stand(p,l,m,angle-side*Math.PI/2,id++);count++;
        }
      }
    }
  }
}
