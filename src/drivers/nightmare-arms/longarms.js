// Long locker pieces. Their stock follows +Z from the original grip, with fittings made in the owner's palette.
import {amber,brass,dark,gold,iron,navy,red,rope,steel,wood,Q,TURN} from './bench.js';

const oak=0xae7848,ebony=0x3e2b26,tin=0x77777c,verdigris=0x4b8170,burnt=0x594238;
const point=(z,y=0,x=0)=>[x,y,z];

function lash(k,z,diameter,color,count){
  for(let i=0;i<count;i++)k.c(color,0,0,z+i*.012,diameter,.015,diameter,.13,Q);
}

function ax(k,segments,color){
  for(const [start,end,width] of segments)k.shaft(color,start,end,width);
}

function pins(k,z,y,spread,color,diameter=.018){
  for(const sign of [-1,1])k.c(color,sign*spread,y,z,diameter,.012,diameter,Q);
}

function boatPole(k,alt){
  ax(k,[[-.17,.47,.057],[.44,.79,.052],[.77,1.03,.045]],alt?ebony:oak);
  lash(k,-.13,.067,alt?0x777664:navy,16);
  k.collar(alt?verdigris:brass,-.158,.074,0,.028);
  k.collar(alt?iron:brass,.976,.064,0,.126);
  k.o(alt?steel:brass,0,0,1.035,.064,.064,.042);
  for(const z of alt?[.43,.51,.995]:[.91,.945])k.collar(alt?rope:red,z,.064,0,.017);
  if(alt){
    k.span(k.c,iron,point(.793),point(.86,.045),.027);
    k.line(iron,[point(.856,.045),point(.92,.051),point(.945,.031)],.026);
  }
  pins(k,.984,0,.03,alt?verdigris:steel);
}

function boatOar(k,alt){
  ax(k,[[-.20,.17,.07],[.14,.57,.055],[.54,.74,.072]],alt?0x565348:oak);
  k.o(alt?ebony:0xb17d51,0,0,-.188,.078,.107,.075);
  lash(k,.045,.066,alt?0x777563:rope,12);
  // Lapped boards follow a fan that broadens from the loom.
  for(let i=-2;i<=2;i++){
    const w=alt?.038:.046,y=i*w*.82,end=1.035-Math.abs(i)*.02;
    const color=(alt?[0x3e514e,0x63705f]:[0x96633d,0xb9814d])[Math.abs(i)%2];
    k.span(k.r,color,point(.62,y*.35),point(end,y),.039,w);
    k.o(color,0,y,end-.003,.039,w,.062);
  }
  k.o(alt?iron:0x7a552f,0,0,.75,.064,.106,.32);
  for(const z of alt?[.715,.87,.99]:[.8,.982]){
    k.r(alt?iron:navy,0,0,z,.049,.12+(z-.65)*.32,.026);
    pins(k,z,0,.025,alt?verdigris:brass,.015);
  }
}

function mop(k,alt){
  ax(k,[[-.15,.48,.052],[.44,.86,.045]],alt?burnt:oak);
  lash(k,-.095,.064,alt?0x675333:navy,12);
  k.collar(alt?iron:brass,.79,.087,0,.13);
  k.collar(alt?verdigris:brass,.746,.097,0,.019);
  lash(k,.792,.104,alt?0x58442f:0x5f3428,5);
  // Cloth folds share a rounded shoulder under the bind. Frayed strands remain part of the head.
  k.o(alt?0x72553b:0xbb895e,0,0,.853,.126,.151,.148);
  for(let i=0;i<21;i++){
    const angle=i*2.399963,dx=Math.cos(angle),dy=Math.sin(angle);
    const color=(alt?[0x99744e,0x846143,0x74543c]:[0xdcaf7c,0xbc8e62,0x9c7653])[i%3];
    const tail=(alt?1.04:1.07)-(i%6)*.018;
    const base=point(.817,dy*.044,dx*.038);
    const elbow=point(.896+(i%2)*.016,dy*.082,dx*.058);
    const fold=point(tail-.024,dy*(alt?.12:.107),dx*.065);
    const end=point(tail,dy*(alt?.133:.121)+(i%3-1)*.019,dx*.074);
    k.span(k.c,color,base,elbow,.034,.035);
    k.line(color,[elbow,fold,end],alt?.024:.028);
    k.o(color,...elbow,.032,.032,.043);
    for(let j=0;j<2;j++){
      const loose=point(tail+.019+j*.013,end[1]+(j-.5)*.038,end[0]+(1-j)*.018);
      k.line(i%2?color:0xc79868,[fold,end,loose],j?.01:.013);
    }
  }
}

