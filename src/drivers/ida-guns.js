// Ida's fitted service weapons. Bore coordinates come from the actual modeled mouths.
import {aged, bevel, black, bore, brass, cable, crest, edge, fastener, foldedBox, iron,
  lathe, ox, shades, splitPin, steel, stripes} from './ida-metal.js';

function medalDisk(k,stamp,z,y,r,width,alt){
  const color=shades(alt);
  const points=Array.from({length:(alt?12:8)*2},(_,i)=>{
    const a=Math.PI*i/(alt?12:8),v=r*(i%2?.53:1);
    return [z+v*Math.sin(a),y+v*Math.cos(a)];
  });
  bevel(stamp,points,width,[aged,ox,brass]);
  k.disc(black,z,y,r*.57,width+.003);
  k.disc(brass,z,y,r*.55,width+.005);
  k.disc(edge,z,y,r*.501,width+.007);
  k.disc(alt?color.clay:ox,z,y,r*.449,width+.009);
  k.disc(iron,z,y,r*.43,width+.010);
  crest(k,z,y,width+.011,r*.39,alt);
  for(let i=0;i<8;i++){
    const a=(i+.4)*Math.PI/4;
    const a0=z+r*.498*Math.cos(a),b0=y+r*.498*Math.sin(a);
    k.p(brass,[[a0-.0018,b0],[a0,b0-.0015],[a0+.0018,b0],[a0,b0+.0015]],width+.014);
  }
}

export function rollCall(k,stamp,alt){
  const {p,shaft,wire}=k;
  const color=shades(alt),body=color.body;
  const cast=alt?[[-.077,.035],[-.073,.083],[-.037,.098],[.077,.112],[.164,.110],
    [.190,.083],[.179,.048],[.083,.022],[-.025,.029]]:
    [[-.079,.038],[-.065,.102],[-.007,.117],[.123,.109],[.155,.087],
      [.153,.039],[.093,.028],[-.057,.028]];
  bevel(stamp,cast,.058,[iron,body,steel]);
  const muzzle=[0,.074,alt?.236:.208];
  const end=muzzle[2];
  lathe(stamp,[[.081,.027],[.099,.028,black],[.124,.030,body],[.141,.031,aged],
    [end-.038,.030,body],[end-.026,.032,aged],[end-.017,.029,iron],[end-.009,.027,brass]],
    (x,y,z)=>[x,y+.074,z]);
  bore(stamp,muzzle,alt?.0275:.0243,alt);
  for(let i=0;i<5;i++){
    const z=.119+i*.0126;
    shaft(i%2?iron:body,z,z+.007,.0297,.074);
  }
  const r=alt?.075:.067,y=alt?.078:.087,z=alt?.030:.043;
  medalDisk(k,stamp,z,y,r,alt?.068:.065,alt);
  panelMarks(k,alt);
  for(const side of [-1,1]){
    const x=side*.031;
    const wirePath=alt?[[x,.036,.086],[x*.98,.034,.121],[x*.68,.041,.154],[x*.63,.061,.164]]:
      [[x*.91,.106,.089],[x,.110,.123],[x*.93,.104,.140],[x*.65,.092,.156]];
    cable(stamp,wirePath,.0027,aged);
    splitPin(stamp,[x,.094,.134],[x*.84,.094,.134],.0048);
  }
  if(alt){
    p(ox,[[.135,.091],[.172,.109],[.201,.103],[.188,.091],[.156,.082]],.039);
    wire(edge,[[.140,.090],[.174,.106],[.194,.102]],.0022);
  }else{
    p(black,[[-.057,.092],[-.045,.126],[-.016,.122],[.002,.104]],.051);
    fastener(k,-.043,.107,.053,.005);
  }
  return {bores:[muzzle]};
}

function panelMarks(k,alt){
  const z=alt?-.041:-.024,y=.053;
  k.p(ox,foldedBox(z,y,.019,.015),.068);
  for(let i=0;i<3;i++){
    const v=y-.011+i*.008;
    k.p(steel,[[z-.015,v],[z+.012,v],[z+.012,v+.0012],[z-.015,v+.0012]],.070);
  }
  fastener(k,z-.012,y+.006,.075,.004);
}

function thumbLatch(k,stamp,z,y,absX,alt){
  const small=.011;
  for(const side of [-1,1]){
    const x=side*absX;
    splitPin(stamp,[x*.89,y,z],[x*1.12,y,z],small,black);
    cable(stamp,[[x,y,z],[x*1.10,y+.013,z+.009],[x*1.02,y+.014,z+.032]],
      [.006,.005,.0038],alt?brass:iron);
    cable(stamp,[[x*.86,y+.010,z+.031],[x*1.09,y+.014,z+.032]],.0051,brass);
  }
}

