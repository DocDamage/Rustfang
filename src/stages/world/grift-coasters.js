import {scenery} from './grift-scenery.js';
import {unit,tau,ink,gold,cyan,red,wood,pink,milk,blue,leaf,sky} from './grift-kit.js';

// The outer lots are 560 m across. Radii are measured from each lot's own centre.
export const courses=[
  ['Dead Letter',-1305,-1305,red,104],
  ['Timber Panic',-745,-1305,wood,48],
  ['Sugar Crash',745,-1305,pink,64],
  ['Time Share',1305,-1305,cyan,87],
  ['Pay Spiral',-1305,-745,blue,72],
  ['Gold Rush',1305,-745,gold,93],
  ['Sidewinder',-1305,745,leaf,65],
  ['Ice Breaker',1305,745,sky,58],
  ['Afterburn',-1305,1305,0xff5824,118],
  ['Tidal Wave',-745,1305,0x0084cd,53],
  ['Night Shift',745,1305,0x9c47ec,77],
  ['Final Notice',1305,1305,0xcf164a,135]
];
function profile(i,t){
  const c=Math.cos(t),s=Math.sin(t),wave=n=>.5+.5*Math.sin(t*n);
  switch(i){
    case 0:return [201*s, .48+.35*c+.15*Math.sin(3*t),135*Math.sin(2*t)];
    case 1:return [206*c,.64*wave(2)+.36*wave(8),134*s+27*Math.sin(3*t)];
    case 2:{const r=156+38*Math.cos(5*t);return [r*c,wave(5),r*s];}
    case 3:return [174*c+26*Math.cos(3*t),.12+.85*wave(2)**4,172*s];
    case 4:return [184*c+25*Math.cos(2*t),.5+.31*s+.18*Math.sin(4*t),152*s+37*Math.sin(2*t)];
    case 5:return [174*c+32*Math.sin(2*t),wave(1)**4,158*s-24*Math.cos(2*t)];
    case 6:return [193*s,.49+.34*c+.15*Math.sin(5*t),118*Math.sin(2*t)+40*s];
    case 7:return [167*c+39*Math.cos(3*t),.3*wave(1)+.7*wave(6),161*s-35*Math.sin(3*t)];
    case 8:return [214*c,.08+.91*wave(2)**3,100*s];
    case 9:return [200*c,.5+.25*Math.cos(3*t)+.23*Math.sin(7*t),153*s+32*Math.sin(4*t)];
    case 10:{const r=151+46*Math.cos(3*t);return [r*c,.5+.45*Math.sin(3*t),r*s];}
    default:return [210*s, .49+.42*c+.085*Math.sin(6*t),160*Math.sin(2*t)];
  }
}
export function outerCoaster(p,i){
  const [title,x,z,color,height]=courses[i],n=112;
  const route={title,color,n,rail:false,segments:[],speed:19+height*.14};
  const points=Array.from({length:n},(_,j)=>{
    const [u,h,v]=profile(i,j*tau/n);
    return [x+u,9+height*h,z+v];
  });
  for(let j=0;j<n;j++){
    const [X,y,Z]=points[j],[U,h,V]=points[(j+1)%n],l=Math.hypot(U-X,V-Z);
    const b=unit(p,X,Z,title,Math.atan2(U-X,V-Z));
    route.segments.push(b.a);
    const support=i===1?wood:i%2?ink:milk;
    // Keep the upper track's pylons out of a lower track at crossings.
    if(j%2===0&&!points.some(([u,H,v])=>y-H>9&&Math.hypot(X-u,Z-v)<18)){
      b.box(0,0,1.5,1.5,0,y-1.4,support);
      b.box(0,0,6,1.5,y-2,1.3,support);
      for(const k of [-1,1]){
        b.pipe([k*5,0,0],[0,y-2,0],.58,support);
        b.pipe([0,y*.66,0],[k*2.5,y-1,0],.38,support);
        if(i===1)for(let r=0;r<y-9;r+=8)b.pipe([k*4,r,0],[-k*4,r+8,0],.35,wood);
      }
    }
    for(const k of [-1,1])b.pipe([k*1.65,y,0],[k*1.65,h,l],.34,color);
    b.pipe([0,y-1.6,0],[0,h-1.6,l],.62,color);
    const steps=Math.max(2,Math.ceil(Math.hypot(l,h-y)/4));
    for(let k=0;k<steps;k++){
      const t=(k+.5)/steps,H=y+(h-y)*t;
      b.hit(0,t*l,3.8,l/steps+.1,H-1.6-Math.abs(h-y)/(2*steps),1.85+Math.abs(h-y)/steps);
      b.paint(0,t*l,4.2,.42,H-.48,.38,i===1?milk:gold);
    }
    b.a.trackHeight=y;
  }
  route.segments[0].train=route;
  scenery(p,route,x,z,i);
}

// Use distance along the 3D track so coupled cars stay together on hills and tight bends.
export function measureTrain(route){
  let length=0;
  for(const [i,a] of route.segments.entries()){
    const b=route.segments[(i+1)%route.n];
    a.trackHeight??=a.boxes[0].y1;b.trackHeight??=b.boxes[0].y1;
    a.station=length;
    length+=Math.hypot(b.x-a.x,b.z-a.z,b.trackHeight-a.trackHeight);
  }
  route.length=length;
  route.speed??=route.rail?19:24;
}
export function moveTrain(route,car,j,time){
  const {segments,n,rail,length,speed}=route;
  const d=(length+time*speed-j*(rail?9:3.8))%length;
  let i=car.segment??0;
  if(d<segments[i].station)i=0;
  while(i+1<n&&segments[i+1].station<=d)i++;
  car.segment=i;
  const a=segments[i],b=segments[(i+1)%n],h=a.trackHeight,H=b.trackHeight;
  const k=(d-a.station)/((b.station||length)-a.station);
  car.pitch=-Math.atan2(H-h,Math.hypot(b.x-a.x,b.z-a.z));car.yaw=a.angle;
  return [a.x+(b.x-a.x)*k,h+(H-h)*k+(rail?2.1:1.6),a.z+(b.z-a.z)*k];
}
