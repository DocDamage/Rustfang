// Gino's kitchen castings and the Inferno service kit.
import {aperture,clothHandle,hex,link,maker,rim,rod,scars,screw,seam,turning} from './grip-hardware.js';
import {breechCap,coupling,curvedTether,handleUnit,tray,vertical} from './shop-parts.js';

const iron=0x292725,steel=0x9f9e8c,chrome=0xc0b7a7,metal=0x62635b;
const bronze=0xa57842,brass=0xc09d56,hearth=0x955642,wood=0x654a3e,black=0x1d2020;
const palette=alt=>alt
  ? {enamel:0x842e30,body:0x493332,band:bronze,handle:0x674248,mark:0xc68b4b,inlay:0x59292d}
  : {enamel:0xab4963,body:0x505653,band:steel,handle:0x6a4548,mark:0xd4b99a,inlay:0x753648};
function rib(k,z,y,w,mark,count,height){
  for(let i=0;i<count;i++){
    const a=z+i*.015;
    k.p(iron,[[a,y],[a+.006,y-.002],[a+.018,y+height],[a+.014,y+height+.002]],w);
    k.p(mark,[[a+.007,y],[a+.009,y],[a+.021,y+height],[a+.018,y+height]],w+.0015);
  }
}

function order(k,stamp,c,alt){
  const {p,shaft}=k,y=alt?.094:.072,z=alt?.436:.377;
  turning(stamp,0,.079,[[-.099,.001],[-.096,.026,chrome],[-.070,.032,metal],[-.037,.036,c.enamel],
    [.034,.035,c.enamel],[.078,.033,c.band],[.097,.040,iron]],28);
  p(iron,[[-.097,.044],[-.090,.068],[-.060,.063],[-.023,.040],
    [.072,.054],[.103,.039],[.079,.012],[.020,.021],[-.050,.024]],.054);
  p(metal,[[.022,.043],[.105,.047],[.135,.099],[.181,.117],[.195,.099],
    [.153,.070],[.128,.030],[.037,.024]],.053);
  for(const x of [-.030,.030]){
    rod(stamp,[[x,.048,-.056],[x,.035,.008],[x,.041,.064],[x,.064,.109],[x,.087,.150]],c.band,.007);
  }
  for(const q of [.061,.129])screw(k,q,.048,.062,.008,c.band);
  coupling(stamp,0,.082,.102,.029,metal,c.band);
  if(alt){
    vertical(stamp,0,.036,.252,[[0,.073],[.006,.088,black],[.021,.090,bronze],[.034,.082,brass],
      [.068,.075,c.enamel],[.108,.061,hearth],[.134,.038,c.enamel],[.140,.017,brass]],36,1.30);
    vertical(stamp,0,.175,.253,[[0,.016],[.015,.016,bronze],[.022,.022,brass],[.031,.022,brass],
      [.034,.0002,steel]],24);
    for(const a of [.207,.231,.256,.280,.305]){
      p(iron,[[a-.011,.079],[a-.008,.071],[a+.006,.076],[a+.008,.115],[a+.003,.123],[a-.004,.118]],.160);
      p(hearth,[[a-.005,.078],[a+.002,.083],[a+.003,.105],[a-.003,.109]],.162);
    }
    shaft(iron,.071,.249,.036,.086);
    curvedTether(stamp,[[.020,.094,.008],[.029,.117,.030],[.028,.151,.076],[.028,.150,.133],[.028,.108,.170]],
      bronze,c.band,.008);
    shaft(iron,.127,.193,.032,.103);
    for(const a of [.149,.206,.291])coupling(stamp,0,.086,a,.026,metal,c.band);
    maker(k,stamp,-.014,.052,.078,.055,c.body,c.band,'ORDER UP','VENT 01');
  }else{
    vertical(stamp,0,.073,.177,[[0,.056],[.005,.066,chrome],[.024,.064,steel],[.037,.048,metal],
      [.071,.040,steel],[.091,.021,chrome],[.094,.012,c.enamel]],36,1.28);
    vertical(stamp,0,.167,.177,[[0,.012],[.009,.014,bronze],[.015,.023,c.enamel],[.023,.024,c.enamel],
      [.026,.0002,steel]],24);
    shaft(iron,.064,.227,.032,y);
    p(c.body,[[.038,.049],[.078,.036],[.158,.021],[.210,.035],[.184,.059],[.096,.068]],.058);
    for(const u of [.082,.130,.175])screw(k,u,.050,.062,.007,steel);
    seam(k,[[.074,.059],[.145,.047],[.206,.058]],black,chrome,.009);
    shaft(steel,.091,.238,.018,.039);
    shaft(c.enamel,.088,.121,.021,.039);
    maker(k,stamp,-.012,.056,.077,.056,c.body,steel,'ORDER UP','01');
  }
  shaft(iron,.230,z-.019,.025,y);
  coupling(stamp,0,y,z-.051,.024,c.body,c.band);
  return {bores:[aperture(stamp,0,y,z,alt?.021:.017,metal,c.band)]};
}

