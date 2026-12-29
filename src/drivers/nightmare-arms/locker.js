// The guns and hand weapons the Nightmares carry besides the one on their sheet.
import {dark,iron,steel,brass,gold,cream,red,wood,navy,rope,fire,amber,green,blue,ruby,glass,mould,Q,
  round} from './bench.js';

// The rest of each pair's locker: what their barrels, stocks and trim are made of, and what sits on the business end.
export const kits={
  whistlestop:{stuff:cream,metal:brass,trim:red,end:'whistle'},'whistlestop-ii':{stuff:red,metal:gold,trim:cream,
    end:'whistle'},
  mayfly:{stuff:red,metal:gold,trim:cream,end:'daisy'},'mayfly-ii':{stuff:0xa03a50,metal:gold,trim:cream,end:'daisy'},
  'dock-brawler':{stuff:navy,metal:brass,trim:rope,end:'anchor'},'tall-order':{stuff:red,metal:iron,trim:0xd8a92a,
    end:'spool'},
  'blue-note':{stuff:mould,metal:gold,trim:0x5a1830,end:'horn'},'scent-trail':{stuff:0xd6991f,metal:iron,trim:red,
    end:'lamp'},
  ranger:{stuff:0xc8641e,metal:steel,trim:cream,end:'lamp'},'honey-run':{stuff:wood,metal:brass,trim:0x5f7c96,
    end:'comb'},
  bramble:{stuff:0x6a4a2c,metal:steel,trim:amber,end:'comb'},vesper:{stuff:dark,metal:steel,trim:ruby,end:'bat'},
  prometheus:{stuff:0x565a3a,metal:brass,trim:blue,end:'coil'},'baker-street':{stuff:wood,metal:brass,trim:green,
    end:'lens'},
};
const ends={
  whistle:(k,z,s,y)=>{k.shaft(gold,z,z+s*1.3,s*.8,y);k.r(dark,0,y+s*.32,z+s*.7,s*.5,s*.3,s*.34);
    k.o(gold,0,y,z+s*1.35,s*.8,s*.8,s*.4);},
  daisy:(k,z,s,y)=>k.daisy(0,y,z+s*.2,s),
  anchor:(k,z,s,y)=>{k.shaft(gold,z,z+s*1.4,s*.3,y);k.arc(gold,y,z+s*.7,s*.7,-1.2,1.2,8,s*.26);
    k.r(gold,0,y,z+s*.25,s*.8,s*.16,s*.16);},
  spool:(k,z,s,y)=>{for(const u of [0,1])k.collar(iron,z+u*s,s*1.4,y,s*.16);k.shaft(0xeac24a,z,z+s,s,y);},
  horn:(k,z,s,y)=>{for(let i=0;i<5;i++)k.shaft(gold,z+i*s*.3,z+(i+1)*s*.31,s*(.6+.32*i*i/5),y);
    k.shaft(dark,z+s*1.55,z+s*1.57,s*1.4,y);},
  lamp:(k,z,s,y)=>{for(let i=0;i<4;i++)k.shaft(brass,z+i*s*.2,z+(i+1)*s*.21,s*(.7+.18*i),y);k.o(fire,0,y,z+s*.85,s*1.05,
    s*1.05,s*.4);},
  comb:(k,z,s,y)=>{k.shaft(amber,z,z+s*.7,s*.7,y);round(6,a=>k.shaft(0xc27a18,z,z+s*.6,s*.5,y+s*.55*Math.cos(a)));
    k.o(amber,0,y-s*.7,z+s*.4,s*.3,s*.5,s*.3);},
  bat:(k,z,s,y)=>{k.shaft(steel,z,z+s*.7,s*.7,y);k.o(ruby,0,y,z+s*.8,s*.5,s*.5,s*.4);
    for(const q of [-1,1])for(let i=0;i<3;i++)k.spike(i%2?red:dark,[q*s*.2,y,z+s*.3],[q*s*(1.5-i*.3),y+s*(.5-i*.4),
      z+s*(.1-i*.15)],s*.5,s*.16);},
  coil:(k,z,s,y)=>{for(let i=0;i<5;i++)k.collar(i%2?blue:gold,z+i*s*.26,s*(1.1-i*.1),y,s*.18);k.o(0xe4f6ff,0,y,z+s*1.45,
    s*.6,s*.6,s*.6);},
  lens:(k,z,s,y)=>{k.hoop(brass,y,z+s*.3,s*.75,s*.26,14);k.o(glass,0,y,z+s*.3,s*1.35,s*1.35,s*.34);},
};
export function lockerGun(k,n,{stuff,metal,trim,end}){
  const long=[.26,.44,.32][n],y=.06;
  k.grip();
  k.r(metal,0,y,.06,.1,.12,.2);
  if(n===1){k.r(stuff,0,-.01,-.16,.06,.11,.24,0,-.22);k.shaft(stuff,.14,.14+long*.6,.09,y-.03);}
  for(const x of n===2?[-.055,.055]:[0]){
    k.c(stuff,x,y,.15+long/2,.1-.012*n,long,.1-.012*n,0,Q);
    for(let i=0;i<3;i++)k.c(i===1?trim:metal,x,y,.17+i*long*.4,.122-.012*n,.026,.122-.012*n,0,Q);
  }
  if(n===2)k.c(trim,0,y-.09,.13,.17,.09,.17,Q);
  if(n===0)k.c(trim,0,y+.09,.02,.05,.07,.05);
  ends[end](k,.15+long,[.1,.085,.13][n],y);
}
export function lockerArm(k,n,{stuff,metal,trim,end}){
  k.shaft(dark,-.12,.1,.055);
  for(const z of [-.12,.1])k.collar(metal,z,.08,0,.03);
  if(n===0){
    for(let i=0;i<6;i++)k.shaft(i===3?trim:stuff,.11+i*.055,.17+i*.055,.07+.075*Math.sin((i+1)/7*Math.PI));
    ends[end](k,.44,.1,0);
  }else if(n===1){
    k.shaft(stuff,.1,.72,.052);
    for(const z of [.25,.45,.62])k.collar(trim,z,.068,0,.03);
    k.r(metal,0,0,.8,.03,.17,.24);k.spike(metal,[0,0,.9],[0,0,1.1],.17,.03);
    k.span(k.c,metal,[0,.008,.631],[0,.094,.632],.027);
    ends[end](k,.62,.06,.09);
  }else{
    k.shaft(stuff,.1,.46,.066);
    k.r(stuff,0,0,.57,.24,.3,.26);
    for(const q of [-1,1]){k.r(metal,0,q*.12,.57,.26,.05,.28);k.r(trim,q*.125,0,.57,.012,.13,.13,0,.785);}
    ends[end](k,.7,.12,0);
  }
}