function trombone(k,alt){
  const body=alt?0x907046:gold,slide=alt?0x988452:0xc1b185;
  const gap=alt?.155:.119;
  // Rear tuning bow and long outer slide close real loops, with a brace across each pair of tubes.
  k.arc(body,gap/2,-.055,gap/2,Q,Math.PI*1.5,11,.036,0,1);
  k.shaft(body,-.059,.64,.036,gap);
  k.shaft(slide,.43,.944,.038,gap);
  k.shaft(slide,.43,.944,.038);
  k.arc(slide,gap/2,.939,gap/2,-Q,Q,11,.037,0,1);
  k.shaft(body,-.06,.656,.039);
  for(const z of [.02,.49,.72])k.span(k.c,body,point(z,0),point(z,gap),.033);
  k.collar(alt?verdigris:brass,.465,.051,gap,.075);
  k.collar(alt?verdigris:brass,.465,.051,0,.075);
  // Bell steps get smaller toward the outer rim, defined inside by shaded rings.
  const bell=alt?[.055,.065,.081,.108,.15,.212]:[.049,.058,.077,.1,.145,.19];
  const y=-.073;
  k.arc(body,y/2,.202,-y/2,-Q,Q,10,.041,0,1);
  k.shaft(body,.2,.44,.042,y);
  for(let i=0;i<bell.length;i++){
    const start=.429+i*.043;
    k.shaft(body,start,start+.047,bell[i],y);
  }
  k.collar(alt?verdigris:brass,.684,bell[5]+.011,y,.02);
  k.collar(burnt,.695,bell[5]*.87,y,.006);
  k.collar(dark,.699,bell[5]*.58,y,.004);
  k.shaft(body,-.126,-.057,.024,gap);
  k.collar(alt?tin:steel,-.127,.05,gap,.024);
  if(alt){
    k.span(k.r,iron,point(.644,.005),point(.593,gap),.026,.022);
    k.collar(verdigris,-.012,.058,0,.033);
  }
}

// Raised, irregular cortex patches soften into the larger bone shapes.
function wearPatches(k,patches,tone){
  for(const [x,y,z,width,height,length,tilt] of patches)k.o(tone,x,y,z,width,height,length,0,tilt);
}

function legBone(k,alt){
  const cortex=alt?0xa18360:0xcda47a,core=alt?0xc2a27b:0xe6c391;
  k.o(cortex,0,-.014,.402,.088,.108,1.08,0,-.035);
  k.o(core,.014,.006,.456,.068,.087,.75,0,.047);
  k.o(cortex,-.016,.034,-.069,.113,.108,.23,0,.21);
  k.o(core,.012,-.044,-.049,.121,.099,.242,0,-.22);
  k.o(cortex,-.01,-.023,.793,.139,.137,.278,0,-.16);
  k.o(core,.031,.039,.822,.143,.13,.214,0,.3);
  k.o(cortex,-.043,-.062,.867,.119,.106,.162,0,-.2);
  wearPatches(k,[[.042,-.014,.53,.023,.061,.242,-.071],[-.04,.014,.722,.025,.063,.166,.12],
    [.022,-.083,.792,.065,.026,.106,.07],[-.037,.06,-.103,.052,.05,.097,.35]],alt?0xd1b386:0xe9cd9f);
  if(alt){
    for(const z of [.672,.729,.796])k.collar(iron,z,.148,0,.023);
    lash(k,-.027,.131,0x68413b,8);
    k.span(k.r,iron,point(.647,.042,.047),point(.859,.081,.055),.023,.029);
    k.line(iron,[point(.7,-.056),point(.737,-.115),point(.86,-.132),point(.915,-.069)],.032);
    k.o(iron,0,-.123,.796,.046,.052,.081,0,-.23);
    return;
  }
  lash(k,.023,.106,0x936d40,9);
}

function marrowBone(k,alt){
  const shell=alt?0x9f826b:0xc8a777,high=alt?0xc2a07b:0xe4c49b,marrow=alt?0x614231:0xa66e48;
  k.o(shell,.004,-.013,.378,.136,.116,.858,0,-.053);
  k.o(high,.016,-.016,.013,.151,.137,.312,0,.105);
  k.o(shell,-.006,.014,.682,.172,.164,.241,0,-.08);
  k.o(high,.023,-.037,.703,.144,.113,.234,0,.19);
  k.o(shell,-.014,-.033,.091,.118,.142,.35,0,.127);
  for(const [z,w,h] of [[-.121,.104,.088],[.798,.138,.098]]){
    const out=Math.sign(z),angle=out*.22;
    k.o(high,.009,.007,z,w*1.23,h*1.39,.061,0,angle);
    k.c(marrow,.01,.007,z+out*.03,w*.98,.014,h*.98,0,Q+angle);
    k.c(alt?0x402d27:0x794d36,.01,.006,z+out*.038,w*.57,.005,h*.65,0,Q+angle);
  }
  wearPatches(k,[[.048,.016,.517,.049,.051,.23,.07],[-.05,.006,.349,.049,.059,.16,.09],
    [-.046,-.021,.681,.055,.062,.209,.11],[.018,-.061,.743,.087,.028,.095,.22]],high);
  if(alt){
    // Long rescue splints stay tied to the bone with the old red harness webbing.
    k.collar(0x644539,.636,.174,0,.047);
    k.collar(0x644539,.706,.184,0,.038);
    for(const x of [-.059,.059]){
      k.line(0x6a5038,[point(.306,-.029,x),point(.56,-.054,x),point(.72,-.053,x)],.037);
    }
    pins(k,.637,0,.081,tin,.018);
  }
  lash(k,.016,.155,alt?0x893d31:0x8e5d39,8);
}