function gravy(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.565:.597,y=.060,spread=alt?.033:.029;
  p(iron,[[-.122,.036],[-.106,.063],[-.078,.074],[-.055,.058],[-.020,.046],
    [.035,.046],[.084,.071],[.151,.065],[.157,.047],[.112,.016],[.061,.004],
    [.002,.022],[-.058,.021]],.053);
  p(c.body,[[-.085,.045],[-.058,.058],[-.017,.042],[.056,.039],[.073,.050],
    [.116,.054],[.125,.034],[.060,.020],[.003,.032],[-.059,.029]],.061);
  for(const x of [-.030,.030]){
    rod(stamp,[[x,.043,.092],[x,.066,.112],[x,.076,.162],[x,.101,.185],[x,.117,.199]],c.band,.013);
    rod(stamp,[[x,.039,.293],[x,.057,.321],[x,.073,.347],[x,.102,.364]],metal,.014);
  }
  shaft(metal,.173,.353,.033,.086);
  for(const at of [.205,.323])coupling(stamp,0,.085,at,.035,bronze,c.band);
  for(const at of [.101,.300])screw(k,at,.037,.072,.009,c.band);
  maker(k,stamp,-.028,.043,.063,.055,c.inlay,c.band,alt?'GRAVY 02':'GRAVY','HOT PAN');
  if(alt){
    vertical(stamp,0,.092,.252,[[0,.025],[.016,.050,bronze],[.047,.060,c.enamel],[.077,.069,brass],
      [.089,.075,c.band],[.094,.068,c.band],[.086,.058,hearth],[.074,.041,iron],
      [.031,.009,iron]],32,2.07);
    p(brass,[[.263,.162],[.340,.169],[.381,.188],[.427,.199],[.462,.193],[.486,.183],
      [.471,.167],[.452,.153],[.416,.144],[.374,.139],[.310,.147],[.269,.145]],.068);
    p(0x836145,[[.343,.166],[.380,.179],[.425,.190],[.461,.187],[.451,.179],[.413,.173],[.365,.158]],.073);
    seam(k,[[.321,.148],[.366,.153],[.415,.170],[.460,.179]],bronze,brass,.006);
    for(const x of [-.010,.010]){
      rod(stamp,[[x,.165,.132],[x,.192,.079],[x,.180,.044],[x,.140,.030],
        [x,.112,.059],[x,.117,.102],[x,.125,.132]],brass,.010);
    }
    p(c.enamel,[[.103,.046],[.137,.076],[.318,.062],[.386,.045],[.351,.026],[.181,.013]],.069);
    k.disc(iron,.132,.127,.018,.045);k.disc(brass,.134,.127,.012,.051);
    screw(k,.144,.171,.056,.008,c.band);
  }else{
    vertical(stamp,0,.097,.269,[[0,.031],[.014,.049,chrome],[.027,.057,steel],[.052,.065,chrome],
      [.067,.072,steel],[.072,.076,chrome],[.069,.067,chrome],[.064,.060,metal],
      [.034,.016,iron]],32,2.21);
    p(c.enamel,[[-.102,.053],[-.085,.083],[-.056,.094],[-.024,.073],[.024,.060],[.041,.042]],.059);
    p(c.body,[[.151,.036],[.190,.013],[.308,.006],[.395,.027],[.383,.056],[.243,.073],[.162,.066]],.063);
    for(const a of [.162,.197,.230,.338])screw(k,a,.043,.067,.007,c.band);

    curvedTether(stamp,[[.018,.143,.145],[.020,.149,.087],[.030,.117,.057],[.032,.069,.077]],
      c.enamel,c.band,.011);
  }
  const bores=[];
  for(const sign of [-1,1]){
    const x=spread*sign;
    shaft(iron,.088,z-.020,.025,y,x);
    breechCap(stamp,x,y,.092,.027,c.body,c.band);
    rod(stamp,[[x,.034,.077],[x,.027,.103],[x,.038,.134],[x,.057,.163]],c.band,.009);
    shaft(metal,.237,z-.051,.019,y,x);
    coupling(stamp,x,y,z-.039,.024,c.body,c.band);
    bores.push(aperture(stamp,x,y,z,.022,metal,c.band));
  }
  return {bores};
}

