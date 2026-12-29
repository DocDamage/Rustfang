// What the bears, the castle, the laboratory and Baker Street fight with.
import {dark,iron,steel,brass,gold,cream,bone,red,rust,wood,amber,green,blue,ruby,glass,Q,round} from './bench.js';

export const honeyDipper=(cloth)=>k=>{
  k.shaft(wood,-.2,.34,.055);
  for(let i=0;i<5;i++)round(8,(a,j)=>k.r((i+j)%2?cloth:cream,.03*Math.sin(a),.03*Math.cos(a),-.14+i*.042,.026,.012,.042,
    -a));
  for(const [z,w] of [[-.18,.085],[.07,.085],[.3,.14]])k.collar(brass,z,w,0,.05);
  k.ring(brass,0,-.25,.045,.018);k.shaft(wood,.1,.3,.075);
  k.shaft(0x5d3820,.3,.68,.12);
  [.2,.27,.32,.32,.28,.21].forEach((w,i)=>{
    const z=.36+i*.06;
    k.shaft(0x9a5f2c,z-.02,z+.02,w);k.shaft(amber,z-.012,z+.012,w*1.03);
    for(const [a,long] of [[2.7+i*.35,.05+.02*(i%3)],[3.5-i*.2,.08-.015*(i%3)]]){
      const x=w*.5*Math.sin(a),y=w*.5*Math.cos(a);
      k.span(k.c,amber,[x,y,z],[x,y-long,z],.018);k.o(amber,x,y-long,z,.03,.04,.03);
    }
  });
  k.shaft(0xb98246,.68,.69,.17);k.shaft(0x7a4a24,.688,.694,.09);
};
export const hiveFlail=(cloth)=>k=>{
  k.line(wood,[[0,.01,-.24],[0,-.006,-.08],[0,.008,.06],[0,0,.16]],.062);
  k.spike(wood,[0,.02,.02],[0,.09,.07],.035);k.spike(wood,[.02,-.01,-.12],[.07,-.05,-.08],.03);
  for(const z of [-.24,.15])k.collar(brass,z,.09,0,.05);k.spike(brass,[0,0,-.26],[0,0,-.34],.085);
  for(let i=0;i<4;i++)k.c(cloth,0,0,-.1+i*.03,.076,.026,.076,i%2?.4:-.4,Q);
  for(const q of [-1,1])k.line(cloth,[[0,-.03,-.07],[q*.04,-.11,-.08+q*.02],[q*.06,-.18,-.06+q*.03]],.024);
  k.chain(iron,[[0,0,.17],[0,-.015,.215],[0,-.025,.26],[0,-.03,.305],[0,-.03,.35],[0,-.03,.4]],.052);
  const mid=[0,-.03,.58],n=22;
  k.o(iron,...mid,.37,.37,.37);
  for(let i=0;i<n;i++){
    const y=1-2*(i+.5)/n,s=Math.sqrt(1-y*y),a=i*2.39996,d=[s*Math.cos(a),y,s*Math.sin(a)];
    const at=u=>mid.map((m,j)=>m+d[j]*u);
    if(i%3===1){k.span(k.c,iron,at(.17),at(.2),.09);k.spike(steel,at(.19),at(.32),.062);}
    else{k.span(k.c,rust,at(.16),at(.184),.15);k.span(k.c,amber,at(.17),at(.194),.122);k.span(k.c,0xffd060,at(.18),
      at(.197),.06);}
  }
};
export const vesperCane=k=>{
  k.shaft(dark,-.12,.14,.055);
  k.line(steel,[[0,0,-.12],[0,.03,-.2],[0,.03,-.27],[0,-.03,-.31],[0,-.09,-.29]],.062);
  // The dragon: a skull and jaw closed on a ruby, with a mane of scales.
  k.o(steel,0,-.12,-.26,.08,.12,.09);k.r(steel,0,-.17,-.225,.055,.1,.04,0,-.35);k.r(steel,0,-.16,-.16,.045,.09,.025,0,
    -.1);
  k.o(ruby,0,-.19,-.19,.055,.055,.055);
  for(const q of [-1,1]){
    k.spike(bone,[q*.03,-.09,-.29],[q*.05,-.02,-.37],.03);k.o(ruby,q*.036,-.14,-.27,.016,.022,.016);
    k.spike(cream,[q*.018,-.21,-.21],[q*.018,-.215,-.17],.014);
  }
  for(let i=0;i<5;i++)k.spike(steel,[0,.02+.02*(i%2),-.13-i*.035],[0,.09,-.16-i*.045],.04,.02);
  for(const [z,w] of [[.12,.085],[.17,.075],[-.1,.07]])k.collar(steel,z,w,0,.035);
  for(const q of [-1,1])k.spike(steel,[0,q*.03,.16],[0,q*.08,.22],.04,.03);
  for(let i=0;i<6;i++)k.r(i%2?0xb9bbc4:steel,0,0,.23+i*.1,.018,.052-i*.005,.102);
  k.spike(steel,[0,0,.78],[0,0,1],.026,.018);
  for(const q of [-1,1])k.r(dark,q*.011,0,.36,.004,.012,.3);
};
export const wingGuillotine=k=>{
  k.shaft(dark,-.34,.5,.05);
  for(let i=0;i<7;i++)k.c(rust,0,0,-.2+i*.07,.056,.01,.056,i%2?.7:-.7,Q);
  for(const z of [-.27,.22,.3])k.collar(steel,z,.075,0,.04);
  k.ring(steel,0,-.4,.06,.022);
  round(3,a=>k.line(steel,[[0,.016*Math.sin(a),-.4+.016*Math.cos(a)],
    [0,.061*Math.sin(a),-.4+.061*Math.cos(a)]],.012));
  k.o(ruby,0,0,-.4,.05,.05,.05);
  round(5,a=>k.spike(steel,[0,.06*Math.sin(a+Math.PI),-.4+.06*Math.cos(a+Math.PI)],[0,.12*Math.sin(a+Math.PI),
    -.4+.12*Math.cos(a+Math.PI)],.035,.03));
  k.o(ruby,0,0,.53,.09,.09,.15);
  round(8,(a,i)=>k.spike(steel,[0,.05*Math.sin(a),.53+.07*Math.cos(a)],[0,.12*Math.sin(a),.53+(i?.13:.32)*Math.cos(a)],
    .045,.035));
  for(const q of [-1,1]){
    k.arc(steel,q*.02,.3,.42,q*.28,q*1.95,18,u=>.016+.075*Math.sin(Math.PI*Math.min(1,.12+u*.88))**.8,0,.24);
    k.arc(dark,q*.02,.33,.33,q*.5,q*1.3,8,.05,0,.5);
    k.arc(steel,q*.15,.62,.1,q*-1.2,q*1.4+Math.PI*0,7,.02,0,1);
    k.span(k.r,steel,[0,q*.04,.5],[0,q*.28,.56],.03,.05);
    // The red leather between the finger bones, scalloped along its lower edge.
    for(let i=0;i<4;i++){
      const a=q*(.62+i*.32),b=q*(.62+i*.32+.32),hub=[0,q*.05,.47];
      const p=[0,q*.02+.4*Math.sin(a),.3+.4*Math.cos(a)],e=[0,q*.02+.4*Math.sin(b),.3+.4*Math.cos(b)];
      k.line(steel,[hub,p],.016);
      for(let j=0;j<4;j++){
        const u=(j+.5)/4,m=p.map((n,s)=>n+(e[s]-n)*u),short=.62-.3*Math.sin(Math.PI*u)*.5;
        const from=m.map((n,s)=>hub[s]+(n-hub[s])*(1-short*.62));
        k.span(k.r,red,from,m,.012,.055);
      }
    }
  }
};
export const stormYoke=k=>{
  k.shaft(0x55331f,-.2,.12,.07);
  for(let i=0;i<6;i++)k.c(red,0,0,-.15+i*.045,.078,.013,.078,i%2?.6:-.6,Q);
  for(const [z,w] of [[-.2,.1],[.13,.095],[.3,.1]])k.collar(brass,z,w,0,.055);
  k.ring(brass,0,-.27,.04,.017);
  k.shaft(blue,.15,.28,.082);k.shaft(0xe4f6ff,.16,.27,.03);
  round(6,a=>k.r(brass,.052*Math.sin(a),.052*Math.cos(a),.215,.014,.014,.14,-a));
  k.line(red,[[.05,0,.12],[.09,0,.15],[.09,0,.26],[.05,0,.3]],.016);
  k.o(brass,0,0,.34,.1,.1,.08);
  for(const q of [-1,1]){
    k.line(gold,[[0,0,.34],[0,q*.09,.4],[0,q*.1,.45],[0,q*.1,.78]],.05);
    for(const z of [.77,.8,.83])k.collar(red,z,.07,q*.1,.018);
    k.collar(brass,.86,.035,q*.1,.05);k.o(gold,0,q*.1,.9,.055,.055,.055);
  }
  const zig=[[0,.09,.72],[.03,.03,.76],[-.02,.02,.68],[.02,-.04,.74],[0,-.09,.66]];
  k.line(blue,zig,.014);k.line(0xe4f6ff,zig.map(([x,y,z])=>[-x,y,z-.14]),.01);
};
export const spinebreaker=k=>{
  k.shaft(0x4a2c26,-.16,.04,.055);for(let i=0;i<4;i++)k.c(red,0,0,-.12+i*.04,.06,.01,.06,i%2?.5:-.5,Q);
  k.collar(brass,-.18,.09,0,.07);k.spike(brass,[0,0,-.21],[0,0,-.27],.06);k.collar(brass,.05,.17,0,.035);
  round(5,a=>k.line(brass,[[.04*Math.sin(a),.04*Math.cos(a),-.15],[.11*Math.sin(a),.11*Math.cos(a),-.08],
    [.115*Math.sin(a),.115*Math.cos(a),.0],[.085*Math.sin(a),.085*Math.cos(a),.05]],.022));
  k.spike(brass,[0,.09,.05],[0,.15,.16],.05);
  const at=u=>[0,-.02+.12*u*u,.08+u*.74];
  for(let i=0;i<9;i++){
    const u=i/9,p=at(u),e=at(u+.1),w=.125-u*.06;
    k.span(k.r,i%2?0xcdbb94:bone,p,e,.05-u*.02,w);
    k.o(blue,0,p[1]-w*.45,p[2],.03,.035,.035);
    k.spike(cream,[0,p[1]+w*.4,p[2]+.02],[0,p[1]+w*.4+.055,p[2]+.075],.042,.026);
    k.spike(cream,[0,p[1]-w*.4,p[2]+.03],[0,p[1]-w*.4-.11+u*.03,p[2]+.045],.048,.026);
    for(const q of [-1,1])k.r(red,q*(.027-u*.01),p[1],p[2],.006,w*.55,.014);
  }
  k.span(k.r,brass,at(.92),[0,.09,.885],.042,.047);
  k.collar(brass,.862,.055,.088,.035);
  k.arc(bone,-.03,.76,.16,.75,-1.5,12,u=>.012+.075*Math.sin(Math.PI*(.15+u*.85)),0,.45);
};
export const lensRifle=k=>{
  const {o,r,c}=k;
  r(wood,0,-.07,-.24,.055,.12,.22,0,-.3);r(brass,0,-.1,-.35,.062,.17,.025,0,-.3);r(dark,0,-.03,-.1,.05,.08,.12,0,-.4);
  r(brass,0,.03,.02,.075,.1,.2);k.ring(brass,-.05,-.02,.04,.012);r(dark,0,-.045,-.02,.012,.04,.014);
  k.shaft(wood,.1,.44,.075,.02);k.shaft(iron,.1,.56,.042,.055);
  for(const z of [.13,.3,.43])k.collar(brass,z,.09,.025,.025);
  for(const q of [-1,1]){
    k.dial(q*.044,.03,.02,.045);
    for(const y of [.1,-.03])k.line(brass,[[q*.03,.03+(y-.03)*.4,.44],[q*.09,.04+(y-.04)*1.2,.52],
      [q*.1,.04+(y-.04)*1.5,.6]],.018);
  }
  k.hoop(brass,.045,.62,.145,.04,18);k.hoop(gold,.045,.645,.14,.022,18);
  o(glass,0,.045,.62,.26,.26,.07);o(0xf4fffa,-.045,.09,.65,.06,.045,.02);
  round(4,a=>r(brass,.17*Math.sin(a),.045+.17*Math.cos(a),.62,.05,.035,.05,-a));
  k.shaft(brass,-.08,.12,.045,.14);k.shaft(green,.1,.2,.055,.14);k.spike(green,[0,.14,.2],[0,.14,.29],.055);
  for(const z of [-.03,.08])r(brass,0,.1,z,.03,.06,.03);c(gold,0,.175,.02,.035,.03,.035);
  k.chain(gold,[[.05,-.02,.06],[.055,-.07,.08],[.055,-.09,.12],[.05,-.06,.16],[.045,-.01,.17]],.014);
};
export const vitreousFang=k=>{
  k.line(0x5c2c26,[[0,.03,-.17],[0,.012,-.08],[0,0,.03]],.056);
  for(let i=0;i<5;i++)k.c(dark,0,.02-i*.005,-.14+i*.035,.06,.01,.06,i%2?.6:-.6,Q);
  // The wolf at the end of the grip, and the finger guard hanging from its throat.
  k.o(gold,0,.045,-.22,.08,.085,.1);k.r(gold,0,.02,-.28,.045,.04,.08,0,.25);k.r(brass,0,-.012,-.265,.04,.02,.06,0,-.2);
  for(const q of [-1,1]){k.spike(gold,[q*.025,.075,-.2],[q*.035,.14,-.18],.035);k.spike(cream,[q*.014,.01,-.31],
    [q*.014,-.025,-.31],.014);}
  k.line(brass,[[0,0,-.22],[0,-.09,-.16],[0,-.11,-.05],[0,-.07,.05]],.02);
  k.ring(brass,.01,.12,.078,.034,0,16);k.o(glass,0,.01,.12,.035,.135,.135);
  for(const [y,z] of [[.11,.12],[.01,.225]])k.span(k.c,gold,[0,y-.01,z-.01],[0,y+.02,z+.015],.045);
  // Black glass that sweeps down and forward, green along the edge that cuts.
  const at=(u,low=0)=>[0,-.035-.2*Math.sin(2.5*u**.9)-low,.19+.76*u],
    wide=u=>.024+.085*Math.sin(Math.PI*Math.min(1,.3+u*.7))**.8;
  k.span(k.r,brass,[0,0,.17],[0,-.075,.32],.04,.1);k.spike(brass,[0,-.03,.28],[0,-.09,.46],.075,.034);
    k.r(brass,0,-.09,.15,.035,.07,.05,0,.3);
  for(let i=0;i<15;i++){
    const u=i/15,e=(i+1.15)/15,w=wide(u);
    k.span(k.r,dark,at(u),at(e),.022,w);
    k.span(k.r,green,at(u,w*.5),at(e,wide(e)*.5),.015,.03);
    k.span(k.r,0xc8ffd0,at(u,w*.5+.014),at(e,wide(e)*.5+.014),.007,.008);
    if(i%4===1)k.span(k.r,steel,at(u,-w*.35),at(u+.05,w*.3),.026,.01);
  }
};
