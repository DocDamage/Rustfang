import {railSurface} from './rail-grade.js';
import {unit} from '../world/grift-kit.js';
const stone=0xcdbea3,bronze=0x795131,ink=0x213743,light=0xffe9a6;
export function terminal(p){
  const y=p.colliders.land.surfaceHeightAt(638,638),yaw=-.52;
  const b=unit(p,638,639,'Grand Central · south façade',yaw);
  // Concourse behind the three arched windows, open to the side streets.
  const part=name=>unit(p,638,639,'Grand Central · '+name,yaw);
  for(let j=0;j<7;j++){
    const v=-51+(j-3)*102/7;
    const roof=part(j?'ceiling bay':'main concourse');
    roof.box(0,v,118,102/7,y+38,3,stone);
    part('painted vault').box(0,v,112,102/7,y+37.7,.3,0x267875);
    for(let i=0;i<26;i++){
      const x=49*Math.sin((i+26*j)*107),z=v+6.9*Math.cos(i*37+j),star=part('vault star');
      star.ball(x,y+37.5,z,.13,light);
      star.hit(x,z,.26,.26,y+37.37,.26);
    }
    const wall=part('north wall');
    wall.box((j-3)*118/7,-101,118/7,2,y-3,42,stone);
    for(const k of [-1,1]){
      const pillar=part('limestone pier'),lamp=part('chandelier'),bench=part('bench');
      pillar.box(k*55,v,4,5,y-3,42,stone);
      part('capital').box(k*53,v,7,8,y+29,2,bronze);
      const cable=part('chandelier cable');
      cable.hit(k*37,v,.3,.3,y+25,11);
      cable.pipe([k*37,y+36,v],[k*37,y+25,v],.15,bronze);
      lamp.ball(k*37,y+24,v,1.85,light);
      lamp.hit(k*37,v,3.3,3.3,y+22.25,3.5);
      bench.box(k*27,v,9,1.36,y-1,2,bronze);
      part('bench back').box(k*27,v+.57,9,.18,y+.96,.82,bronze);
    }
  }
  const desk=part('information desk');
  desk.box(0,-51,8,8,y-1,4,bronze);
  const post=part('clock post');
  post.pipe([0,y+3,-51],[0,y+7,-51],.34,bronze);
  post.hit(0,-51,.68,.68,y+3,4);
  for(const k of [-1,1]){
    const side=part('clock face'),end=part('clock face');
    side.hit(k,-51,1.24,2.6,y+5.7,2.6);
    end.hit(0,-51+k,2.6,1.24,y+5.7,2.6);
    side.ball(k,y+7,-51,.62,light,1.3,1.3);
    end.ball(0,y+7,-51+k,1.3,light,1.3,.62);
  }
  for(const k of [-1,1]){
    b.box(k*51,0,17,6,y-1,39,stone);
    for(let j=0;j<6;j++)for(let i=-1;i<=1;i++)b.paint(k*51+i*4,3,2.4,.22,y+j*5.5+3,3.7,ink);
    b.box(k*51,0,18,7,y+38,2,0xaba18b);
  }
  for(let j=-1;j<=1;j++){
    const x=j*27;
    b.paint(x,1,25,2,y+9,17,ink);
    for(let k=-11;k<=11;k++){
      const h=Math.sqrt(144-k*k);
      b.paint(x+k,1,1,2,y+25,h,ink);
      b.paint(x+k,2.2,.12,.34,y+10,15+h,bronze);
    }
    for(let k=0;k<20;k++){
      const pt=i=>[x+12*Math.cos(i*Math.PI/20),y+25+12*Math.sin(i*Math.PI/20),2.4];
      b.pipe(pt(k),pt(k+1),.57,stone);
    }
    for(const k of [-1,1]){
      b.pipe([x+k*12,y+7,2],[x+k*12,y+29,2],1.3,stone,12,1);
      b.box(x+k*12,2,3.55,4,y+29,1.44,stone);
    }
    for(let k=-2;k<=2;k++){
      b.box(x+4*k,2,3.8,2.8,y,6.5,bronze);
      b.paint(x+4*k,3.44,3,.16,y+.54,5.66,ink);
      b.paint(x+4*k,3.56,.1,.15,y+.6,5.6,light);
    }
  }
  b.box(0,2,94,7,y+6.7,1.05,stone);
  b.box(0,1,92,5,y+38,3.7,stone);
  b.banner('GRAND CENTRAL TERMINAL',y+39.8,4,49,2.5,0x54402d);
  b.ball(0,y+45,3,3.44,bronze,3.44,1.65);
  b.ball(0,y+45,4.1,3,light,3,.64);
  b.pipe([0,y+45,4.76],[1.35,y+46.9,4.76],.13,ink);
  b.pipe([0,y+45,4.76],[-1.4,y+45.27,4.76],.16,ink);
  for(const k of [-1,1]){
    b.pipe([0,y+48.1,1],[k*15,y+42,1],1,stone);
    b.ball(k*6,y+44,1,2.2,stone,3.3,1.6);
  }
  b.hit(0,2.5,8,5,y+41,8);
}
export function railways(p){
  p.railSurface=railSurface(p);
  // Preserve the mapped junctions. Underground passenger paths come from GTFS.
  for(const [type,layer,path] of p.nyc.tracks){
    if(layer<0||type==='subway'&&layer===0)continue;
    let owner;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1].map(v=>v/4),[u,v]=path[i].map(v=>v/4);
      const length=Math.hypot(u-x,v-z),n=Math.ceil(length/24);
      for(let j=0;j<n;j++){
        const X=x+(u-x)*j/n,Z=z+(v-z)*j/n,dx=(u-x)/n,dz=(v-z)/n,l=length/n;
        if(!owner||Math.hypot(owner.a.x-X,owner.a.z-Z)+l>55)owner=unit(p,X,Z,'Railway · '+type);
        const a=owner.a,land=p.railSurface;
        const y=land(X,Z,layer),H=land(X+dx,Z+dz,layer);
        const pt=(s,t,lift=0)=>[X+dx*t+s*dz/l,y+(H-y)*t+lift,Z+dz*t-s*dx/l];
        const band=(s,w,c,r)=>a.art.push(['panel',[pt(s,0,r),pt(s+w,0,r),pt(s+w,1,r),pt(s,1,r)],c]);
        band(-1.59,3.18,0x6b6057,0);
        for(const k of [-1,1])band(k*.72-.07,.14,0xc1bab0,.07);
        if(!a.collision.length||layer){
          owner.box(X+dx/2-a.x,Z+dz/2-a.z,3.2,l,(y+H)/2-.28,.25,0x575b5c,Math.atan2(dx,dz));
        }
      }
    }
  }
}
