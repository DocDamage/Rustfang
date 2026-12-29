// Vivi's road-shop and salvage-dock tools. Fins, shells and teeth cover visible metal attachments.
import {
  aperture,clothHandle,grip,hex,legend,link,maker,rim,rod,scars,screw,seam,shield,turning,
} from './grip-hardware.js';

const steel=0x8d9291,ink=0x1b272b,metal=0x49575b,bone=0xcbbd94,mark=0xb2a381;
const graphite=0x282729,bright=0xd3cfba,coral=0x8d676e,tint=0x5c434b;
const parts=alt=>alt
  ? {coat:0x286358,lining:0x263f3b,accent:0x9fad89,hide:0x405951,tip:bone,ring:0x876f51}
  : {coat:0x3e464f,lining:0x242b35,accent:0xc9a921,hide:0x45413a,tip:steel,ring:0x767d87};

function gild(k,x,y,w,d,count){
  const {p}=k;
  for(let j=0;j<count;j++){
    const z=x+j*.021,h=j%2?.024:.029;
    p(ink,[[z,y],[z+.009,y],[z+.021,y+h],[z+.013,y+h]],w);
    p(d.tip,[[z+.009,y],[z+.011,y+.0015],[z+.023,y+h],[z+.021,y+h]],w+.001);
  }
}

function surf(k,z,y,w,d,scale){
  const {p}=k;
  for(let i=0;i<4;i++){
    const a=z+i*scale*.12;
    p(d.accent,[[a,y],[a+scale*.064,y+scale*.038],[a+scale*.17,y+scale*.037],
      [a+scale*.19,y+scale*.008],[a+scale*.13,y-scale*.020],
      [a+scale*.072,y-scale*.019],[a+scale*.042,y-scale*.010]],w);
  }
}
function fin(k,z,h,width,d,size=1,reverse=1){
  const {p}=k,y=h;
  const outline=[[z-.065*size,y],[z-.026*size,y+.044*reverse*size],[z+.037*size,y+.099*reverse*size],
    [z+.115*size,y+.126*reverse*size],[z+.077*size,y+.082*reverse*size],
    [z+.061*size,y+.038*reverse*size],[z+.089*size,y],[z+.002*size,y-.011*reverse*size]];
  p(d.lining,outline,width);
  p(d.tip,outline.map(([x,v])=>[z+(x-z)*.91,y+(v-y)*.87]),width+.002);
  p(d.coat,[[z-.039*size,y-.002],[z+.024*size,y+.059*reverse*size],[z+.077*size,y+.105*reverse*size],
    [z+.044*size,y+.054*reverse*size],[z+.042*size,y+.004*reverse*size]],width+.004);
}

