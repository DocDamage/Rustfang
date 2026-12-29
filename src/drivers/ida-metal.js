// Machined fittings common to Ida's service kit, all sized around the existing sockets.
import {bevel, cable, lathe} from './lacquer-hardware.js';

export {bevel, cable, lathe};
export const iron=0x66625a,black=0x242526,ox=0x47362d,wax=0x5e4a42,brass=0x9d7e54;
export const edge=0xbeaa7a,steel=0x8e8a77,aged=0x735744;
export const shades=alt=>({body:alt?0x6a3d37:0x5e6050,clay:alt?0x824336:0x68694f,leaf:alt?0xa78954:0x9c8e5c});

export function fastener(k,z,y,w,r=.0065){
  k.disc(black,z,y,r*1.24,w);
  k.disc(brass,z,y,r,w+.0021);
  k.p(ox,[[z-r*.72,y+.0015],[z+r*.68,y-.0014],[z+r*.71,y+.0002],[z-r*.65,y+.0031]],w+.0031);
}

export function bore(stamp,position,r,alt){
  const [x,y,z]=position;
  lathe(stamp,[[z-r*.91,r*.85],[z-r*.77,r,black],[z-r*.36,r,aged],[z-r*.16,r*.97,brass],
    [z,r*.90,alt?edge:brass],[z,r*.68,steel],[z-r*.15,r*.61,black],[z-r*.95,r*.60,black],
    [z-r*1.30,0,black]],(u,v,h)=>[x+u,y+v,h]);
}

export function foldedBox(z,y,a,b){
  return [[z-a,y-b*.78],[z-a*.85,y-b],[z+a*.86,y-b],[z+a,y-b*.73],
    [z+a,y+b*.79],[z+a*.79,y+b],[z-a*.78,y+b],[z-a,y+b*.77]];
}

export function stripes(k,z,y,w,n,r=.0065){
  for(let j=0;j<n;j++){
    const i=z+j*.018;
    k.p(black,[[i,y],[i+r,y],[i+r+.008,y+.030],[i+.008,y+.030]],w);
    k.p(iron,[[i,y-.002],[i+r,y-.002],[i+r+.001,y],[i+.001,y]],w+.001);
  }
}

export function crest(k,z,y,w,r,alt){
  const scale=alt?1.0:.83;
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const tilt=(i+.84)*.53;
      const p=z+side*Math.sin(tilt)*r;
      const h=y-Math.cos(tilt)*r;
      k.p(i%2?brass:edge,[[p-side*r*.15,h-r*.10],[p+side*r*.10,h-r*.02],
        [p+side*r*.14,h+r*.23],[p-side*r*.11,h+r*.14]],w+.001);
    }
  }
  if(alt){
    for(let i=-1;i<=1;i++){
      k.p(edge,[[z+i*r*.34-r*.11,y-r*.45],[z+i*r*.34+r*.11,y-r*.45],
        [z+i*r*.34+r*.11,y+(i===0?.67:.45)*r],[z+i*r*.34-r*.11,y+(i===0?.67:.45)*r]],w+.003);
    }
  }else{
    k.p(brass,[[z-.55*r,y-.42*r],[z-.57*r,y-.12*r],[z-.28*r,y+.12*r],
      [z+.15*r,y+.10*r],[z+.55*r,y-.08*r],[z+.61*r,y-.43*r]],w+.003);
    k.p(edge,[[z-.30*r,y+.06*r],[z-.21*r,y+.37*r],[z+.08*r,y+.37*r],
      [z+.11*r,y+.20*r],[z+.57*r,y+.23*r],[z+.58*r,y+.10*r],[z+.16*r,y+.10*r]],w+.004);
  }
  k.p(aged,[[z-r*.47*scale,y-r*.44],[z+r*.48*scale,y-r*.41],[z+r*.47*scale,y-r*.51],
    [z-r*.43*scale,y-r*.55]],w+.004);
}

export function pistolGrip(k,stamp,alt){
  const body=shades(alt).body;
  k.p(0x494540,[[-.091,.068],[-.059,.044],[.035,.035],[.014,-.012],[-.002,-.072],[-.008,-.105],
    [-.069,-.116],[-.081,-.105],[-.068,-.069],[-.052,-.013],[-.076,.027]],.042);
  k.p(alt?wax:body,[[-.062,.024],[-.026,.031],[.009,.015],[-.012,-.086],[-.020,-.100],
    [-.070,-.108],[-.057,-.068],[-.049,-.018]],.045);
  k.p(black,[[-.067,-.093],[-.007,-.087],[-.003,-.102],[-.017,-.117],
    [-.078,-.123],[-.082,-.112]],alt?.053:.049);
  k.wire(black,[[.007,-.018],[.032,-.031],[.077,-.028],[.089,-.015],[.111,.035]],.006);
  cable(stamp,[[0,.046,.057],[0,.030,.050],[0,.018,.046],
    [0,.008,.048],[0,.002,.053],[0,-.002,.061]],[.0049,.0045,.0043,.004,.0036,.0026],0x4c4139);
  const spine=[[-.046,.014],[-.061,-.018],[-.067,-.042],[-.074,-.077],[-.081,-.098]];
  k.wire(0x36312e,spine,.0106);
  for(let i=0;i<10;i++){
    const y=-.021-.0073*i,z=-.063-.00173*i;
    cable(stamp,[[-.014,y,z+.005],[-.009,y,z-.006],[0,y,z-.009],[.009,y,z-.006],[.014,y,z+.005]],
      .0022,i%3?0x3f3731:0x51423a);
  }
  for(let i=0;i<9;i++){
    const z=-.045-i*.0024,y=-.018-i*.0081;
    k.p(black,[[z,y-.002],[z+.046,y+.005],[z+.047,y+.006],[z,y]],.048);
  }
  fastener(k,-.029,.008,.048,.004);
  fastener(k,-.048,-.081,.049,.0044);
}

export function handGrip(k,alt,index){
  const root=index===2?-.161:-.131;
  k.shaft(black,root,.172,.0225);
  k.shaft(alt?wax:0x49413b,-.121,.116,.0240);
  for(let j=0;j<17;j++){
    const z=j*.0129-.118;
    k.shaft(j%4===0?ox:alt?0x755048:0x4f4840,z,z+.0103,alt?.0264:.0253);
  }
  k.shaft(alt?edge:steel,root-.006,root+.013,.028);
  k.shaft(brass,.112,.138,.0286);
  k.shaft(black,.130,.156,.031);
  k.shaft(alt?aged:steel,.158,.190,.0217);
}

export function splitPin(stamp,from,to,r,finish=brass){
  cable(stamp,[from,to],r,finish);
  const join=from.map((x,i)=>.79*x+.21*to[i]);
  cable(stamp,[from,join],r*1.22,steel);
}
