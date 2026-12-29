// Forged fittings, aged brass and a ribbed grip for the conductor's signature pieces.
import {bevel,cable,lathe} from './lacquer-hardware.js';
import {bore,foldedBox,splitPin} from './ida-metal.js';

export {bevel,bore,cable,foldedBox,lathe,splitPin};
export const coal=0x29262b,iron=0x625a59,brass=0xa78655,aged=0x785843,edge=0xb7a074;
export const steel=0x92908a,leather=0x59433e,cream=0xb9ac88,red=0x7f413a,green=0x466e59;
export const livery=alt=>({body:alt?0x4c5359:0x62383a,panel:alt?0x555e63:0x724341,rim:alt?edge:aged});

export function stampScrew(k,z,y,w,r=.0053){
  k.disc(coal,z,y,r*1.22,w);
  k.disc(brass,z,y,r,w+.0018);
  k.p(aged,[[z-r*.75,y-.0017],[z+r*.76,y+.0012],[z+r*.63,y+.0031],[z-r*.73,y+.0006]],w+.0028);
}

export function holder(k,stamp,alt,gun,slot){
  if(gun){
    const points=[
      [[-.059,.045],[-.018,.051],[.036,.023],[.024,-.020],[.007,-.080],[-.011,-.112],
        [-.034,-.121],[-.065,-.115],[-.077,-.096],[-.074,-.061],[-.072,-.024]],
      [[-.072,.042],[-.043,.067],[.023,.026],[.027,-.004],[.017,-.057],[-.001,-.094],
        [-.011,-.112],[-.070,-.106],[-.079,-.086],[-.070,-.041],[-.068,.003]],
      [[-.084,.051],[-.051,.059],[.030,.031],[.018,-.019],[.009,-.056],[-.010,-.098],
        [-.012,-.119],[-.069,-.119],[-.086,-.104],[-.076,-.059],[-.066,-.015]]
    ][slot];
    const scale=slot===1?.038:.041;
    bevel(stamp,points,scale,[alt?0x3f3937:leather,coal,0x504543]);
    for(const side of [-1,1]){
      const seam=points.slice(3,-1).map(([z,y],i)=>[side*(i===3?scale*.46:scale*.37),y+.002,z]);
      cable(stamp,seam,slot===0?.0037:.0030,slot===1?coal:0x4c3834);
    }
    if(slot!==0)k.p(alt?0x444244:leather,foldedBox(-.035,-.056,.024,.040),scale+.0021);
    for(let i=0;i<11;i++){
      const y=-.016-i*.0084,z=-.058-.0007*i;
      k.p(i%4===0?iron:coal,[[z,y],[z+.039,y+.004],[z+.041,y+.006],[z,y+.0018]],scale+.0028);
    }
    const triggerLoops=[
      [[.004,-.012],[.028,-.037],[.067,-.033],[.091,-.016],[.109,.027],[.117,.049]],
      [[.005,-.010],[.026,-.035],[.067,-.033],[.084,-.020],[.103,.013],[.104,.048]],
      [[.006,-.010],[.026,-.031],[.073,-.028],[.090,-.012],[.107,.025]]
    ];
    k.wire(coal,triggerLoops[slot],.0056);
    cable(stamp,[[0,.032,.052],[0,.015,.048],[0,.002,.051],[0,-.008,.059]],
      [.0049,.0044,.0041,.0028],iron);
    stampScrew(k,-.047,-.088,scale+.0031,.0043);
    stampScrew(k,-.039,-.018,scale+.0031,.0043);
    if(slot===0)k.shaft(aged,-.070,-.052,.0170,-.102);
    if(slot===1)k.p(iron,foldedBox(-.045,-.101,.032,.009),.041);
    if(slot===2)k.p(brass,foldedBox(-.048,-.112,.033,.008),.046);
  }else{
  const start=slot===0?-.122:slot===1?-.148:-.178;
    k.shaft(coal,start,.177,.0213);
    for(let i=0;i<18;i++){
      const z=-.116+i*.0136;
    const finish=slot===0?0x58433b:slot===1?0x484348:0x3e3331;
    k.shaft(i%(slot+2)===0?aged:finish,z,z+.0121,.0248+alt*.0006);
    }
    k.shaft(brass,start-.008,start+.014,.0282);
    k.shaft(iron,.125,.151,.0263);
    k.shaft(alt?aged:brass,.143,.175,.0301);
  }
}

export function roundel(k,z,y,w,r,alt){
  for(const [color,scale,extra] of [[coal,1,0],[aged,.962,.0025],[brass,.90,.0048],
    [iron,.80,.0056],[cream,.752,.0069]])k.disc(color,z,y,r*scale,w+extra);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,s=Math.sin(a),c=Math.cos(a),m=i%3?.0023:.0039;
    const p=[.58*r,.68*r].map(v=>[z+v*c,y+v*s]);
    k.p(coal,[[p[0][0]+m*s,p[0][1]-m*c],[p[1][0]+m*.38*s,p[1][1]-m*.38*c],
      [p[1][0]-m*.38*s,p[1][1]+m*.38*c],[p[0][0]-m*s,p[0][1]+m*c]],w+.0076);
  }
  const hands=alt?[[.37,.47],[-.22,.36],[-.03,-.63]]:[[.33,-.41],[-.21,.38],[.59,.23]];
  for(const [i,[u,v]] of hands.entries()){
    const t=i===2?.0011:.0024;
    k.p(i===2?red:coal,[[z-t,y-t],[z+t,y-t],[z+u*r+t,y+v*r],[z+u*r-t,y+v*r]],w+.0084);
  }
  k.disc(aged,z,y,.0039,w+.0113);
}

export function plateRibs(k,z,y,r,w,color=brass){
  for(let j=-1;j<=1;j++){
    const u=z+j*.0127;
    k.p(coal,foldedBox(u,y,.0048,r),w);
    k.p(color,[[u-.0045,y-r],[u-.001,y-r+.002],[u+.005,y+r],[u+.001,y+r]],w+.0019);
  }
}

export function boreTube(stamp,at,r,start,alt){
  const [x,y,z]=at,c=livery(alt);
  lathe(stamp,[[start,r*.9],[start+.010,r*1.12,iron],[start+.023,r*1.09,c.panel],
    [z-.037,r,coal],[z-.027,r*1.02,brass],[z-.019,r*1.01,c.panel],[z-.009,r*1.11,aged]],
  (u,v,h)=>[x+u,y+v,h]);
  bore(stamp,at,r,alt);
}
