// Recovery-yard hardware. Slate enamel and amber guards mark the Marshal equipment.
import {BufferGeometry,Float32BufferAttribute} from 'three';
import {
  aperture,clothHandle,grip,hex,legend,link,maker,rim,rod,scars,screw,seam,turning,
} from './grip-hardware.js';

const black=0x22272b,steel=0x93938b,metal=0x51595c,oil=0x68584a;
const burnishedGray=0xb0a698;
const safety=0xd1a03f,white=0xd5cdb0,brass=0xa08052,orange=0xbb7b2a;
const colors=alt=>alt
  ? {shell:0x485256,side:0x657176,yarn:0x59544f,lining:0x2c3236,mark:safety,badge:brass}
  : {shell:0x26496b,side:0x3a6591,yarn:0x394d5b,lining:0x292931,mark:0xc5bc9e,badge:steel};

function hazard(k,z,y,w,tint,count,scale=1){
  for(let i=0;i<count;i++){
    const u=z+i*.020*scale;
    k.p(tint,[[u,y],[u+.012*scale,y],[u+.023*scale,y+.023*scale],[u+.011*scale,y+.023*scale]],w);
  }
}
function badge(k,z,y,w,r,fill){
  const points=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5-Math.PI*.1,rad=i%2?r*.41:r;
    return [z+rad*Math.cos(a),y+rad*Math.sin(a)];
  });
  k.p(fill,points,w);
}
function wheel(stamp,x,y,z,r,hole,bright){
  const count=48,ring=[
    [z-.021,hole+.004,0,false],[z-.021,r-.012,metal,true],[z-.010,r,metal,true],
    [z+.007,r,steel,true],[z+.017,r-.010,metal,true],[z+.017,hole,bright,false],
    [z-.019,hole,black,false],[z-.021,hole+.004,bright,false],
  ];
  const point=(row,i)=>{
    const [depth,scale,_,tooth]=row,t=i*Math.PI*2/count;
    const edge=tooth&&i%4<2?.010:0;
    return [x+(scale+edge)*Math.cos(t),y+(scale+edge)*Math.sin(t),depth];
  };
  for(let j=1;j<ring.length;j++){
    const a=ring[j-1],b=ring[j],vertices=[];
    for(let i=0;i<count;i++){
      const a0=point(a,i),a1=point(a,i+1),b0=point(b,i),b1=point(b,i+1);
      vertices.push(...a0,...a1,...b1,...a0,...b1,...b0);
    }
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    stamp(b[2],g.attributes.position,g.attributes.normal);g.dispose();
  }
}

function ratchet(k,stamp,c,alt){
  const {p,shaft}=k,y=.085,z=alt?.425:.398;
  turning(stamp,0,y,[[-.099,.0002],[-.099,.020,metal],[-.092,.028,steel],[-.075,.032,steel],
    [-.054,.038,c.side],[.075,.035,c.shell],[.147,.045,metal],[.166,.044,black],[.194,.036,metal]],24,1.16);
  p(black,[[-.103,.040],[-.090,.060],[-.067,.063],[-.043,.052],[.017,.046],[.091,.039],
    [.125,.017],[.093,.005],[.024,.012],[-.047,.029]],.057);
  rim(stamp,0,y,-.081,.036,.006,c.shell,steel);
  p(metal,[[-.091,.044],[-.080,.067],[-.063,.064],[-.052,.046],[-.065,.036]],.063);
  screw(k,-.074,.052,.066,.006,c.badge);
  p(c.side,[[.036,.059],[.045,.097],[.066,.111],[.145,.105],[.165,.072],
    [.148,.045],[.060,.036]],.071);
  for(const q of [-1,1]){
    const x=q*.029;
    rod(stamp,[[x,.020,-.058],[x,.009,.022],[x,.012,.133],[x,.040,.200],[x,.066,.235]],oil,.008);
  }
  if(alt){
    badge(k,.142,.055,.097,.014,safety);
    shaft(black,.168,z-.026,.036,y);
    wheel(stamp,0,y,.346,.095,.057,safety);
    rim(stamp,0,y,.361,.061,.007,brass,safety);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      hex(stamp,.069*Math.cos(a),y+.069*Math.sin(a),.357,.009,oil);
    }
    p(c.mark,[[.055,.119],[.076,.142],[.123,.143],[.132,.123]],.052);
  }else{
    shaft(black,.157,z-.024,.026,y);
    shaft(steel,.229,.273,.042,y);
    wheel(stamp,0,y,.294,.063,.029,white);
    for(const pz of [.219,.333,.353])rim(stamp,0,y,pz,.037,.006,c.shell,steel);
    p(c.shell,[[.197,.049],[.214,.026],[.293,.024],[.315,.055],[.278,.077],[.213,.066]],.045);
    hazard(k,.211,.036,.049,c.mark,3,.82);
  }
  maker(k,stamp,.081,.056,.096,.044,c.lining,c.badge,alt?'RATCHET':'HITCH CO','01');
  return {bores:[aperture(stamp,0,y,z,.029,metal,c.badge)]};
}

