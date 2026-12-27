import {unit} from '../world/grift-kit.js';
import {nearestOpen} from '../world/plan.js';
import {addBlock,covers} from '../../physics/colliders.js';

export const hillsideStarts=[
  ['Rio · Santa Marta',26276,3194],['Rio · Rocinha',20677,7597],
  ['Rio · Vidigal',21491,8407],['Rio · Morro da Providência',25974,-2135],
  ['Rio · Morro do Alemão',18024,-6753],['Rio · Jacarezinho',19561,-3592],
  ['Rio · Babilônia',28600,4468],['Rio · Cantagalo',25937,6794]
];
export function streetGrid(p,x,z){
  const starts=[];
  for(let j=0;j<140&&starts.length<6;j++){
    const a=j*2.4,r=8*Math.sqrt(j);
    const spot=nearestOpen(p,x+r*Math.sin(a),z+r*Math.cos(a),2.35,12);
    if(!spot||starts.some(([u,v])=>Math.hypot(u-spot[0],v-spot[1])<11))continue;
    let yaw=a,best=-1;
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8;
      let d=2;
      for(;d<22;d+=2)if(!nearestOpen(p,spot[0]+Math.sin(t)*d,spot[1]+Math.cos(t)*d,1.45,0))break;
      if(d>best){best=d;yaw=t;}
    }
    starts.push([...spot,yaw]);
  }
  if(starts.length!==6)throw Error('Incomplete hillside grid '+x+','+z);
  return starts;
}
export function rooftop(p,s,area){
  if(area<20||s.id%5===0)return;
  const ring=s.polygons[0][0],n=ring.length-1;
  let x=0,z=0;
  for(let i=0;i<n;i++){x+=ring[i][0]/n;z+=ring[i][1]/n;}
  const radius=area>85?.82:.61;
  if(![-1,1].every(a=>[-1,1].every(b=>covers(s.shapes[0],x+a*radius,z+b*radius,0))))return;
  s.tank={x,z,radius};
  s.shapes.push(addBlock(p.colliders,{x,z,hx:radius,hz:radius,y0:s.roof,y1:s.roof+1.35,group:s.group}));
}
// Include short risers in the same owner as the handrail. The underlying sampled
// terrain remains traversable when a stair flight is destroyed.
export function alleys(p){
  const level=p.colliders.land.heightAt;
  for(const stairs of [false,true])for(const path of stairs?p.rio.steps:p.rio.paths){
    for(let i=1;i<path.length;i++){
      const x=path[i-1][0]/4,z=path[i-1][1]/4;
      const dx=path[i][0]/4-x,dz=path[i][1]/4-z,d=Math.hypot(dx,dz);
      if(d<.25)continue;
      if(p.rio.courts.covers(x+dx*.5,z+dz*.5))continue;
      const b=unit(p,x+dx/2,z+dz/2,stairs?'Escadaria':'Beco',Math.atan2(dx,dz));
      const n=Math.ceil(d/(stairs?.44:2)),width=stairs?1.9:2.25;
      const h=t=>level(x+dx*t,z+dz*t)+.085;
      const pt=(u,t,y)=>{const [X,Z]=b.at(u,d*(t-.5));return [X,y,Z];};
      const panel=(a,c)=>b.a.art.push(['panel',a,c]);
      for(let j=0;j<n;j++){
        const t=j/n,v=(j+1)/n,y=h(t),Y=h(v),w=width/2;
        const a=stairs?Math.max(y,Y):y,e=stairs?a:Y;
        panel([pt(-w,t,a),pt(w,t,a),pt(w,v,e),pt(-w,v,e)],stairs?(j%2?0xc9bda3:0xb7ae9c):0xa6a197);
        if(stairs){
          const edge=y<Y?t:v;
          panel([pt(-w,edge,a),pt(w,edge,a),pt(w,edge,Math.min(y,Y)),pt(-w,edge,Math.min(y,Y))],0x736a60);
          if(j%4===0)b.pipe([w,y,d*(t-.5)],[w,y+1,d*(t-.5)],.044,0x405251);
          b.pipe([w,y+1,d*(t-.5)],[w,Y+1,d*(v-.5)],.041,0x425254,5);
          b.hit(0,d*((t+v)*.5-.5),width,d/n,a-Math.abs(y-Y)-.18,Math.abs(y-Y)+.18);
        }
      }
      if(!stairs)b.hit(0,0,width,Math.min(d,.6),h(.5)-.18,.18);
    }
  }
}
