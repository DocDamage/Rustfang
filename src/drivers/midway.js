// The two circus drivers' own arsenal, after their weapon sheets. Barrels and shafts run along +Z from the grip.
const dark=0x1b1521,cream=0xf0dfb8,gold=0xe0a733,brass=0x9c6d26,red=0xb32a2f,wine=0x7c2333,navy=0x3c4566;
const bone=0xd8c9ad,steel=0x8d8f99,cyan=0x5fe0dc,plum=0x8d45b5,glass=0x8cc4d8;
export const round=(n,draw)=>{for(let i=0;i<n;i++)draw(i*Math.PI*2/n,i);};
/** An arc in the plane of the swing: `thick(u)` across, u running 0..1 from angle a to b. */
export function arc(c,color,y,z,R,a,b,n,thick,x=0,flat=.55){
  for(let i=0;i<n;i++){
    const u=(i+.5)/n,p=a+(b-a)*u,w=thick(u);
    c(color,x,y+R*Math.sin(p),z+R*Math.cos(p),w*flat,Math.abs(b-a)*R/n*1.35,w,0,-p);
  }
}
/** A hoop facing down the barrel. */
export const hoop=(c,color,y,z,R,w,n=14)=>round(n,a=>c(color,R*Math.cos(a),y+R*Math.sin(a),z,w,R*7/n,w,a));
export const shaft=(c,color,z0,z1,w,y=0)=>c(color,0,y,(z0+z1)/2,w,z1-z0,w,0,1.57);
function stay(c,color,a,b,w){
  const d=b.map((v,i)=>v-a[i]),length=Math.hypot(...d);
  c(color,...a.map((v,i)=>v+d[i]*.5),w,length,w,-Math.asin(d[0]/length),Math.atan2(d[2],d[1]));
}
function trumpet(c,y,z,long,from,to){
  for(let i=0;i<7;i++){
    const u=i/6,w=from+(to-from)*u**2.4;
    shaft(c,i===6?brass:gold,z+long*u,z+long*(u+1/6)+.004,w,y);
  }
  shaft(c,dark,z+long*1.17,z+long*1.18+.003,to*.86,y);
}
function bell(o,r,x,y,z,s){
  o(gold,x,y,z,s,s,s);
  r(dark,x,y-s*.12,z,s*1.02,s*.09,s*.16);
}
const grip=(r,c)=>{r(dark,0,-.05,.05,.075,.2,.09,0,-.25);c(brass,0,-.15,.03,.1,.03,.11,0,-.25);};
function star(r,x,y,z,s){
  for(let i=0;i<5;i++){
    const a=i*1.2566;
    r(cream,x-Math.sin(a)*s*.5,y+Math.cos(a)*s*.5,z,s*.36,s,.012,a);
  }
}
function mitt(o,r,c,z,s,color,checks){
  o(color,0,.02,z,s,s*1.06,s*1.12);
  o(color,.4*s,.05,z-.1*s,s*.42,s*.5,s*.74,0,0,-.2);
  c(cream,0,.01,z-s*.58,s*.74,s*.2,s*.74,0,1.57);
  if(!checks)return star(r,0,.03,z+s*.54,s*.26);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if((i+j)%2===0)
    r(cream,i*s*.22,.02+j*s*.23,z+s*(.51-.07*(i*i+j*j)),s*.22,s*.23,s*.07,0,-j*.5,i*.5);
}
const coils=(c,z0,z1,n,R)=>{for(let i=0;i<n;i++)hoop(c,i%2?red:0xd2504a,0,z0+(z1-z0)*i/(n-1),R,.024,10);};
const guns={
  punchline:[
    // Horn Blaster: a brass horn on a diamond-check canister, with its rubber bulb behind.
    (o,r,c,t,fitted)=>{
      if(!fitted)grip(r,c);
      r(brass,0,.06,.06,.09,.09,.2);
      shaft(c,navy,.03,.21,.2,.08);
      round(8,(a,i)=>r(i%2?cream:red,.094*Math.sin(a),.08+.094*Math.cos(a),.12,.05,.024,.1,-a,0));
      for(const z of [.03,.21])shaft(c,gold,z-.012,z+.012,.224,.08);
      trumpet(c,.08,.23,.24,.07,.31);
      o(dark,0,.08,-.09,.15,.15,.18);
      shaft(c,gold,-.03,.02,.07,.08);
    },
    // Seltzer: a siphon bottle laid on its side.
    (o,r,c,t,fitted)=>{
      if(!fitted)grip(r,c);
      shaft(c,glass,.02,.3,.17,.07);
      o(glass,0,.07,.3,.17,.17,.14);
      for(const z of [.05,.16,.27])shaft(c,red,z-.014,z+.014,.18,.07);
      star(r,.09,.07,.16,.07);
      shaft(c,steel,.33,.45,.08,.07);
      r(steel,0,.15,.38,.035,.04,.2,0,-.2);
      shaft(c,steel,.45,.56,.045,.07);
      shaft(c,gold,.55,.58,.075,.07);
    },
    // Cross Blaster: a coffin-bodied scattergun.
    (o,r,c,t,fitted)=>{
      if(!fitted)grip(r,c);
      for(const [color,s,x] of [[gold,1,.13],[wine,.84,.15]]){
        r(color,0,.08,.1,x,.22*s,.24*s);
        r(color,0,.08,.23,x*.99,.16*s,.2*s);
        r(color,0,.08,-.03,x*.99,.16*s,.1*s);
      }
      for(const q of [-1,1]){
        r(cream,q*.08,.08,.12,.012,.03,.2);
        r(cream,q*.08,.08,.16,.012,.12,.03);
      }
      trumpet(c,.08,.31,.21,.09,.34);
      for(let i=0;i<4;i++)t(cream,0,.21,-.02+i*.075,.045,.07,.045);
    },
  ],
  highwire:[
    // Tumbler: a harlequin tube that throws belled juggling pins.
    (o,r,c,t,fitted)=>{
      if(!fitted)grip(r,c);
      for(let i=0;i<5;i++)shaft(c,i%2?cream:wine,i*.075,(i+1)*.075,.115,.06);
      for(const z of [0,.375])shaft(c,gold,z-.013,z+.013,.142,.06);
      o(cream,0,.06,.45,.085,.085,.15);
      t(wine,0,.06,.55,.05,.12,.05,0,1.57);
      stay(c,brass,[0,.035,.37],[0,-.038,.37],.017);
      bell(o,r,0,-.045,.37,.06);
    },
    // Ring Toss: hoops stacked on a striped cone.
    (o,r,c,t,fitted)=>{
      if(!fitted)grip(r,c);
      r(wine,0,.05,.08,.09,.1,.24);
      t(cream,0,.06,.39,.13,.4,.13,0,1.57);
      for(let i=0;i<3;i++)hoop(c,i%2?brass:gold,.06,.25+i*.09,.15-i*.022,.024);
      o(cyan,0,.13,.06,.05,.05,.08);
    },
    // Trapeze Bow: the spoked wheel strung between two crescent limbs.
    (o,r,c,t)=>{
      arc(c,gold,.05,.14,.15,0,6.283,18,()=>.026,0,1);
      for(let i=0;i<4;i++)c(brass,0,.05,.14,.012,.29,.012,0,i*.785);
      o(cyan,0,.05,.14,.06,.055,.055);
      for(const q of [-1,1]){
        for(let i=0;i<8;i++){
          const u=(i+.5)/8,lean=.05*Math.PI*Math.cos(Math.PI*u)-.34*u,w=.016+.05*Math.sin(Math.PI*u);
          c(bone,0,.05+q*(.15+.25*u),.14+.05*Math.sin(Math.PI*u)-.17*u*u,w*.6,.047,w,0,q*Math.atan2(lean,.25));
        }
        c(cream,0,.05+q*.22,-.03,.007,.447,.007);
        c(brass,0,.05+q*.424,-.03,.018,.02,.018);
        bell(o,r,0,.05+q*.44,-.03,.055);
      }
      shaft(c,wine,-.12,.52,.02,.05);
      t(cyan,0,.05,.57,.06,.13,.03,0,1.57);
      for(const q of [-1,1])r(cream,q*.018,.05,-.08,.03,.012,.09,0,0,q*.4);
    },
  ],
};
const arms={
  punchline:[
    // Boxing Gloves: the starred one, on its spring cuff.
    (o,r,c)=>{
      shaft(c,cream,-.03,.03,.19);
      coils(c,.05,.13,4,.07);
      mitt(o,r,c,.32,.29,red,false);
    },
    // Spring Gauntlet, fired.
    (o,r,c)=>{
      shaft(c,gold,-.05,.03,.18);
      shaft(c,dark,-.02,0,.2);
      coils(c,.05,.55,13,.07);
      mitt(o,r,c,.74,.29,navy,true);
    },
    // Accordion Maul: a spiked bellows drum on a banded shaft.
    (o,r,c,t)=>{
      shaft(c,wine,-.22,.5,.055);
      for(let i=0;i<6;i++)shaft(c,i%2?cream:gold,-.2+i*.12,-.17+i*.12,.075);
      for(let i=0;i<7;i++)c(i%2?0x55182a:wine,0,-.135+i*.045,.62,.27+.03*(i%2),.045,.27+.03*(i%2));
      round(8,a=>r(cream,.146*Math.sin(a),0,.62+.146*Math.cos(a),.075,.075,.02,.785,0,a));
      for(const q of [-1,1]){
        c(gold,0,q*.17,.62,.34,.05,.34);
        c(dark,0,q*.199,.62,.26,.01,.26);
        t(cream,0,q*.25,.62,.08,.11,.08,q<0?3.14:0);
        round(8,a=>c(cream,.18*Math.sin(a),q*.17,.62+.18*Math.cos(a),.035,.05,.035,-1.57*Math.sin(a),1.57*Math.cos(a)));
      }
    },
  ],
  highwire:[
    // Crescent Hooks.
    (o,r,c)=>{
      shaft(c,wine,-.13,.13,.05);
      shaft(c,gold,.12,.17,.075);
      shaft(c,gold,-.15,-.12,.07);
      arc(c,cream,-.09,.31,.17,2.5,-2.1,16,u=>.012+.085*Math.sin(Math.PI*u)**.7);
      for(let i=0;i<4;i++)o(brass,0,-.09+.17*Math.sin(1.4-i*.4),.31+.17*Math.cos(1.4-i*.4),.056,.022,.022);
      c(brass,0,-.3,.33,.012,.08,.012);
      bell(o,r,0,-.36,.33,.075);
    },
    // Chain Sickle.
    (o,r,c,t)=>{
      shaft(c,0x4b3b4c,-.14,.14,.05);
      for(const z of [-.12,0,.12])shaft(c,bone,z-.014,z+.014,.066);
      for(let i=0;i<8;i++)r(steel,0,-.02*Math.sin(i*.45),.18+i*.05,i%2?.05:.018,i%2?.018:.05,.055);
      shaft(c,bone,.56,.63,.09);
      arc(c,bone,-.2,.62,.21,1.5,-.95,13,u=>.1*(1-u)**.7+.008);
      arc(c,cyan,-.2,.62,.175,1.35,-.75,11,u=>.032*(1-u)+.006,0,1.1);
      stay(c,steel,[0,-.009,-.124],[0,-.11,-.16],.012);
      for(const q of [-1,1])t(plum,0,-.1-q*.045,-.16,.05,.09,.05,q>0?3.14:0);
    },
    // Telescoping Scythe, drawn out.
    (o,r,c,t)=>{
      shaft(c,0x6c6273,-.5,.72,.042);
      for(let i=0;i<7;i++)shaft(c,bone,-.45+i*.19,-.415+i*.19,.066);
      t(plum,0,0,-.58,.07,.18,.07,0,-1.57);
      o(bone,0,0,.76,.09,.13,.15);
      for(const q of [0,1])t(bone,0,.09+q*.02,.75+q*.09,.045,.2-q*.04,.075,0,.35+q*.6);
      arc(c,bone,-.4,.4,.55,.78,-.42,17,u=>.15*(1-u)**.75+.008,0,.35);
      arc(c,cyan,-.4,.4,.495,.7,-.3,14,u=>.04*(1-u)+.006,0,.9);
      c(brass,0,-.09,.68,.01,.12,.01);
      for(const q of [-1,1])t(plum,0,-.19-q*.03,.68,.05,.07+.02*q,.05,q>0?3.14:0);
    },
  ],
};
// The alternates carry the same acts in their own finish: funeral black and tarnish, or night plum and bone.
const finish={
  punchline:{[red]:0x6e2c36,[navy]:0x2b2530,[gold]:0xb0863a,[glass]:0x7d8a72,[wine]:0x3a2630},
  highwire:{[wine]:0x55306f,[gold]:bone,[brass]:steel,[red]:plum},
};
const charm={
  // A little coffin on a nail, swinging from the grip.
  punchline(o,r,c){
    c(steel,0,-.079,-.03,.011,.158,.011);
    r(gold,0,-.18,-.03,.03,.09,.06);
    r(dark,0,-.18,-.03,.036,.07,.04);
    r(cream,0,-.175,-.03,.042,.05,.01);
    r(cream,0,-.165,-.03,.042,.01,.03);
  },
  // A pair of crystal drops.
  highwire(o,r,c,t,i,gun){
    const mount=gun?(i===2?[0,.05,-.04]:[0,-.065,.045]):[0,0,-.04];
    for(const q of [-1,1]){
      stay(c,steel,mount,[q*.03,-.104,-.04],.01);
      c(steel,q*.03,-.09,-.04,.008,.08,.008);
      t(q<0?plum:cyan,q*.03,-.115,-.04,.035,.04,.035);
      t(q<0?plum:cyan,q*.03,-.165,-.04,.035,.06,.035,3.14);
    }
  },
};
/** Draws signature item `i` (0..2) for a circus driver; false for everybody else. */
export function midwayTool(id,i,gun,alt,o,r,c,t,fitted){
  const draw=(gun?guns:arms)[id]?.[i];
  if(!draw)return false;
  const tint=f=>(color,...at)=>f(finish[id][color]??color,...at);
  const pens=alt?[o,r,c,t].map(tint):[o,r,c,t];
  draw(...pens,fitted);
  if(alt)charm[id](o,r,c,t,i,gun);
  return true;
}