function dog(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.537:.539,y=.072,spread=alt?.043:.030;
  p(black,[[-.114,.049],[-.092,.095],[-.044,.099],[.006,.072],[.072,.075],
    [.136,.097],[.209,.093],[.198,.036],[.151,.010],[.087,.025],[.040,.018],[-.045,.028]],.053);
  p(c.shell,[[-.099,.061],[-.081,.088],[-.035,.087],[-.013,.056],[-.037,.043],[-.081,.042]],.059);
  p(c.side,[[.065,.039],[.073,.081],[.097,.099],[.168,.097],[.190,.079],[.186,.047],[.154,.032]],.068);
  for(const side of [-1,1]){
    const x=side*.032;
    rod(stamp,[[x,.046,-.026],[x,.023,.041],[x,.025,.111],[x,.034,.172],[x,.071,.238]],oil,.008);
  }
  if(alt){
    for(const q of [-1,1]){
      p(metal,[[.177,.072+q*.020],[.253,.072+q*.044],[.309,.072+q*.087],
        [.459,.072+q*.108],[.513,.072+q*.088],[.490,.072+q*.064],[.361,.072+q*.057],
        [.257,.072+q*.027],[.203,.072+q*.004]],.059);
      p(c.shell,[[.302,.072+q*.083],[.444,.072+q*.099],[.469,.072+q*.086],
        [.449,.072+q*.070],[.332,.072+q*.064]],.066);
      hazard(k,.357,.072+q*.083,.069,orange,3,.55);
      for(const u of [.296,.469])screw(k,u,.072+q*.081,.073,.0065,brass);
    }
    for(const x of [-.021,.021]){
      rod(stamp,[[x,.039,.127],[x,-.012,.167],[x,-.042,.208],[x,-.022,.241],
        [x,.034,.271],[x,.057,.295]],black,.012);
      rod(stamp,[[x,.028,.140],[x,-.012,.170],[x,-.037,.209],[x,-.018,.239]],orange,.0054);
    }
    shaft(metal,.277,.306,.027,.052);
    shaft(brass,.136,.153,.018,.035);
  }else{
    p(c.shell,[[-.113,.038],[-.164,.056],[-.239,.051],[-.249,.028],[-.232,.014],
      [-.175,.022],[-.113,.019]],.042);
    p(steel,[[-.257,.024],[-.249,.057],[-.233,.059],[-.225,.021]],.047);
    rod(stamp,[[0,.045,-.196],[0,.058,-.155],[0,.055,-.101],[0,.049,-.061]],steel,.016);
    shaft(metal,-.110,-.068,.021,.050);
    screw(k,-.091,.049,.059,.0065,steel);
    p(metal,[[.196,.023],[.281,-.006],[.373,-.003],[.407,.027],[.382,.056],[.283,.068],[.211,.063]],.074);
    hazard(k,.224,.017,.078,c.mark,5,.67);
    for(const u of [.221,.361])screw(k,u,.043,.079,.009,steel);
  }
  maker(k,stamp,.120,.067,.073,.055,c.lining,c.badge,alt?'YARD DOG':'TOW 02','HITCH');
  const bores=[];
  for(const q of [-1,1]){
    const x=spread*q;
    shaft(black,.166,z-.013,.023,y,x);shaft(c.shell,.225,z-.036,.019,y,x);
    shaft(c.badge,z-.072,z-.051,.022,y,x);
    bores.push(aperture(stamp,x,y,z,.021,metal,c.badge));
  }
  return {bores};
}