function fryer(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.571:.605;
  p(iron,[[-.109,.044],[-.091,.107],[-.069,.131],[-.036,.140],[.019,.111],
    [.107,.106],[.156,.075],[.125,.034],[.064,.018],[-.036,.026]],.064);
  p(c.enamel,[[-.091,.053],[-.072,.102],[-.035,.116],[.002,.090],[.073,.086],
    [.092,.062],[.064,.042],[-.008,.032]],.071);
  rib(k,-.064,.073,.076,c.band,4,.023);
  for(const q of [-1,1]){
    const x=q*.032;
    rod(stamp,[[x,.029,-.055],[x,.011,.047],[x,.024,.112],[x,.045,.169],[x,.068,.224]],c.band,.011);
  }
  maker(k,stamp,.028,.055,.082,.057,c.inlay,c.band,alt?'FRYER 03':'SERVICE','FRYER 03');
  shaft(iron,.083,.219,.047,.073);
  for(const at of [.104,.136,.181])coupling(stamp,0,.075,at,.044,c.body,c.band);
  for(const x of [-.034,.034]){
    rod(stamp,[[x,.033,.083],[x,.065,.129],[x,.115,.144],[x,.146,.182]],metal,.012);
  }
  const ports=alt?[[0,.162,.563],[-.016,.076,.571],[.020,-.013,.566]]:[[0,.081,.605]];
  const bores=[];
  for(const [x,y,tip] of ports){
    const start=alt?.208:.197,w=alt?.060:.078;
    shaft(iron,.118,tip-.025,alt?.029:.036,y,x);
    breechCap(stamp,x,y,.125,alt?.032:.039,c.body,c.band);
    rod(stamp,[[x,y-.020,.109],[x,y-.025,.147],[x,y-.020,.186],[x,y-.004,.221]],c.band,.0085);
    shaft(metal,start,tip-.083,alt?.024:.031,y,x);
    coupling(stamp,x,y,start+.016,.032,c.body,c.band);
    tray(stamp,x,y-(alt?.033:.051),start+.030,tip-.032,w,alt?.057:.083,alt?bronze:metal,c.band);
    p(c.enamel,[[start-.040,y+.031],[start+.039,y+.034],[start+.056,y+.011],
      [start+.039,y-.022],[start-.032,y-.020]],alt?.089:.092);
    for(const pz of [start+.049,tip-.062])rim(stamp,x,y,pz,.039,.008,c.band,c.enamel);
    bores.push(aperture(stamp,x,y,tip,.024,metal,c.band));
  }
  if(alt){
    for(const q of [-1,1]){
      const x=q*.060;
      rod(stamp,[[x*.68,.154,.208],[x*.88,.178,.237],[x,.185,.272],[x,.185,.309]],bronze,.0083);
      rod(stamp,[[x,.169,.309],[-.016+x,.098,.335],[.020+x,.012,.330]],bronze,.007);
      hex(stamp,x,.176,.310,.0056,c.band);
    }
  }else{
    curvedTether(stamp,[[.040,.122,.041],[.048,.145,.128],[.046,.139,.223],[.032,.100,.244]],
      wood,steel,.008);
  }
  return {bores};
}

