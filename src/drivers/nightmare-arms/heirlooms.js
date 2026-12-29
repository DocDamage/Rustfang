// What the riverboats, the docks, the stage and the bloodhounds fight with.
import {dark,iron,steel,brass,gold,cream,bone,red,rust,wood,navy,rope,fire,teal,ruby,plum,mould,TURN,Q,
  round} from './bench.js';

export const whistleMaul=(chain)=>k=>{
  k.shaft(cream,-.12,.3,.062);
  for(let i=0;i<6;i++)k.c(dark,0,0,-.08+i*.062,.066,.018,.066,.5,Q);
  for(const z of [-.13,.29])k.collar(brass,z,.09,0,.05);
  if(chain)k.chain(gold,[[0,0,-.15],[0,-.01,-.2],[0,-.03,-.25],[0,-.06,-.3],[0,-.09,-.34]],.034);
  else k.ring(gold,0,-.2,.04,.016);
  k.c(red,0,.05,.46,.24,.36,.24);
  for(const y of [.2,-.04])k.c(iron,0,y,.46,.255,.03,.255);
  k.c(brass,0,.25,.46,.29,.07,.29);k.c(gold,0,.29,.46,.21,.02,.21);k.c(brass,0,.302,.46,.1,.014,.1);
  round(10,a=>k.o(gold,.146*Math.cos(a),.25,.46+.146*Math.sin(a),.02,.03,.02));
  k.r(iron,0,-.08,.46,.25,.16,.25);k.c(brass,0,-.2,.46,.18,.09,.18);
  for(const q of [-1,1]){
    k.r(cream,q*.116,.1,.46,.012,.17,.05,0,.8);
    k.dial(q*.14,-.08,.46,.062);
    k.line(brass,[[q*.13,.03,.37],[q*.14,-.03,.36],[q*.12,-.12,.36],[q*.07,-.14,.31]],.026);
  }
  for(const [y,long] of [[0,.24],[-.11,chain?.17:.24]]){
    k.shaft(gold,.56,.56+long,.076,y);
    for(const z of [.59,.56+long*.55])k.collar(brass,z,.094,y,.022);
    for(const q of [-1,1])k.r(dark,q*.034,y,.6+long*.52,.018,.02,long*.34);
    k.c(dark,0,y,.563+long,.052,.012,.052,0,1.2);
  }
};
export const furnaceBell=(teeth)=>k=>{
  k.shaft(red,-.36,.42,.05);
  for(const z of [-.34,-.2,-.05,.1,.25,.38])k.collar(brass,z,.07,0,.03);
  k.spike(brass,[0,0,-.36],[0,0,-.5],.08);
  for(let i=0;i<8;i++){
    const u=i/7;k.shaft(i%3===2?rust:iron,.4+u*.28,.445+u*.28,.5-.24*u**.65);
  }
  round(teeth?14:11,(a,i)=>k.r(iron,.245*Math.sin(a),.245*Math.cos(a),teeth?.375:.38+(i%3)*.012,.085,.05,
    teeth?.07:.09-(i%3)*.02,-a));
  k.o(fire,0,0,.39,.29,.29,.2);
  round(8,a=>k.span(k.c,dark,[.15*Math.sin(a),.15*Math.cos(a),.43],[.1*Math.sin(a),.1*Math.cos(a),.285],.018));
  k.hoop(brass,0,.3,.105,.022,12);
  round(3,a=>{for(let j=-1;j<=1;j++)k.r(j?fire:0xffd070,.19*Math.sin(a+j*.2),.19*Math.cos(a+j*.2),.56,.05,.02,.12,
    -a-j*.2);});
  k.collar(brass,.7,.3,0,.03);
  k.r(brass,0,0,.76,.13,.16,.12);k.shaft(gold,.8,.87,.07);k.o(gold,0,0,.88,.05,.05,.05);
  for(const q of [-1,1]){
    k.span(k.c,brass,[0,q*.05,.77],[0,q*.19,.8],.045);
    k.wheel(red,0,q*.2,.82,.11);
  }
};
export const daisyFoil=(barbs)=>k=>{
  k.shaft(red,-.15,.1,.05);
  for(let i=0;i<6;i++)k.c(ruby,0,0,-.12+i*.036,.054,.008,.054,i%2?.5:-.5,Q);
  k.shaft(brass,-.188,-.136,.04);
  k.daisy(0,0,-.18,.05,-1);
  k.spike(gold,[0,0,.12],[0,0,1.02],.042);
  for(let i=0;i<barbs;i++)for(const q of [-1,1])k.spike(gold,[0,0,.8-i*.05],[0,q*.028,.86-i*.05],.016);
  round(6,a=>{
    const loop=Array.from({length:9},(_,j)=>{
      const u=j/8*TURN,out=.17*(.5-.5*Math.cos(u)),side=.062*Math.sin(u);
      return [out*Math.sin(a)+side*Math.cos(a),out*Math.cos(a)-side*Math.sin(a),.13-.16*(out/.17)**2];
    });
    k.line(gold,loop,.019);
    k.spike(gold,[.16*Math.sin(a),.16*Math.cos(a),-.02],[.2*Math.sin(a),.2*Math.cos(a),-.05],.03);
  });
  k.daisy(0,0,.145,.07);
};
export const briarShears=(long)=>k=>{
  for(const q of [-1,1]){
    const x=q*.014,C=-q*.29,R=.42+long;
    k.arc(iron,C,.55,R,q>0?2.38:-2.38,q>0?.7:-.7,16,u=>.13*(1-u)**.65+.012,x,.2);
    k.arc(steel,C-q*.02,.55,R,q>0?2.2:-2.2,q>0?.68:-.68,14,u=>.05*(1-u)**.6+.008,x,.62);
    k.arc(ruby,C+q*.012,.55,R,q>0?2.3:-2.3,q>0?1.1:-1.1,11,u=>.016*(1-u*.7),x,2.6);
    for(let i=0;i<4;i++){
      const p=q*(2.05-i*.33),at=[x,C+(R-.05)*Math.sin(p),.55+(R-.05)*Math.cos(p)];
      const root=[x,C+(R-.008)*Math.sin(p),.55+(R-.008)*Math.cos(p)];
      k.spike(steel,root,[x,at[1]-q*(.075-i*.01),at[2]-.03],.05,.018);
    }
    k.span(k.r,iron,[x,0,.24],[x,q*.1,.05],.03,.07);
    k.ring(gold,q*.15,-.05,.1,.032,x,16);
    round(8,a=>k.spike(gold,[x,q*.15+.11*Math.sin(a),-.05+.11*Math.cos(a)],[x,q*.15+.15*Math.sin(a),
      -.05+.15*Math.cos(a)],.026));
    k.o(ruby,q*.045,0,.25,.07,.13,.13);
  }
  k.ring(gold,0,.25,.075,.034,0,14);
  round(9,a=>k.spike(brass,[0,.08*Math.sin(a),.25+.08*Math.cos(a)],[0,.14*Math.sin(a),.25+.14*Math.cos(a)],.04,.05));
};
export const capstanFist=k=>{
  const {o,r,c}=k;
  k.shaft(rope,-.14,.08,.25);
  for(let i=0;i<6;i++)k.collar(i%2?0x9a855f:rope,-.12+i*.036,.258,0,.02);
  for(const z of [-.16,.1])k.collar(brass,z,.31,0,.045);
  round(4,a=>r(brass,.15*Math.sin(a+.78),.15*Math.cos(a+.78),-.03,.07,.03,.24,-a-.78));
  k.shaft(brass,-.26,-.16,.08);
  for(const a of [0,Q]){c(gold,0,0,-.25,.03,.42,.03,a);for(const q of [-1,1])o(gold,q*.21*Math.sin(a),q*.21*Math.cos(a),
    -.25,.06,.06,.06);}
  k.shaft(navy,.1,.24,.24);
  r(navy,0,0,.34,.3,.24,.26);r(brass,0,.135,.31,.32,.04,.2,0,.12);r(iron,0,.152,.31,.24,.03,.14,0,.12);
  // The anchor on the back of the hand.
  c(gold,0,.172,.31,.022,.15,.022,0,Q);c(gold,0,.172,.27,.09,.02,.02);
  for(const q of [-1,1])k.span(r,gold,[0,.172,.385],[q*.07,.172,.345],.022);
  k.ring(gold,.172,.225,.014,.01);
  for(let i=0;i<4;i++){
    const x=-.112+i*.075;
    r(navy,x,.06,.5,.068,.12,.13,0,-.15);r(0x2a3458,x,-.04,.54,.066,.12,.09,0,.2);r(navy,x,-.12,.49,.064,.07,.1);
    o(gold,x,.11,.49,.036,.03,.036);
  }
  r(navy,.17,-.05,.4,.08,.1,.18,0,0,-.4);r(brass,.185,-.02,.37,.07,.05,.06);
};
export const abyssAnchor=k=>{
  k.shaft(rust,-.3,.46,.062);
  for(let i=0;i<7;i++)k.c(iron,0,0,-.18+i*.08,.09,.022,.075,i%2?.6:-.6,Q);
  k.ring(rust,0,-.37,.055,.03);k.chain(rust,[[0,-.04,-.41],[0,-.08,-.45],[0,-.13,-.48],[0,-.18,-.5],[0,-.23,-.51]],.04);
  k.o(teal,0,0,.56,.17,.15,.2);
  round(6,a=>k.line(rust,[[.05*Math.sin(a),.05*Math.cos(a),.46],[.092*Math.sin(a),.082*Math.cos(a),.56],
    [.05*Math.sin(a),.05*Math.cos(a),.66]],.022));
  for(const z of [.45,.66])k.collar(rust,z,.13);
  k.spike(iron,[0,0,.66],[0,0,.86],.09);
  for(const q of [-1,1]){
    k.span(k.r,rust,[0,q*.06,.57],[0,q*.23,.6],.05,.1);
    k.arc(rust,q*.04,.42,.29,q*.1,q*1.95,15,u=>.022+.14*Math.sin(Math.PI*Math.min(1,.25+u*.75)),0,.36);
    for(const [a,s] of [[1.1,.05],[1.25,.04],[1.4,.055],[1.6,.036],[.95,.036]])
      k.o(bone,(s>.045?1:-1)*.02,q*(.04+.31*Math.sin(a)),.42+.31*Math.cos(a),s,s,s);
    for(const [y,z] of [[.09,.74],[.12,.46]]){
      k.line(ruby,[[0,q*.07,z<.6?.5:.66],[.02,q*y,z],[-.01,q*(y+.05),z+(z<.6?-.03:.05)]],.018);
      k.line(ruby,[[.02,q*y,z],[.04,q*(y+.01),z+(z<.6?-.06:.07)]],.014);
    }
  }
};
export const spoolLance=k=>{
  for(let i=0;i<8;i++)k.shaft(red,.1+i*.085,.19+i*.085,.13-i*.0095);
  for(const [z,w] of [[.1,.17],[.27,.135],[.42,.125],[.6,.095],[.77,.08]])k.collar(brass,z,w,0,.035);
  k.spike(steel,[0,0,.76],[0,0,1.18],.07,.03);k.r(steel,0,0,.86,.025,.07,.1,0,.78);
  k.shaft(0xd8a92a,-.12,.08,.18);
  for(let i=0;i<7;i++)k.collar(i%2?0xb98a1c:0xeac24a,-.1+i*.027,.187,0,.012);
  for(const z of [-.13,.085])k.collar(iron,z,.23,0,.02);
  round(14,a=>k.r(brass,.118*Math.sin(a),.118*Math.cos(a),-.13,.03,.03,.03,-a));
  k.shaft(red,-.22,-.14,.1);k.collar(brass,-.23,.12,0,.04);k.ring(brass,0,-.29,.035,.014);
  round(3,a=>k.line(gold,[[.1*Math.sin(a),.1*Math.cos(a),-.17],[.19*Math.sin(a),.19*Math.cos(a),-.1],
    [.2*Math.sin(a),.2*Math.cos(a),.03],[.15*Math.sin(a),.15*Math.cos(a),.14]],.032));
  k.line(brass,[[0,-.1,.09],[0,-.16,.09],[.02,-.24,.09]],.03);k.shaft(dark,.07,.21,.045,-.25);
  k.line(0xd8a92a,[[0,.15,.13],[0,.09,.28],[0,.075,.44]],.012);
};
export const gallowsHook=k=>{
  k.shaft(wood,-.26,.24,.058);k.span(k.c,wood,[0,0,.24],[0,-.1,.47],.054);
  k.shaft(red,-.06,.12,.066);for(let i=0;i<4;i++)k.c(0x6e2024,0,0,-.03+i*.045,.071,.014,.071,i%2?.6:-.6,Q);
  for(const [y,z] of [[0,-.24],[0,-.1],[0,.24],[-.1,.46]])k.r(iron,0,y,z,.075,.075,.06);
  k.ring(brass,0,-.32,.045,.018);
  k.wheel(red,.045,-.16,.55,.1);k.wheel(red,-.045,-.16,.55,.1);
  k.span(k.r,iron,[0,-.09,.47],[0,-.27,.62],.05,.09);
  k.arc(iron,-.24,.2,.42,-.05,-1.75,18,u=>.022+.12*(1-u)**.55,0,.3);
  k.arc(steel,-.235,.2,.375,-.35,-1.72,14,u=>.012+.03*(1-u),0,.8);
  for(let i=0;i<5;i++){
    const p=-.42-i*.26,at=[0,-.24+.36*Math.sin(p),.2+.36*Math.cos(p)];
    k.spike(gold,at,[0,-.24+.265*Math.sin(p-.12),.2+.265*Math.cos(p-.12)],.05,.03);
  }
  k.line(rope,[[0,-.2,.5],[0,-.23,.36],[0,-.23,.3]],.028);k.span(k.c,rope,[0,-.23,.37],[0,-.23,.28],.052);
  k.line(rope,[[0,-.23,.28],[0,-.28,.2],[0,-.29,.11],[0,-.24,.05],[0,-.19,.1],[0,-.19,.2],[0,-.23,.28]],.026);
};
export const velvetMic=k=>{
  k.shaft(mould,-.14,.14,.062);
  for(const z of [-.14,.14])k.collar(brass,z,.085,0,.035);
  k.spike(brass,[0,0,-.16],[0,0,-.25],.07);
  for(let i=0;i<4;i++)k.ring(gold,-.075,-.105+i*.07,.035,.02,0,10);
  k.line(gold,[[0,-.12,-.15],[0,-.135,-.03],[0,-.12,.13]],.03);
  for(const z of [-.12,-.03,.06])k.spike(gold,[0,-.125,z],[0,-.18,z+.03],.04,.025);
  k.r(steel,0,0,.19,.1,.07,.07);k.shaft(steel,.15,.25,.055);
  k.span(k.c,brass,[0,.04,.19],[0,.13,.19],.022);
  for(const z of [-1,1])k.ring(gold,.16,.19+z*.028,.026,.013,0,10);
  k.shaft(0x5a1830,.27,.55,.2);k.o(0x5a1830,0,0,.55,.2,.2,.14);
  k.o(steel,0,0,.265,.21,.21,.1);k.o(steel,0,0,.6,.17,.17,.08);
  for(let i=0;i<8;i++)k.hoop(steel,0,.29+i*.036,.104-Math.max(0,i-5)*.009,.016,14);
  for(const a of [0,Q])for(const q of [-1,1])k.r(steel,q*.104*Math.sin(a),q*.104*Math.cos(a),.42,a?.014:.034,
    a?.034:.014,.3);
  k.o(gold,0,.118,.55,.05,.02,.08);for(const q of [-1,1])k.o(gold,q*.032,.112,.53,.03,.02,.05,0,0,q*.5);
};
export const bansheeHorn=k=>{
  const {o,r}=k;
  r(plum,0,-.06,-.23,.06,.13,.26,0,-.28);r(brass,0,-.1,-.36,.066,.17,.03,0,-.28);
  for(const q of [-1,1])k.line(gold,[[q*.032,-.02,-.16],[q*.034,-.06,-.22],[q*.034,-.04,-.28],[q*.034,-.1,-.31]],.012);
  r(brass,0,.03,.03,.09,.12,.26);r(dark,0,-.07,-.04,.03,.09,.05);k.ring(brass,-.07,-.03,.045,.014);
  for(let i=0;i<5;i++)for(const q of [-1,1])r(dark,q*.047,.045,-.03+i*.035,.01,.07,.016);
  k.c(gold,0,.11,.05,.05,.05,.05);
  o(teal,0,-.1,.17,.17,.17,.17);
  round(6,a=>k.line(brass,[[.05*Math.sin(a),-.015,.17+.05*Math.cos(a)],[.092*Math.sin(a),-.1,.17+.092*Math.cos(a)],
    [.04*Math.sin(a),-.185,.17+.04*Math.cos(a)]],.016));
  k.c(brass,0,-.02,.17,.13,.03,.13);
  for(const q of [-1,1]){
    k.line(iron,[[q*.05,.06,.12],[q*.1,.11,.18],[q*.1,.12,.26],[q*.05,.08,.32]],.034);
    k.line(iron,[[q*.05,-.02,.1],[q*.11,-.06,.14],[q*.12,-.08,.24],[q*.07,0,.31]],.03);
  }
  for(let i=0;i<9;i++){const u=i/8;k.shaft(i%4===3?brass:gold,.24+u*.4,.29+u*.4,.09+.4*u**2.1,.04);}
  k.shaft(dark,.688,.694,.42,.04);k.shaft(0x4a3414,.692,.697,.26,.04);
  round(13,a=>{
    const x=Math.sin(a),y=Math.cos(a);
    k.spike(cream,[.235*x,.04+.235*y,.66],[.31*x,.04+.31*y,.76],.05);
  });
};
export const beaconCollar=(plate)=>k=>{
  k.arc(0x5c3724,0,.2,.2,.35,TURN-.35,20,.03,0,3.4);
  for(const p of [.8,1.5,2.4,3.9,4.8,5.5])k.arc(red,0,.2,.205,p-.12,p+.12,2,.042,0,2.3);
  k.arc(red,0,.2,.214,.6,2.9,9,.014,0,3.6);
  for(const q of [-1,1])k.span(k.c,gold,[q*.04,-.05,.0],[q*.04,.05,0],.016);
  k.span(k.c,gold,[-.04,.05,0],[.04,.05,0],.016);k.span(k.c,gold,[-.04,-.05,0],[.04,-.05,0],.016);
  for(const q of [-1,1])k.ring(gold,q*.24,.2,.035,.012);
  k.r(iron,0,0,.39,.15,.2,.04);k.shaft(brass,.4,.46,.13);
  for(let i=0;i<5;i++)k.shaft(i===4?gold:brass,.45+i*.024,.476+i*.024,.13+i*.016);
  round(8,a=>k.r(dark,.071*Math.sin(a),.071*Math.cos(a),.485,.018,.01,.045,-a));
  k.o(fire,0,0,.57,.16,.16,.07);k.o(0xffd880,0,0,.6,.07,.07,.03);
  if(plate){k.r(gold,0,.115,.41,.08,.05,.03);k.r(cream,0,.115,.428,.05,.02,.012);k.r(cream,0,.115,.428,.02,.05,.012);}
};
export const jawTrap=(strap)=>k=>{
  for(const q of [-1,1]){
    const jaw=[[0,.03,.1],[0,.14,.24],[0,.2,.4],[0,.15,.56]].map(p=>[p[0],p[1]*q,p[2]]);
    for(const x of [-1,1]){
      const at=(p,i)=>[x*[.1,.105,.085,.035][i],p[1],p[2]],side=jaw.map(at);
      k.line(iron,side.slice(0,3).map(p=>[p[0]*1.02,p[1]+q*.02,p[2]]),.05);
      k.line(bone,side.slice(1),.062);
      for(const [u,long] of [[.1,.06],[.35,.075],[.62,.07],[.85,.08]]){
        const i=u<.5?1:2,v=(u%.5)*2,p=side[i].map((n,j)=>n+(side[i+1][j]-n)*v);
        k.spike(cream,p,[p[0],p[1]-q*long*1.25,p[2]+.012],.036);
      }
      k.spike(cream,side[3],[side[3][0]*1.4,side[3][1]-q*.19,.6],.056);
      k.spike(bone,[side[2][0],side[2][1]+q*.02,.42],[side[2][0],side[2][1]+q*.08,.36],.06);
      k.r(fire,x*.118,q*.08,.17,.012,.035,.08,0,q*.7);
    }
    k.span(k.r,bone,jaw[3],[0,q*.1,.62],.08,.06);
    k.arc(strap,q*.03,.02,.14,q*.4,q*3,9,.018,0,3);
  }
  k.arc(strap,0,.02,.17,1.6,4.7,10,.018,0,2.6);
  for(const [y,z] of [[.14,-.06],[-.14,-.06],[0,-.15]])k.r(gold,0,y,z,.07,.05,.05);
  for(const x of [-1,1]){k.c(iron,x*.12,0,.12,.14,.04,.14,Q);k.c(brass,x*.142,0,.12,.09,.03,.09,Q);
    k.c(fire,x*.16,0,.12,.05,.02,.05,Q);}
  k.shaft(dark,-.08,.12,.05);
};
