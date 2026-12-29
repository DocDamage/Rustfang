// Muck's street-sweeper salvage and the Baron's brass-strapped drain tools.
import {
  aperture,clothHandle,hex,link,maker,rim,rod,scars,screw,seam,turning,
} from './grip-hardware.js';
import {breechCap,coupling,curvedTether,handleUnit,vertical} from './shop-parts.js';

const ink=0x282829,steel=0x909183,metal=0x525b54,bright=0xb9b897,brass=0xa37d44;
const algae=0x6a7141,rope=0x8b7856,copper=0x8c604e,sludge=0x725434,brush=0x5e4a35;
const colors=alt=>alt
  ? {case:0x514738,cold:0x5d6542,sign:0xad8941,grip:0x69505f,trim:brass,line:0x4e3d44}
  : {case:0x484354,cold:0x4e5852,sign:0xa3a047,grip:0x575344,trim:steel,line:0x303831};

function caution(k,z,y,w,color,size,count){
  for(let j=0;j<count;j++){
    const a=z+j*size*.48;
    k.p(color,[[a,y],[a+size*.27,y],[a+size*.66,y+size*.41],[a+size*.39,y+size*.41]],w);
  }
}
function crown(k,z,y,w,size){
  const s=size;
  k.p(brass,[[z-.52*s,y-.25*s],[z-.64*s,y+.43*s],[z-.22*s,y+.16*s],[z,y+.62*s],
    [z+.23*s,y+.16*s],[z+.60*s,y+.45*s],[z+.51*s,y-.25*s]],w);
  k.p(0x6d5135,[[z-.51*s,y-.29*s],[z+.49*s,y-.29*s],[z+.48*s,y-.37*s],[z-.50*s,y-.37*s]],w+.001);
  for(const f of [-.36,0,.36])k.disc(bright,z+f*s,y-.10*s,.056*s,w+.002);
}
function tank(k,stamp,c,z,y,alt){
  const skin=alt?sludge:c.cold;
  turning(stamp,0,y,[[z-.069,.0002],[z-.069,.028,metal],[z-.063,.037,ink],[z-.037,.039,skin],
    [z+.026,.038,skin],[z+.054,.033,metal],[z+.062,.028,c.trim],[z+.064,.0002,metal]],24);
  for(const a of [z-.044,z+.043])rim(stamp,0,y,a,.044,.007,c.trim,steel);
  maker(k,stamp,z,y,.095,.045,sludge,c.trim,alt?'MIRE 01':'DRAIN 01','OUTFALL');
  hex(stamp,0,y+.020,z+.071,.010,c.trim);
}

function snake(k,stamp,c,alt){
  const {p,shaft}=k,y=alt?.166:.115,z=alt?.366:.433;
  if(alt){
    p(ink,[[-.079,.035],[-.071,.063],[-.009,.078],[.056,.059],[.123,.079],
      [.151,.118],[.161,.091],[.138,.049],[.080,.026],[.013,.019]],.050);
    const pipe=[[0,.059,.047],[0,.067,.112],[0,.095,.157],[0,.146,.198],
      [0,.167,.232],[0,.169,.282],[0,y,z-.016]];
    rod(stamp,pipe,metal,.031,16);
    for(const q of [.113,.227,.285,.325])coupling(stamp,0,q<.15?.069:y,q,.033,sludge,c.trim);
    tank(k,stamp,c,.170,-.023,true);
    curvedTether(stamp,[[.023,.024,-.054],[.037,-.019,-.067],[.048,-.050,-.011],[.048,-.048,.095],
      [.027,-.023,.108]],c.grip,c.trim,.012);
    seam(k,[[.068,.059],[.101,.084],[.119,.104]],ink,c.sign,.006);
    screw(k,.092,.070,.061,.009,c.trim);
  }else{
    turning(stamp,0,.077,[[-.104,.0002],[-.104,.024,c.trim],[-.081,.033,metal],[-.049,.034,c.case],
      [.086,.032,c.case],[.122,.039,ink],[.140,.032,steel],[.173,.029,c.cold]],24,1.10);
    p(ink,[[-.085,.036],[-.052,.061],[.041,.049],[.087,.023],[.057,.004],[-.037,.018]],.052);
    rod(stamp,[[0,.072,.121],[0,.075,.174],[0,.099,.213],[0,.116,.264],[0,y,z-.015]],metal,.024,16);
    for(const a of [.164,.267,.385])coupling(stamp,0,a<.20?.078:y,a,.025,c.cold,c.trim);
    tank(k,stamp,c,.228,-.014,false);
    for(const x of [-.026,.026]){
      rod(stamp,[[x,.065,.145],[x,.055,.171],[x,.041,.198],[x,.009,.215]],metal,.011);
    }
    p(ink,[[.147,.047],[.179,.032],[.197,.011],[.187,-.019],[.171,-.012],[.173,.013],[.145,.023]],.060);
    screw(k,.168,.034,.066,.007,c.trim);
    coupling(stamp,0,-.013,.162,.027,metal,steel);
    p(c.case,[[.052,.045],[.077,.086],[.115,.091],[.141,.073],[.134,.053],[.090,.047]],.071);
    caution(k,.072,.057,.075,c.sign,.026,3);
    curvedTether(stamp,[[.028,.089,-.022],[.038,.087,.080],[.041,.056,.138],[.029,.041,.172]],ink,c.trim,.007);
  }
  shaft(steel,z-.043,z-.023,.022,y);
  return {bores:[aperture(stamp,0,y,z,alt?.026:.019,metal,c.trim)]};
}