function press(k,stamp,c,alt){
  const {p,shaft}=k;
  clothHandle(k,c.handle,c.inlay,-.141,.134,.030);
  shaft(iron,.122,.334,.040);
  coupling(stamp,0,0,.178,.044,metal,c.band);
  const lower=[[.202,-.064],[.249,-.119],[.402,-.117],[.465,-.074],[.447,-.026],
    [.383,-.008],[.281,-.010],[.222,-.036]];
  const upper=alt?[[.211,-.007],[.239,.078],[.316,.150],[.423,.180],[.462,.148],
    [.434,.109],[.352,.082],[.274,.043],[.246,.001]]:
    [[.194,.024],[.238,.084],[.306,.111],[.421,.104],[.461,.064],[.436,.034],[.299,.029],[.223,.010]];
  p(iron,lower,.137);p(c.enamel,lower.map(([z,y])=>[.334+(z-.334)*.95,-.060+(y+.060)*.84]),.144);
  p(iron,upper,.119);p(c.band,upper.map(([z,y])=>[.321+(z-.321)*.95,.044+(y-.044)*.88]),.129);
  for(let i=0;i<6;i++){
    const z=.267+i*.027,y=alt?.060+(z-.260)*.60:.044;
    shaft(metal,z-.005,z+.011,alt?.020:.023,y);
    k.disc(c.body,z,-.038,.013,.146);
    k.disc(c.band,z,-.038,.009,.148);
  }
  for(const q of [-1,1]){
    const x=q*.051;
    rod(stamp,[[x,-.048,.223],[x,-.026,.237],[x,.006,.245],[x,.038,.269]],metal,.014);
  }
  k.disc(iron,.248,.002,.043,.154);k.disc(c.band,.248,.002,.034,.160);
  screw(k,.248,.002,.166,.017,chrome);
  if(alt)curvedTether(stamp,[[.047,.035,.222],[.053,.092,.266],[.050,.112,.322]],iron,c.band,.006);
  maker(k,stamp,.360,-.078,.151,.064,c.inlay,c.band,alt?'MEAT PRESS':'PRESS 04','GINO');
}

function griddle(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.511:.538;
  clothHandle(k,c.handle,c.inlay);
  shaft(iron,.131,z-.111,.035);
  coupling(stamp,0,0,z-.151,.041,steel,c.band);
  if(alt){
    const plate=[[z-.136,-.131],[z-.113,-.161],[z+.085,-.154],[z+.143,-.104],
      [z+.143,.112],[z+.095,.156],[z-.110,.164],[z-.142,.120]];
    p(black,plate,.131);
    p(c.enamel,plate.map(([a,b])=>[z+(a-z)*.966,b*.94]),.139);
    p(c.band,plate.map(([a,b])=>[z+(a-z)*.88,b*.85]),.144);
    p(iron,plate.map(([a,b])=>[z+(a-z)*.74,b*.73]),.149);
    for(const x of [-.069,.069])for(let i=0;i<8;i++){
      const a=z-.093+i*.026;
      rod(stamp,[[x,-.082,a],[x-.003,-.026,a],[x+.003,.038,a+.002],[x,.093,a+.003]],metal,.008);
    }
  }else{
    const plate=[[z-.197,-.095],[z-.141,-.112],[z+.104,-.099],[z+.143,-.036],
      [z+.138,.073],[z+.068,.113],[z-.156,.104],[z-.198,.073]];
    p(c.body,plate,.083);p(steel,plate.map(([a,b])=>[z+(a-z)*.95,b*.89]),.089);
    p(iron,plate.map(([a,b])=>[z+(a-z)*.85,b*.69]),.093);
    for(const x of [-.045,.045]){
      rod(stamp,[[x,-.073,z-.141],[x,-.085,z-.031],[x,-.075,z+.079],[x,-.044,z+.102]],steel,.0064);
      rod(stamp,[[x,.071,z-.138],[x,.085,z-.038],[x,.073,z+.071],[x,.046,z+.102]],chrome,.005);
      for(let i=0;i<7;i++){
        const a=z-.124+i*.032;
        rod(stamp,[[x,-.064,a],[x,-.043,a+.004],[x,.045,a+.010],[x,.068,a+.015]],metal,.005);
      }
    }
    maker(k,stamp,z-.127,.007,.105,.061,c.inlay,chrome,'FLAT TOP','05');
  }
  for(const y of [-.081,.079])screw(k,z-.118,y,alt?.150:.096,.009,c.band);
}