export function rationTin(k,stamp,alt){
  const {p,shaft,wire}=k;
  const color=shades(alt);
  const z=alt?.137:.147,y=alt?.083:.075;
  const box=foldedBox(z,y,alt?.138:.151,alt?.084:.071);
  bevel(stamp,box,alt?.090:.077,[iron,color.body,steel]);
  p(ox,foldedBox(z-.012,y,alt?.126:.141,alt?.074:.062),alt?.092:.081);
  p(color.clay,foldedBox(z-.014,y,alt?.118:.131,alt?.067:.056),alt?.094:.083);
  p(alt?waxColor():ox,foldedBox(z+.095,y+.003,.025,.051),alt?.097:.086);
  for(const i of [-1,1]){
    const b=y+(alt?.064:.053)*i;
    p(steel,[[z-.139,b],[z+.115,b],[z+.122,b+.0055],[z-.139,b+.0041]],alt?.095:.084);
  }
  const centers=alt?[z-.102,z+.033]:[z-.10,z+.012,z+.106];
  for(const a of centers){
    shaft(iron,a-.011,a+.024,.009,y-.064);
    shaft(brass,a-.002,a+.010,.010,y-.065);
    for(const s of [-1,1]){
      cable(stamp,[[s*.030,y-.060,a-.010],[s*.046,y-.067,a+.002],[s*.042,y-.059,a+.018]],.006,aged);
    }
    fastener(k,a,y-.058,alt?.096:.086,.0057);
  }
  const carry=alt?[[z-.075,y+.073],[z-.086,y+.101],[z-.070,y+.121],[z+.028,y+.116],
    [z+.053,y+.098],[z+.059,y+.069]]:
    [[z-.113,y+.064],[z-.102,y+.092],[z-.082,y+.105],[z+.010,y+.105],[z+.051,y+.083],[z+.056,y+.067]];
  wire(iron,carry,alt?.0074:.0063);
  wire(ox,carry.slice(1,-1),.0035);
  fastener(k,z-.081,y+.060,alt?.101:.092,.008);
  fastener(k,z+.049,y+.057,alt?.100:.091,.008);
  thumbLatch(k,stamp,z+.047,y+.029,alt?.049:.043,alt);
  thumbLatch(k,stamp,z-.091,y+.029,alt?.049:.043,alt);
  crest(k,z-.013,y-.003,alt?.097:.087,.031,alt);
  stripes(k,z+.081,y-.020,alt?.10:.09,2,.004);
  for(let j=0;j<6;j++){
    const u=z-.105+.035*j,v=y-.037+.007*Math.sin(j*4.8);
    p(brass,[[u,v],[u+.011,v+.004],[u+.011,v+.005],[u+.001,v+.001]],alt?.0956:.0846);
  }
  const muzzle=[0,y+.002,alt?.315:.352];
  shaft(black,z+.073,muzzle[2]-.025,.025,muzzle[1]);
  shaft(iron,z+.100,muzzle[2]-.019,.029,muzzle[1]);
  bore(stamp,muzzle,alt?.022:.020,alt);
  return {bores:[muzzle]};
}

function waxColor(){
  return 0x65483c;
}

export function armistice(k,stamp,alt){
  const {p,shaft,wire}=k;
  const color=shades(alt);
  const socket=alt?.176:.193,plate=alt?.34:.375;
  const outline=[[-.085,.034],[-.077,.108],[-.046,.139],[.104,.146],[.237,.142],[.285,.123],
    [.312,.085],[.279,.028],[.169,.022],[-.055,.031]];
  bevel(stamp,outline,alt?.089:.089,[steel,color.body,iron]);
  p(black,foldedBox(.125,.078,.094,.037),.090);
  p(color.clay,foldedBox(.124,.078,.087,.032),.095);
  crest(k,.107,.080,.096,.025,alt);
  stripes(k,.158,.062,.098,4,.0083);
  const fins=alt?[.079,.160,.225]:[.084,.122,.160,.198];
  for(const z of fins){
    p(iron,[[z-.025,.110],[z-.015,.169],[z+.010,.177],[z+.023,.149],[z+.015,.118]],.058);
    p(brass,[[z-.018,.153],[z-.012,.167],[z+.006,.174],[z+.012,.165],[z+.006,.157]],.060);
  }
  const bores=alt?[[-.043,.085,.410],[0,.043,.405],[0,.131,.405],[.043,.085,.410]]:
    [[-.025,.051,.445],[-.025,.113,.457],[.025,.051,.445],[.025,.113,.457]];
  for(let i=0;i<bores.length;i++){
    const [x,y,z]=bores[i],r=alt?(i===1||i===2?.024:.022):.0235;
    const parts=[[socket,r*.75],[socket+.013,r*.96,black],[socket+.036,r*1.05,black],
      [plate-.085,r*1.07,color.body],[plate-.069,r*.99,iron],[plate-.060,r,color.body],
      [plate-.046,r*.94,aged],[plate-.010,r*.95,color.body],[plate+.003,r*1.06,brass],
      [z-.031,r*.92,iron],[z-.017,r*1.05,aged]];
    lathe(stamp,parts,(u,v,h)=>[x+u,y+v,h]);
    bore(stamp,bores[i],r,alt);
  }
  p(ox,[[.168,.010],[.207,.000],[.278,.012],[.310,.050],[.299,.081],[.260,.068],[.238,.033],[.191,.032]],.091);
  for(const sign of [-1,1]){
    const a=sign*.040;
    cable(stamp,[[a,.054,.159],[a*1.33,.048,.207],[a*1.62,.059,.267],
      [a*1.48,.098,.305],[a,.118,.300]],alt?.0065:.0055,black);
    splitPin(stamp,[a,.054,.162],[a*1.20,.054,.162],.0081);
    splitPin(stamp,[a,.116,.295],[a*1.24,.116,.295],.0066);
  }
  shaft(black,-.104,-.061,.033,.080);
  shaft(brass,-.098,-.088,.034,.080);
  wire(brass,[[.008,.116],[.046,.125],[.097,.123]],.003);
  for(const [z,y] of [[-.024,.090],[.048,.050],[.082,.104],[.230,.046],[.271,.055]]){
    fastener(k,z,y,z>.2?.095:.100,.0069);
  }
  return {bores};
}