function late(k,stamp,c,alt){
  const {p,shaft}=k,y=.075,z=alt?.518:.651;
  p(black,[[-.098,.029],[-.091,.108],[-.061,.130],[.057,.123],
    [.101,.095],[.151,.089],[.149,.039],[.111,.024],[.028,.018]],.060);
  p(c.side,[[-.078,.075],[-.075,.113],[-.053,.119],[.046,.114],[.074,.094],
    [.073,.059],[.043,.041],[-.048,.045]],.070);
  if(alt)hazard(k,.062,.097,.076,c.mark,2,.59);
  else hazard(k,-.052,.070,.074,c.mark,4,.78);
  for(const x of [-.038,.038]){
    rod(stamp,[[x,.055,-.057],[x,.037,-.012],[x,.044,.062],[x,.063,.113],
      [x,.119,.151],[x,.130,.207]],metal,.009);
  }
  if(alt){
    turning(stamp,0,y,[[.158,.043],[.174,.071,black],[.194,.077,c.side],[.242,.084,steel],
      [.267,.091,black],[.297,.092,orange],[.393,.087,c.shell],[.435,.085,metal],
      [.454,.077,steel],[.460,.043,safety],[.451,.039,black],[.409,.030,black]],32);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      shaft(i%2?orange:safety,.286,.379,.011,y+.084*Math.sin(a),.085*Math.cos(a));
    }
    rim(stamp,0,y,.442,.080,.010,oil,brass);
    badge(k,.101,.072,.077,.017,safety);
    shaft(brass,.439,z-.027,.017,y);
  }else{
    turning(stamp,0,y,[[.132,.032],[.161,.047,c.side],[.179,.051,c.shell],[.259,.051,c.shell],
      [.281,.046,steel],[.309,.040,metal],[.322,.036,black],[.386,.038,steel],[.399,.026,black]],30);
    shaft(black,.367,z-.013,.018,y);
    shaft(steel,.398,z-.084,.013,y);
    shaft(c.shell,.349,.456,.017,.120);
    for(const u of [.342,.435,.583])rim(stamp,0,y,u,u>.5?.019:.032,.010,metal,c.badge);
    p(steel,[[.524,.081],[.531,.123],[.556,.126],[.563,.088]],.013);
  }
  shaft(black,.085,.218,.037,y-.040);
  maker(k,stamp,alt?-.007:.141,alt?.079:.036,.081,.053,c.lining,c.badge,alt?'FEE DRUM':'DEBT 03','HITCH CO');
  return {bores:[aperture(stamp,0,y,z,.015,metal,steel)]};
}