function chum(k,stamp,d,alt){
  const {p,shaft}=k,z=alt?.360:.317,y=.070;
  p(ink,[[-.108,.040],[-.105,.076],[-.059,.117],[-.013,.122],[.037,.094],[.109,.091],
    [.152,.109],[.203,.099],[.227,.074],[.192,.043],[.122,.035],[.056,.021],[-.053,.022]],.048);
  turning(stamp,0,y,[[-.088,.026],[-.063,.031,metal],[.010,.036,d.coat],[.086,.033,d.coat],
    [.151,.034,ink],[.190,.039,metal],[.224,.031,d.lining]],28,1.18);
  for(const x of [-.024,.024]){
    rod(stamp,[[x,.043,-.073],[x,.053,-.033],[x,.028,.012],[x,.042,.126],[x,.057,.174]],d.ring,.008);
  }
  p(d.lining,[[-.067,.085],[-.035,.106],[.028,.102],[.039,.081],[.002,.066],[-.044,.069]],.062);
  p(d.accent,[[.060,.093],[.089,.088],[.110,.073],[.095,.062],[.054,.079]],.065);
  p(d.lining,[[-.053,.078],[-.050,.099],[-.019,.102],[-.014,.078]],.087);
  screw(k,-.037,.089,.091,.008,d.ring);screw(k,.116,.073,.088,.007,d.ring);
  if(alt){
    turning(stamp,0,y,[[.122,.023],[.174,.032,steel],[.202,.048,metal],[.264,.055,tint],
      [.302,.062,coral],[.320,.057,0x85706b],[.321,.047,bone],[.280,.033,ink]],32);
    for(const sign of [-1,1]){
      const base=y+sign*.050;
      p(bone,[[.242,base-sign*.017],[.256,base+sign*.018],[.312,base+sign*.042],
        [.374,base+sign*.026],[.400,base],[.346,base-sign*.008],[.309,base-sign*.010]],.065);
      p(mark,[[.263,base+sign*.010],[.318,base+sign*.030],[.363,base+sign*.021],
        [.385,base+sign*.013],[.301,base+sign*.011]],.068);
      for(let j=0;j<4;j++){
        const u=.299+j*.022;
        p(bone,[[u,base],[u+.018,base+sign*.002],[u+.025,base-sign*(.020-.0015*j)]],.058);
      }
      screw(k,.281,base+sign*.011,.071,.007,d.ring);
    }
    fin(k,.064,.104,.039,d,.84);
    shaft(ink,.070,.214,.039,-.026);
    shaft(tint,.079,.203,.035,-.026);
    for(const a of [.083,.188])rim(stamp,0,-.026,a,.045,.008,d.ring,steel);
    maker(k,stamp,.138,-.028,.073,.044,tint,d.ring,'PIER 07','CHUM 01');
    seam(k,[[.091,.010],[.092,-.040],[.209,-.038],[.219,.046]],ink,steel,.007);
  }else{
    shaft(ink,.163,z-.008,.018,y);
    shaft(metal,.178,.271,.016,y);
    p(d.coat,[[.075,.048],[.099,.023],[.187,.004],[.240,.010],[.210,.039]],.046);
    gild(k,.091,.039,.056,d,4,.035);
    fin(k,-.019,.098,.027,d,.79);
    surf(k,.029,.071,.066,d,.076);
    p(d.accent,[[.191,.047],[.254,.042],[.278,.064],[.204,.067]],.043);
    for(const at of [.205,.254])shaft(steel,at,at+.012,.022,y);
  }
  legend(stamp,alt?'SALVAGE 2':'PIER 07',-.052,.074,.066,.008,bright);
  return {bores:[aperture(stamp,0,y,z,alt?.032:.016,metal,d.ring)]};
}

