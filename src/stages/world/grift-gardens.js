import {unit,leaf,wood,milk,candy,gold,ink,cyan,tau} from './grift-kit.js';
import {openGround} from './plan.js';

// Keep paths through each plaza, the perimeter boulevards and all loading pads open.
export function gardens(p){
  let seed=1187;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const offset=v=>v<465?Math.abs(v-310*Math.round(v/310)):Math.abs(v-(v<1025?745:1305));
  let count=0;
  for(let i=0;i<7200&&count<1720;i++){
    const x=random()*3080-1540,z=random()*3080-1540;
    const u=offset(Math.abs(x)),v=offset(Math.abs(z)),r=Math.hypot(u,v);
    if([155,465,1025,1585].some(d=>Math.min(Math.abs(Math.abs(x)-d),Math.abs(Math.abs(z)-d))<23))continue;
    if(Math.max(Math.abs(x),Math.abs(z))<470||Math.min(u,v)<24||Math.abs(r-209)<18||
       Math.abs(r-124)<12||u>256||v>256||!openGround(p,x,z,7))continue;
    if(p.boarding.some(a=>Math.hypot(a.x-x,a.z-z)<24))continue;
    const b=unit(p,x,z,'garden',random()*tau),kind=count++%5;
    if(kind===0){
      b.box(0,0,11,3,0,.65,milk);
      for(let j=-4;j<=4;j++){
        b.ball(j,1.25,0,1.25,leaf);
        b.ball(j,2.2,.32,.46,candy[(j+i+5)%5]);
      }
      for(const k of [-1,1]){
        b.box(k*3,2.5,4,1,.55,.18,wood);b.box(k*3,2,4,.22,0,1.35,wood);
      }
    }else if(kind===1){
      b.box(0,0,1,1,0,8,ink);
      for(const k of [-1,1]){
        b.pipe([0,6,0],[k*2,8,0],.18,ink);
        b.ball(k*2,8,0,.85,gold);b.paint(k*2,0,2,2,8.65,.23,ink);
      }
      b.paint(0,0,2.8,.24,3,2.5,candy[i%5]);
      b.box(0,0,4,4,0,.7,milk);b.ball(0,1,0,2,leaf,.7);
    }else{
      const h=5+random()*10;
      b.box(0,0,1.15,1.15,0,h,wood);
      for(let j=0;j<5;j++){
        const t=j*tau/5;
        b.ball(2.6*Math.cos(t),h+Math.sin(j)*1.6,2.6*Math.sin(t),3.7,
          [leaf,0x86b839,0x408f58,0x66a43e,0x367a45][(j+kind)%5],3.1);
      }
      if(kind===3)b.ball(0,h+3,0,4.6,0xed847c);
    }
  }
  for(const hall of p.coast.filter(a=>a.asset==='bumper arena'||a.asset==='sound stage')){
    const b=unit(p,hall.x,hall.z,'show lighting',hall.angle);
    b.a.host=hall;
    const height=hall.asset==='bumper arena'?11:20;
    for(let j=-2;j<=2;j++){
      b.box(0,11*j,54,.5,height,.55,ink);
      for(let i=-3;i<=3;i++){
        b.paint(i*7,11*j,4,1,height-.24,.2,(j+i)%2?cyan:gold);
        b.paint(i*7,11*j,2.7,.12,.036,.04,milk);
      }
    }
    for(const k of [-1,1]){
      const s=unit(p,hall.x+k*29,hall.z+22,'scoring booth');
      s.a.host=hall;s.box(0,0,4,4,0,5,ink);
      s.banner(height===11?'HIGH SCORE':'ON AIR',5.8,2,8,2.2,candy[height%5]);
    }
  }
}