function cleaver(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.657:.619;
  clothHandle(k,c.handle,c.inlay);
  shaft(iron,.121,z-.117,.029);
  coupling(stamp,0,0,z-.190,.035,metal,c.band);
  const shape=alt?[[z-.243,.035],[z-.222,.125],[z-.119,.174],[z+.034,.162],[z+.154,.171],
    [z+.151,.032],[z+.095,-.124],[z+.023,-.164],[z-.124,-.115],[z-.208,-.053]]:
    [[z-.173,.051],[z-.165,.137],[z+.018,.157],[z+.132,.135],[z+.172,.041],
      [z+.145,-.049],[z+.056,-.135],[z-.081,-.104],[z-.157,-.063]];
  if(alt){
    const lower=[[z-.226,-.048],[z-.095,-.105],[z+.022,-.148],[z+.091,-.119],[z+.141,.019],
      [z+.074,.027],[z-.023,.029],[z-.159,.020],[z-.220,.035]];
    const spine=[[z-.242,.041],[z-.222,.125],[z-.119,.174],[z+.034,.162],[z+.154,.171],
      [z+.147,.099],[z+.080,.090],[z-.083,.090],[z-.219,.071]];
    p(iron,lower,.061);p(steel,lower.map(([u,v])=>[z+(u-z)*.97,v*.94]),.065);
    p(c.body,spine,.061);p(metal,spine.map(([u,v])=>[z+(u-z)*.98,v*.96]),.065);
    for(let i=0;i<6;i++){
      const a=z-.146+i*.043,v=.035+.008*Math.sin(i);
      p(metal,[[a-.016,v-.016],[a+.011,v-.018],[a+.034,.108],[a+.014,.109]],.061);
      p(i%2?hearth:bronze,[[a-.010,v],[a+.007,v],[a+.025,.089],[a+.013,.092]],.064);
    }
    seam(k,[[z+.110,.001],[z+.126,.032],[z+.118,.067],[z+.106,.100]],iron,c.band,.016);
  }else{
    p(iron,shape,.043);
    p(metal,shape.map(([u,v])=>[z+(u-z)*.973,v*.936]),.051);
  }
  p(steel,[[z-.153,-.056],[z-.065,-.100],[z+.039,-.127],[z+.129,-.066],[z+.149,.041],
    [z+.128,.015],[z+.107,-.042],[z+.033,-.108],[z-.060,-.091]],alt?.067:.055);
  if(alt){
    p(c.band,[[z-.229,.080],[z-.206,.121],[z-.110,.156],[z+.038,.144],[z+.142,.157],
      [z+.136,.121],[z+.033,.107],[z-.112,.118],[z-.212,.080]],.071);
    rib(k,z-.130,-.063,.070,c.enamel,7,.023);
    seam(k,[[z-.146,.100],[z-.193,.133],[z-.244,.130],[z-.269,.095],[z-.250,.068]],iron,c.band,.017);
    link(stamp,[0,-.004,-.157],.031,.024,.007,bronze,.76);
  }else{
    p(c.enamel,[[z-.167,.064],[z-.127,.067],[z-.114,.034],[z-.133,-.032],[z-.165,-.023]],.056);
    maker(k,stamp,z-.021,.057,.057,.084,c.body,chrome,'GINO 06','CLEAVER');
  }
  scars(k,z-.104,z+.102,-.065,alt?.035:.140,alt?.068:.052,chrome,22,52);
  for(const x of [z-.165,z-.099,z+.104])screw(k,x,.101,alt?.075:.056,.008,c.band);
}

export function gristleGear(d,i,gun,k,stamp){
  const c=palette(d.alt);
  if(gun){
    handleUnit(k,stamp,['order','gravy','fryer'][i],i===1?wood:c.handle,c.inlay,c.band);
    return [order,gravy,fryer][i](k,stamp,c,d.alt);
  }
  [press,griddle,cleaver][i](k,stamp,c,d.alt);
}