function spray(k,stamp,d,alt){
  const {p,shaft}=k,z=alt?.644:.620,y=.078,side=alt?.039:.029;
  p(ink,[[-.094,.037],[-.086,.067],[-.035,.072],[-.002,.093],[.057,.094],[.087,.057],
    [.125,.050],[.182,.055],[.196,.083],[.238,.087],[.256,.063],[.241,.029],[.193,.012],[.067,.022]],.052);
  p(alt?d.coat:metal,[[-.068,.105],[-.045,.124],[.001,.128],[.069,.109],[.136,.113],
    [.201,.122],[.272,.118],[.285,.107],[.237,.097],[.141,.100],[.065,.097]],.039);
  for(const side of [-1,1]){
    const x=side*.029;
    rod(stamp,[[x,.045,.051],[x,.091,.015],[x,.104,-.031],[x,.113,-.064]],d.ring,.008);
    rod(stamp,[[x,.033,.155],[x,.048,.185],[x,.100,.217],[x,.097,.287]],alt?d.tip:d.ring,.011);
  }
  turning(stamp,0,y,[[.190,.029],[.210,.036,d.lining],[.251,.041,d.coat],[.282,.046,d.tip],
    [.318,.037,ink]],28);
  screw(k,.058,.058,.056,.010,d.ring);
  screw(k,.218,.063,.063,.009,d.ring);
  if(alt){
    fin(k,.171,.115,.032,d,.80);
    fin(k,.387,.095,.047,d,1.20);
    fin(k,.371,.047,.050,d,1.15,-1);
    p(d.coat,[[.267,.024],[.342,.006],[.480,.024],[.626,.045],[.554,.064],[.423,.062]],.064);
    p(d.lining,[[.286,.098],[.365,.087],[.545,.088],[.623,.105],[.547,.133],[.421,.124]],.066);
    surf(k,.314,.108,.071,d,.119);
    for(const at of [.265,.300,.438]){
      shaft(metal,at,at+.023,.054,y);shaft(d.ring,at+.009,at+.017,.055,y);
    }
  }else{
    p(d.coat,[[-.110,.053],[-.181,.080],[-.246,.085],[-.279,.065],[-.260,.044],
      [-.231,.041],[-.162,.052],[-.103,.037]],.039);
    p(metal,[[-.281,.066],[-.266,.024],[-.238,.008],[-.204,.015],[-.162,.048],[-.180,.050],[-.244,.032]],.033);
    seam(k,[[-.245,.046],[-.163,.070],[-.073,.087]],ink,d.accent,.007);
    shaft(ink,.244,.498,.048,y-.019);
    shaft(0x4c4b45,.306,.458,.055,y-.032);
    for(let i=0;i<7;i++)shaft(i%2?ink:metal,.290+i*.027,.303+i*.027,.055,y-.027);
    gild(k,.120,.029,.056,d,3,.015);
    surf(k,-.042,.091,.075,d,.088);
  }
  legend(stamp,alt?'REEF 02':'SAW 50',.063,.037,.056,.008,bright);
  const bores=[];
  for(const sign of [-1,1]){
    const x=sign*side;
    shaft(ink,.235,z-.025,.023,y,x);shaft(metal,.310,z-.037,.019,y,x);
    shaft(d.ring,z-.072,z-.052,.026,y,x);
    bores.push(aperture(stamp,x,y,z,.022,metal,d.tip));
  }
  return {bores};
}

function breaker(k,stamp,d,alt){
  const {p,shaft}=k;
  turning(stamp,0,.074,[[-.094,.027],[-.071,.039,ink],[-.041,.046,d.coat],[.009,.047,d.coat],
    [.062,.046,metal],[.117,.044,d.coat],[.215,.046,d.lining],[.246,.052,ink]],30,1.0);
  p(metal,[[-.086,.039],[-.079,.060],[-.046,.051],[-.006,.019],[.075,.017],[.093,.037],
    [.148,.023],[.168,.013],[.125,.001],[.034,.003],[-.028,.022]],.051);
  p(d.lining,[[-.028,.086],[-.005,.116],[.092,.114],[.111,.088],[.093,.075],[.014,.075]],.085);
  gild(k,.002,.083,.089,d,4,.020);
  for(const y of [.046,.109]){
    rod(stamp,[[.037,y,-.069],[.048,y,.015],[.049,y-.011,.102],[.045,y,.177],[.026,y,.206]],d.ring,.0068);
  }
  screw(k,-.055,.043,.057,.009,d.ring);
  shaft(ink,.079,.203,.041,-.012);
  shaft(d.coat,.105,.188,.042,-.012);
  for(const z of [.103,.184])rim(stamp,0,-.012,z,.047,.008,d.ring,steel);
  scars(k,-.017,.085,.080,.007,.089,steel,10,17);
  if(alt){
    fin(k,.102,.108,.037,d,.75);
    p(coral,[[.181,.040],[.179,.127],[.213,.156],[.347,.152],[.385,.113],[.378,.034],
      [.341,.003],[.216,.005]],.077);
    surf(k,.214,.113,.082,d,.115);
    for(const z of [.197,.260,.348])shaft(tint,z,z+.019,.061,.073);
    maker(k,stamp,.147,-.014,.090,.040,d.lining,d.ring,'REEF 03','FUEL');
    const ports=[[-.050,.056,.463],[0,.130,.491],[.052,.056,.467]];
    return {bores:ports.map(([x,y,z])=>{
      shaft(metal,.252,z-.017,.039,y,x);
      rim(stamp,x,y,z-.034,.044,.012,d.ring,bone);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        hex(stamp,x+.033*Math.cos(a),y+.033*Math.sin(a),z-.021,.007,mark);
      }
      return aperture(stamp,x,y,z,.027,metal,bone);
    })};
  }
  const z=.495,y=.076;
  p(d.coat,[[.137,.034],[.182,.016],[.246,.019],[.263,.055],[.226,.070],[.170,.045]],.064);
  for(const x of [-.029,.029]){
    rod(stamp,[[x,.028,.089],[x,.004,.123],[x,.004,.198],[x,.034,.268],[x,.049,.316]],d.ring,.006);
  }
  turning(stamp,0,y,[[.186,.027],[.215,.039,metal],[.248,.037,steel],[.312,.044,ink],
    [.360,.056,d.coat],[.392,.054,d.accent],[.446,.052,metal],[.489,.050,ink]],32);
  for(const q of [-1,1]){
    shaft(ink,.182,.386,.013,.119,q*.034);
    shaft(steel,.200,.322,.011,.120,q*.034);
    shaft(d.accent,.328,.372,.015,.122,q*.034);
  }
  rim(stamp,0,y,.470,.053,.009,d.ring,steel);
  maker(k,stamp,.151,-.019,.089,.040,d.coat,d.ring,'BAY 03','FUEL');
  return {bores:[aperture(stamp,0,y,z,.031,metal,bright)]};
}