function silt(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.490:.555,half=alt?.047:.033;
  p(ink,[[-.117,.062],[-.096,.091],[-.059,.085],[-.019,.057],[.055,.070],
    [.129,.088],[.185,.070],[.175,.020],[.111,.003],[.037,.026],[-.051,.018]],.048);
  p(c.case,[[-.085,.038],[-.084,.075],[-.053,.083],[-.020,.053],[.000,.035],[-.046,.027]],.054);
  p(c.cold,[[.052,.034],[.081,.070],[.140,.078],[.164,.058],[.149,.035],[.108,.020]],.059);
  if(alt){
    p(c.case,[[.091,.087],[.119,.121],[.226,.143],[.342,.125],[.358,.065],
      [.266,.035],[.172,.056]],.068);
    crown(k,.229,.094,.072,.049);
    for(const y of [.065,.065+half*2]){
      breechCap(stamp,0,y,.120,alt?.033:.025,c.case,c.trim);
      rod(stamp,[[0,y-.011,.113],[0,y-.016,.190],[0,y+.003,.261],
        [0,y+.017,.337],[0,y+.007,.392],[0,y,z-.019]],metal,.031,16);
      for(const a of [.234,.372,z-.035])coupling(stamp,0,y+(a===.372?.010:0),a,.031,copper,c.trim);
    }
    curvedTether(stamp,[[.033,.079,.082],[.044,.060,.029],[.051,.016,.041],
      [.045,.016,.139],[.031,.056,.176]],c.grip,c.trim,.012);
  }else{
    shaft(ink,-.159,.123,.024,.080);
    for(const x of [-.021,.021]){
      rod(stamp,[[x,.051,.141],[x,.076,.176],[x,.126,.193],[x,.135,.246]],metal,.015);
      rod(stamp,[[x,.023,.291],[x,.044,.303],[x,.092,.329],[x,.122,.350]],c.cold,.011);
    }
    coupling(stamp,0,.065+half*2,.245,.026,c.case,c.trim);
    shaft(c.trim,-.184,-.141,.028,.080);
    p(c.case,[[.118,.021],[.147,-.005],[.303,-.023],[.391,-.002],[.416,.028],
      [.367,.044],[.208,.019],[.159,.047]],.066);
    p(c.sign,[[.154,.024],[.188,.013],[.306,.010],[.366,.029],[.349,.043],[.229,.028]],.071);
    for(const y of [.065,.065+half*2]){
      breechCap(stamp,0,y,.120,alt?.033:.025,c.case,c.trim);
      shaft(ink,.097,z-.026,.023,y);
      shaft(metal,.165,z-.062,.019,y);
      for(const a of [.248,.399,.483])coupling(stamp,0,y,a,.024,c.cold,c.trim);
    }
    for(const a of [.173,.255,.333])screw(k,a,.020,.075,.006,steel);
  }
  maker(k,stamp,.102,.049,.075,.051,c.case,c.trim,alt?'SILT 02':'SILT WORK','OUTFALL');
  return {bores:[.065,.065+half*2].map(y=>aperture(stamp,0,y,z,alt?.025:.018,metal,c.trim))};
}