function fishingRod(k,alt){
  const reed=alt?0x5f543c:0xa78041,metal=alt?iron:brass,bind=alt?0x884272:navy;
  ax(k,[[-.15,.185,.042],[.16,.49,.034],[.46,.785,.025],[.76,1.077,.017]],reed);
  lash(k,-.127,.062,alt?0x715934:0xa78053,17);
  k.collar(metal,.098,.067,0,.053);
  k.span(k.c,metal,point(.104),point(.11,-.085),.037);
  k.c(metal,0,-.087,.11,.129,.066,.129,Q);
  for(const x of [-.04,.04])k.c(alt?amber:steel,x,-.087,.11,.143,.026,.143,Q);
  k.c(reed,.058,-.087,.11,.084,.019,.084,Q);
  k.line(metal,[point(.114,-.084,.066),point(.145,-.052,.092),point(.163,-.048,.094)],.022);
  k.o(dark,.1,-.045,.165,.033,.035,.034);
  const guides=[[.22,-.058],[.425,-.052],[.634,-.047],[.841,-.039],[1.065,-.022]];
  for(const [z,y] of guides){
    k.collar(bind,z-.02,.042,0,.026);
    k.line(metal,[point(z-.018),point(z,y),point(z+.014)],.014);
  }
  k.line(alt?0xad9967:0xc5be9d,[point(.11,-.124),...guides.map(([z,y])=>point(z,y))],.01);
  if(alt){
    k.line(metal,[point(1.064,-.022),point(1.071,-.091),point(1.041,-.143)],.013);
    k.o(amber,0,-.112,1.06,.033,.067,.025);
  }
}

function crook(k,alt){
  const timber=alt?ebony:wood,ferrule=alt?0x8a683f:steel;
  ax(k,[[-.16,.33,.059],[.31,.61,.052],[.58,.811,.046]],timber);
  const R=alt?.152:.124;
  k.arc(timber,R,.802,R,-Q,alt?2.91:2.55,22,alt?.061:.053,0,1);
  const a=alt?2.91:2.55;
  k.o(timber,0,R+R*Math.sin(a),.802+R*Math.cos(a),.057,.062,.067);
  k.collar(ferrule,-.148,.066,0,.053);
  lash(k,-.073,.071,alt?0x806b45:rope,16);
  k.collar(ferrule,.144,.073,0,.032);
  if(alt){
    k.arc(amber,R,.802,R,-.5,.6,8,.068,0,1);
    k.collar(amber,.75,.067,0,.053);
  }else{
    k.collar(steel,.758,.059,0,.04);
    k.span(k.c,oak,point(.43,.019),point(.559,.017),.017);
  }
}

function singlestick(k){
  ax(k,[[-.126,.31,.055],[.28,.669,.046],[.64,1.018,.034]],oak);
  k.o(wood,0,0,1.019,.035,.035,.05);
  lash(k,-.094,.066,ebony,16);
  k.collar(brass,-.12,.076,0,.032);
  k.collar(brass,.112,.075,0,.032);
  // The woven guard is laced around the grip instead of sitting loose beside it.
  for(let i=0;i<8;i++){
    const a=i*TURN/8,x=.102*Math.cos(a),y=.134*Math.sin(a);
    k.line(i%2?0x9d6c40:ebony,[point(-.118),point(-.053,y,x),point(.04,y,x),point(.112)],.031);
  }
  for(const z of [-.043,-.007,.029]){
    const hoops=Array.from({length:13},(_,i)=>point(z,.134*Math.sin(i*TURN/12),.102*Math.cos(i*TURN/12)));
    k.line(z===-.007?brass:0xb1804b,hoops,.025);
  }
}

export const longArms={
  whistlestop:boatPole,'dock-brawler':boatOar,'whistlestop-ii':mop,'blue-note':trombone,'scent-trail':legBone,
  ranger:marrowBone,'honey-run':fishingRod,bramble:crook,'baker-street':singlestick,
};