function spur(k,stamp,d,alt){
  const {p,disc,shaft}=k;
  clothHandle(k,d.hide,d.lining,-.138,.127,.027);
  shaft(ink,.108,.273,.033);
  if(alt){
    const spine=[[.166,-.048],[.205,-.108],[.276,-.126],[.328,-.103],[.374,-.053],[.383,.013],
      [.359,.089],[.311,.132],[.234,.129],[.175,.073],[.143,.026]];
    seam(k,spine,ink,mark,.017);
    seam(k,[[.163,-.060],[.201,-.084],[.207,.082],[.168,.061]],ink,d.ring,.016);
    for(let i=0;i<9;i++){
      const t=(i-4)*.36,z=.275+Math.cos(t)*.126,y=.122*Math.sin(t);
      p(bone,[[z-.036,y-.020],[z+.019,y+.001],[z+.042,y+.039],[z-.029,y+.033]],.113);
    }
    for(let i=0;i<4;i++){
      const y=-.084+i*.049;
      link(stamp,[0,y,.265],.062,.021,.009,d.ring,0,24);
      screw(k,.213,y,.110,.006,d.ring);
    }
  }else{
    const z=.445;
    const tooth=Array.from({length:64},(_,i)=>{
      const a=i*Math.PI/32,r=i%2?.137:.165;
      return [z+r*Math.cos(a),r*Math.sin(a)];
    });
    shaft(metal,.155,z,.030);shaft(steel,.176,.206,.036);
    for(const x of [-.019,.019]){
      rod(stamp,[[x,.014,.208],[x,.053,.268],[x,.071,.324],[x,.038,.415],[x,.013,.445]],metal,.016);
    }
    for(const u of [.232,.442])screw(k,u,.013,.068,.012,d.ring);
    p(steel,tooth,.036);
    disc(ink,z,0,.118,.043);disc(d.coat,z,0,.103,.047);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      screw(k,z+.075*Math.cos(a),.074*Math.sin(a),.052,.010,d.accent);
    }
    shield(k,z,0,.054,.055,d.lining,steel,d.accent);
  }
}