function hook(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.590:.626;
  clothHandle(k,c.yarn,c.lining,-.142,.136,.028);
  shaft(black,.120,z-.049,.026);
  shaft(c.shell,.151,z-.193,.022);
  shaft(c.badge,.224,.272,.034);
  for(let n=0;n<(alt?2:1);n++){
    const q=n?-1:1;
    const points=[[z-.127,-.039],[z-.041,.001],[z+.001,.060],[z+.067,.108],
      [z+.166,.119],[z+.221,.087],[z+.241,.023],[z+.198,.027],[z+.152,.058],
      [z+.102,.052],[z+.066,.011],[z+.063,-.032],[z+.028,-.092],[z-.063,-.093]];
    p(black,points.map(([a,b])=>[a,b*q]),.055);
    p(metal,points.map(([a,b])=>[z+(a-z)*.968,b*q*.89]),.062);
    p(steel,[[z+.044,.020*q],[z+.083,.085*q],[z+.163,.111*q],[z+.215,.082*q],
      [z+.233,.029*q],[z+.197,.041*q],[z+.146,.068*q],[z+.081,.058*q]],.066);
  }
  k.disc(black,z-.077,.003,.047,.079);
  k.disc(oil,z-.075,.003,.038,.096);
  k.disc(steel,z-.075,.003,.028,.102);
  k.disc(alt?brass:c.shell,z-.075,.003,.023,.105);
  screw(k,z-.075,.004,.109,.015,alt?brass:steel);
  p(c.shell,[[z-.163,-.027],[z-.105,-.034],[z-.081,-.020],[z-.096,.030],[z-.147,.034]],.060);
  for(const x of [-.025,.025]){
    rod(stamp,[[x,-.027,z-.215],[x,-.036,z-.160],[x,-.021,z-.114],[x,.019,z-.087]],metal,.013);
  }
  for(const u of [z-.139,z-.111])screw(k,u,-.017,.067,.0056,steel);
  scars(k,z+.010,z+.087,.039,.032,.067,burnishedGray,13,42);
  hazard(k,z-.051,-.031,.070,c.mark,3,.78);
  for(let i=0;i<(alt?4:1);i++){
    link(stamp,[0,-.033-i*.028,.161-i*.030],.032,.019,.007,i%2?metal:c.badge,i%2?0:1.56);
  }
}

function yoke(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.374:.342;
  clothHandle(k,c.yarn,c.lining);
  shaft(metal,.135,z+.126,.026);
  const shape=alt?[[z-.172,-.004],[z-.174,.169],[z-.122,.178],[z-.114,.039],[z-.082,.017],
    [z+.154,.017],[z+.183,.041],[z+.185,.168],[z+.235,.172],[z+.241,.001],
    [z+.207,-.061],[z+.149,-.083],[z-.096,-.084],[z-.146,-.060]]:
    [[z-.121,-.041],[z-.134,.019],[z-.115,.118],[z-.063,.146],[z-.039,.113],[z-.077,.066],
      [z-.073,.012],[z-.012,-.022],[z+.123,-.004],[z+.161,.031],[z+.151,.115],[z+.191,.140],
      [z+.219,.117],[z+.220,.019],[z+.171,-.057],[z+.087,-.080],[z-.015,-.077]];
  p(black,shape,.087);
  p(metal,shape.map(([a,b])=>[z+(a-z)*.97,b*.90]),.096);
  const a=z-(alt?.145:.104),b=z+(alt?.210:.182);
  for(const [u,dir] of [[a,-1],[b,1]]){
    p(c.side,[[u-.032,-.035],[u+.027,-.046],[u+.036,-.015],[u+.027,.067],
      [u+.018,.095],[u-.014,.098],[u-.022,.057]],.105);
    p(black,[[u-.018,-.022],[u+.012,-.027],[u+.021,.032],[u+.015,.064],[u-.009,.054]],.112);
    p(steel,[[u-.025,.096],[u+.023,.099],[u+.030,.140],[u+.011,.166],[u-.020,.162],[u-.031,.142]],.114);
    if(alt){
      link(stamp,[0,.125,u+.002],.026,.036,.009,c.badge,0,24);
      k.disc(oil,u,.105,.030,.110);
    }else p(c.mark,[[u-.019,.109],[u+.019,.111],[u+.024,.140],[u-.016,.149]],.116);
    k.disc(black,u,.025,.037,.110);
    k.disc(c.badge,u,.025,.031,.118);
    k.disc(oil,u,.025,.020,.124);
    screw(k,u,.025,.129,.015,steel);
    rod(stamp,[[dir*.042,.028,u],[dir*.047,-.014,u],[dir*.049,-.048,u-dir*.049],
      [dir*.046,-.049,u-dir*.101]],metal,.009);
  }
  maker(k,stamp,z+.039,-.034,.110,.077,c.lining,c.badge,alt?'TOW YOKE':'LIFT 05','HITCH CO');
  for(const u of [z-.093,z+.183]){
    p(c.shell,[[u-.030,-.016],[u+.032,-.012],[u+.039,.019],[u+.023,.044],[u-.022,.043]],.104);
    screw(k,u,.004,.107,.012,c.badge);
  }
  hazard(k,z-.071,-.068,.110,c.mark,5,.97);
  seam(k,[[z-.064,-.060],[z+.130,-.058],[z+.162,-.032]],black,steel,.007);
}