function overflow(k,stamp,c,alt){
  const {p,shaft}=k,y=.079,z=alt?.574:.607;
  p(ink,[[-.103,.039],[-.086,.088],[-.054,.111],[.046,.107],[.116,.070],
    [.129,.036],[.103,.016],[.062,.017],[.025,.033]],.062);
  p(c.case,[[-.077,.049],[-.067,.095],[-.043,.102],[.039,.096],[.088,.077],
    [.092,.056],[.040,.036],[-.048,.039]],.068);
  if(alt){
    vertical(stamp,0,.104,.275,[[0,.035],[.012,.055,metal],[.044,.058,c.case],
      [.082,.081,c.cold],[.128,.102,c.case],[.133,.109,c.trim],[.146,.104,brass],
      [.147,.087,c.trim],[.123,.078,ink],[.028,.039,ink]],32,1.20);
    for(const a of [-.065,-.029,.029,.065]){
      p(ink,[[.275+a-.007,.155],[.275+a+.005,.151],[.275+a+.010,.219],[.275+a-.005,.222]],.169);
    }
    crown(k,.275,.179,.187,.056);
    curvedTether(stamp,[[.033,.108,.071],[.046,.122,.123],[.065,.085,.147],[.065,.044,.172],
      [.045,.033,.217],[.032,.057,.252]],sludge,c.trim,.022);
  }else{
    turning(stamp,0,y,[[.105,.034],[.126,.041,c.case],[.178,.043,c.cold],[.245,.057,metal],
      [.390,.058,c.cold],[.446,.047,metal],[.475,.034,c.trim]],28);
    for(const a of [.162,.278,.328,.407])coupling(stamp,0,y,a,.052,metal,c.sign);
    p(c.case,[[.209,.115],[.234,.152],[.317,.151],[.348,.123],[.321,.108]],.071);
    caution(k,.241,.119,.076,c.sign,.033,4);
    curvedTether(stamp,[[.034,.046,.045],[.040,.023,.144],[.042,.016,.265],[.031,.038,.333]],ink,c.trim,.011);
  }
  shaft(ink,.166,z-.018,.038,y);
  breechCap(stamp,0,y,.168,.042,c.case,c.trim);
  for(const x of [-.032,.032]){
    rod(stamp,[[x,.038,.058],[x,.036,.109],[x,.055,.149],[x,.081,.176]],metal,.012);
    hex(stamp,x,y,.156,.008,c.trim);
  }
  for(const q of [-1,1]){
    const x=q*.027;
    shaft(metal,.289,z-.034,.022,y,x);
    shaft(c.trim,z-.060,z-.040,.023,y,x);
  }
  maker(k,stamp,-.014,.065,.074,.065,c.case,c.trim,alt?'BARON 03':'PUMP 03','OVERFLOW');
  return {bores:[-.026,.026].map(x=>aperture(stamp,x,y,z,.019,metal,c.trim))};
}

function bristle(k,stamp,c,alt){
  const {p,shaft}=k;
  clothHandle(k,c.grip,c.line,-.147,.150,.028);
  shaft(metal,.131,.474,.028);
  for(const z of [.166,.211,.415])coupling(stamp,0,0,z,.035,steel,c.trim);
  if(!alt){
    p(c.case,[[.266,-.074],[.301,-.089],[.472,-.085],[.516,-.054],[.492,-.009],[.292,-.018]],.106);
    p(c.sign,[[.284,-.063],[.327,-.075],[.468,-.070],[.485,-.042],[.462,-.025],[.320,-.032]],.111);
    for(let i=0;i<65;i++){
      const a=.293+(i%13)*.015,x=(Math.floor(i/13)-2)*.016,h=(Math.sin(i*23.1)+1)*.028;
      rod(stamp,[[x,-.057,a],[x+.004*Math.sin(i*28),-.097-h*.37,a+.004],
        [x+.012*Math.cos(i*19),-.118-h,a+.014*Math.sin(i*13)]],i%4?rope:brush,.0025,5);
    }
    for(const a of [.309,.470])screw(k,a,-.043,.113,.009,steel);
  }else{
    for(const [row,at] of [.294,.378,.462].entries()){
      shaft(brush,at-.045,at+.039,.041);
      coupling(stamp,0,0,at-.047,.038,sludge,brass);
      for(let i=0;i<36;i++){
        const angle=i*Math.PI/18+row*.49,r=.078+.023*Math.sin(i*37+row)**2;
        const x=Math.sin(angle),y=Math.cos(angle);
        rod(stamp,[[x*.025,y*.025,at-.017],[x*r*.64,y*r*.64,at+.013],
          [x*r,y*r,at+.029+.017*Math.sin(i*5)]],i%4?rope:brush,.0031,5);
      }
    }
  }
  link(stamp,[0,0,-.155],.026,.021,.006,c.trim,.84);
}