function knife(k,stamp,d,alt){
  const {p,shaft}=k,z=alt?.741:.668,h=alt?.114:.081;
  clothHandle(k,d.hide,d.lining,-.132,.155,.026);
  shaft(ink,.111,.256,.029);
  const blade=[[.170,-.053],[.219,-.071],[.295,-.089],[.344,-.078],[.379,-.105],[.425,-.098],
    [.478,-.080],[.519,-.062],[.579,-.029],[z-.018,h-.018],[z,h],[z-.065,h*.84],[z-.166,.032],
    [.439,.028],[.371,.053],[.355,.031],[.309,.074],[.294,.050],[.235,.063],[.191,.028]];
  p(alt?mark:metal,blade,alt?.023:.029);
  p(alt?bone:steel,blade.map(([x,y])=>[.21+(x-.21)*.995,y*.86]),alt?.027:.033);
  p(alt?0xa99972:d.lining,[[.199,.016],[.260,-.021],[.372,-.036],[.469,-.022],[z-.097,h*.60],
    [.472,.019],[.353,.028],[.265,.041]],alt?.030:.036);
  p(bright,[[.262,-.047],[.354,-.073],[.412,-.087],[.542,-.048],[z-.056,h-.053],[z,h],
    [z-.031,h-.050],[.534,-.060],[.415,-.093],[.344,-.083]],alt?.031:.038);
  rod(stamp,[[0,.042,.133],[0,.067,.145],[0,.087,.170],[0,.088,.189],[0,.056,.205],
    [0,.014,.207],[0,-.026,.193],[0,-.047,.171],[0,-.073,.164]],metal,.010);
  shaft(d.ring,.147,.176,.036);
  for(const [x,y] of [[.213,.012],[.268,.004]])screw(k,x,y,.040,.008,d.ring);
  if(alt)link(stamp,[.016,-.011,-.166],.046,.024,.006,d.ring,.51);
  else surf(k,.208,-.008,.038,d,.111);
}

function toothHead(k,stamp,d,z,y,x,alt){
  const {p,shaft}=k;
  shaft(metal,z-.076,z+.017,.028,y,x);
  link(stamp,[x,y,z-.076],.035,.021,.008,d.ring,.42);
  turning(stamp,x,y,[[z-.071,.029],[z-.043,.054,tint],[z+.005,.052,coral],
    [z+.018,.036,coral],[z+.030,.029,alt?mark:metal],[z+.089,.012,alt?bone:steel],
    [z+.107,.003,bright]],24,1.25,alt?.084:.021);
  for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7;
    const u=x+.038*Math.cos(a),v=y+.039*Math.sin(a);
    const tip=z+.015+.009*Math.sin(j*2.3);
    if(alt)turning(stamp,u,v,[[tip-.021,.014],[tip-.012,.015,tint],[tip+.011,.007,coral],
      [tip+.014,.004,mark],[tip+.011,.002,tint]],10,.87,.11);
    else hex(stamp,u,v,tip,.009,j%2?mark:metal);
  }
  if(!alt)p(d.coat,[[z-.059,y-.023],[z+.014,y-.054],[z+.050,y],[z+.011,y+.054],[z-.060,y+.031]],.061);
}
function flail(k,stamp,d,alt){
  const {shaft}=k;
  clothHandle(k,d.hide,d.lining);
  shaft(metal,.138,.271,.026);
  link(stamp,[0,0,.267],.047,.039,.010,d.ring,.25);
  const branches=alt?[[-.090,-.093,8],[.003,.020,9],[.094,.103,7]]:[[0,.006,10]];
  for(const [x,y,count] of branches){
    let at;
    for(let i=0;i<count;i++){
      const t=(i+1)/count;
      const z=.290+i*.051;
      at=[x*t,y*t-.015*Math.sin(Math.PI*t),z];
      link(stamp,at,.035,.022,.0082,i%4===0?d.ring:metal,i%2?0:Math.PI*.5,18);
    }
    toothHead(k,stamp,d,at[2]+.073,at[1],at[0],alt);
  }
}

export function gnashGear(d,i,gun,k,stamp){
  const c=parts(d.alt);
  if(gun){
    const profiles=d.alt?['tread','bronze','ribbed']:['ribbed','bronze','tread'];
    grip(k,i===1?0x52413a:c.hide,graphite,c.lining,c.ring,profiles[i]);
    return [chum,spray,breaker][i](k,stamp,c,d.alt);
  }
  [spur,knife,flail][i](k,stamp,c,d.alt);
}
