import {unit} from '../world/grift-kit.js';

// The canopy opens east, just west of the Seventh Avenue intersection.
export function eastEnd(p,station){
  const yaw=station.hall.yaw+Math.PI;
  const x=-526,z=838.4,y=p.colliders.land.surfaceHeightAt(x,z);
  const b=unit(p,x,z,'Penn Station · East End Gateway',yaw);
  const metal=0xc3c9c7,trim=0x434c55;
  const point=([u,h,v])=>{const [X,Z]=b.at(u,v);return [X,h,Z];};
  function rib(i,t){
    const u=Math.sin(i*Math.PI/24),lift=Math.cos(i*Math.PI/24);
    return [7.3*u,y+.24+(2+9.95*t)*lift,-10+t*17+lift*(6*t-1)];
  }
  for(let i=-12;i<=12;i++){
    b.pipe(rib(i,0),rib(i,1),.072,metal);
    if(i===12)break;
    for(let j=0;j<8;j++){
      const t=j/8,T=(j+1)/8;
      const panel=[rib(i,t),rib(i+1,t),rib(i+1,T),rib(i,T)];
      // Leave the end open for the street approach and retain a view through the skylight.
      if(j%3||Math.abs(i)>7)b.a.art.push(['panel',panel.map(point),j%2?0x6aa6ba:0x86b8c6]);
      b.pipe(panel[0],panel[1],.064,metal);
    }
    b.pipe(rib(i,1),rib(i+1,1),.34,metal);
    b.pipe(rib(i,.96),rib(i+1,.96),.11,0xffe295);
  }
  for(const k of [-1,1]){
    b.box(7.22*k,-1,.58,18,y-.82,1.35,trim);
    b.box(k*6.84,7,.58,.65,y-.65,4.32,metal);
    b.pipe([k*6.84,y+3.4,7],rib(k*7,1),.15,metal);
  }
  b.hit(0,4,10,9,y+8.4,1.6);
  b.paint(0,-1,13.88,16,y+.1,.15,0x222836);
  for(let j=0;j<26;j++){
    const d=6.3-j*.53;
    for(let i=0;i<3;i++){
      b.paint(-4.85+2.54*i,d,2.06,.42,y+.25,.07,0x687784);
      b.paint(-4.85+2.54*i,d+.2,2.06,.045,y+.32,.02,0xf8c230);
    }
    b.paint(4.11,d,4.72,.44,y+.25,.08,0x9a9fa3);
  }
  for(const u of [-6.13,-3.59,-1.05,1.49,6.55]){
    b.box(u,-.68,.23,14.2,y+.1,1.08,metal);
    b.pipe([u,y+1.24,-7.76],[u,y+1.24,6.4],.12,trim);
  }
  b.banner('PENN STATION    •    LIRR',y+5.07,5.9,11.35,1.23,0x122f55);
  const [X,Z]=b.at(0,12);
  station.gateway={x:X,z:Z,host:b.a};
}