function wrench(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.570:.577;
  clothHandle(k,c.yarn,c.lining);
  shaft(black,.125,z-.053,.026);
  shaft(steel,.150,z-.114,.019);
  p(metal,[[.131,-.024],[.181,-.040],[z-.129,-.055],[z-.093,-.019],
    [z-.104,.021],[.184,.039],[.134,.030]],.057);
  p(c.side,[[.184,-.025],[.212,-.034],[z-.143,-.041],[z-.122,-.017],
    [z-.146,.018],[.206,.027],[.177,.016]],.061);
  scars(k,.235,z-.151,-.024,.036,.064,steel,12,55);
  for(const u of [.199,z-.141])screw(k,u,.000,.066,.013,oil);
  if(alt){
    const jaw=[[z-.168,-.067],[z-.096,-.091],[z+.010,-.139],[z+.099,-.120],[z+.155,-.088],
      [z+.104,-.057],[z+.048,-.043],[z+.013,-.009],[z+.021,.021],[z+.072,.041],
      [z+.138,.049],[z+.100,.095],[z+.035,.117],[z-.077,.087],[z-.165,.062]];
    p(black,jaw,.079);
    p(steel,jaw.map(([a,b])=>[z+(a-z)*.95,b*.91]),.084);
    p(oil,[[z-.127,-.056],[z-.059,-.064],[z+.001,-.108],[z+.073,-.107],
      [z+.035,-.086],[z-.006,-.050],[z-.052,-.027]],.087);
    p(c.side,[[z-.126,.035],[z-.059,.054],[z+.032,.093],[z+.086,.073],
      [z+.034,.060],[z+.002,.036],[z-.025,.002],[z-.105,.018]],.088);
    for(const [u,v] of [[z-.091,.034],[z-.067,-.036]])screw(k,u,v,.089,.013,brass);
    for(let j=0;j<4;j++)link(stamp,[0,-.053-j*.023,-.112+j*.020],.031,.021,.008,metal,j%2?0:Math.PI*.5);
    wheel(stamp,0,0,-.168,.046,.021,orange);
  }else{
    wheel(stamp,0,0,z,.095,.052,steel);
    rim(stamp,0,0,z+.015,.079,.010,metal,brass);
    rim(stamp,0,0,z-.011,.066,.008,black,steel);
  }
  hazard(k,.271,-.022,.062,c.mark,5,1.16);
  legend(stamp,alt?'H 06':'AXLE 06',.279,.008,.064,.011,white);
}

export function hitchGear(d,i,gun,k,stamp){
  const c=colors(d.alt);
  if(gun){
    grip(k,c.yarn,c.lining,i===1?c.badge:metal,c.badge,['ribbed','bronze','tread'][i]);
    return [ratchet,dog,late][i](k,stamp,c,d.alt);
  }
  [hook,yoke,wrench][i](k,stamp,c,d.alt);
}