function rake(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.522:.461;
  clothHandle(k,c.grip,c.line);
  shaft(ink,.133,z-.040,.027);
  shaft(c.cold,.166,z-.141,.023);
  coupling(stamp,0,0,z-.107,.032,metal,c.trim);
  const beam=alt?[[z-.196,-.013],[z-.154,.058],[z-.061,.100],[z+.039,.109],[z+.129,.071],
    [z+.180,-.001],[z+.157,-.047],[z+.116,.017],[z+.061,.053],[z-.049,.048],[z-.144,.004]]:
    [[z-.138,-.035],[z-.142,.086],[z-.099,.118],[z+.083,.118],[z+.123,.082],[z+.131,-.037],
      [z+.086,-.049],[z+.073,.066],[z-.095,.062],[z-.103,-.043]];
  p(ink,beam,.076);
  p(metal,beam.map(([u,v])=>[z+(u-z)*.95,v*.93]),.081);
  for(let i=0;i<(alt?8:6);i++){
    const u=z+(i-(alt?3.5:2.5))*(alt?.038:.034),y=alt?.073-.0045*(i-3.5)**2:.070;
    p(alt?c.trim:steel,[[u-.015,y],[u+.014,y+.007],[u+.019,y-.042],
      [u+.004,y-.091],[u-.013,y-.074],[u-.011,y-.027]],alt?.073:.065);
    screw(k,u,y+.012,.085,.005,steel);
  }
  seam(k,[[z-.189,.014],[z-.123,.071],[z+.023,.090],[z+.119,.066],[z+.157,.013]],ink,c.trim,.008);
  p(c.case,[[z-.163,-.012],[z-.099,-.025],[z-.034,.013],[z-.041,.047],[z-.099,.047]],.084);
  screw(k,z-.093,.021,.088,.012,brass);
}

function scraper(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.576:.615;
  clothHandle(k,c.grip,c.line);
  shaft(ink,.133,z-.068,.030);
  coupling(stamp,0,0,z-.111,.042,steel,c.trim);
  for(const x of [-.025,.025]){
    rod(stamp,[[x,-.018,z-.218],[x,-.025,z-.145],[x,-.036,z-.071],[x,-.075,z+.052]],metal,.011);
  }
  const shape=alt?[[z-.116,-.046],[z-.041,-.115],[z+.133,-.155],[z+.164,-.123],
    [z+.163,.147],[z+.132,.166],[z-.036,.104],[z-.111,.040]]:
    [[z-.126,-.039],[z-.055,-.083],[z+.101,-.117],[z+.129,-.093],[z+.067,.103],
      [z+.037,.119],[z-.089,.050]];
  p(ink,shape,.039);
  p(steel,shape.map(([u,v])=>[z+(u-z)*.98,v*.93]),.043);
  p(c.case,shape.map(([u,v])=>[z+(u-z)*.79,v*.74]),.049);
  for(const y of [-.069,.069])screw(k,z+.035,y,.052,.009,c.trim);
  scars(k,z-.028,z+.076,-.077,.112,.051,bright,18,79);
  if(alt)crown(k,z+.042,.018,.053,.095);
  else caution(k,z-.032,-.029,.053,c.sign,.033,5);
}
export function mulliganGear(d,i,gun,k,stamp){
  const c=colors(d.alt);
  if(gun){
    handleUnit(k,stamp,['drain','silt','overflow'][i],c.grip,c.line,c.trim);
    return [snake,silt,overflow][i](k,stamp,c,d.alt);
  }
  [bristle,rake,scraper][i](k,stamp,c,d.alt);
}
