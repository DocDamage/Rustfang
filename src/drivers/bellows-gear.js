// Sal's fight-shop castings. The ash pieces use different bodies and tooling from the ring set.
import {
  aperture,bowedLeather,clothHandle,grip,hex,legend,link,maker,rim,rod,scars,screw,seam,shield,turning,
} from './grip-hardware.js';

const ink=0x1c1b21,metal=0x565758,steel=0xa1a093,polished=0xc9ba9e;
const brass=0xa37a46,cream=0xe6d4a9,cork=0x4b2c21,heart=0x9b552c;
const colors=alt=>alt
  ? {shell:0x39383e,panel:0x554c4d,accent:0xc65a36,edge:0x8d7063,wrap:0x513831,band:0x332427}
  : {shell:0x3a3533,panel:0x63594f,accent:0xc75928,edge:0xb48953,wrap:0x62402a,band:0x493629};

function checker(k,z,y,width,size){
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const a=z+i*size+j*size*.20,b=y+j*size;
    k.p((i+j)%2?cream:ink,[[a,b],[a+size,b],[a+size*1.2,b+size],[a+size*.20,b+size]],width);
  }
}
function vents(k,z,y,w,num,high,lean){
  for(let i=0;i<num;i++){
    const u=z+i*.012;
    k.p(ink,[[u,y],[u+.0045,y],[u+.0045+lean,y+high],[u+lean,y+high]],w);
  }
}
function crossMark(k,z,y,w,s){
  const {p}=k;
  shield(k,z,y,w,s*.79,ink,metal,0x704334);
  const a=s*.14,b=s*.43;
  p(cream,[[z-a,y-b],[z+a,y-b],[z+a,y-a],[z+b,y-a],[z+b,y+a],[z+a,y+a],
    [z+a,y+b],[z-a,y+b],[z-a,y+a],[z-b,y+a],[z-b,y-a],[z-a,y-a]],w+.006);
}

function bell(k,stamp,c,alt){
  const {p,shaft}=k,y=.077,z=alt?.326:.289;
  // Breech block pivots around the brass trunnion. The drum projects above the scalloped open frame.
  p(ink,[[-.112,.036],[-.115,.089],[-.055,.114],[-.026,.087],[-.006,.042],[.079,.029],
    [.122,.053],[.146,.096],[.159,.088],[.156,.037],[.116,.015],[-.049,.018]],.053);
  p(c.accent,[[-.088,.063],[-.061,.081],[-.046,.066],[-.028,.030],[-.063,.030]],.056);
  turning(stamp,0,y,[[.010,.037],[.031,.047,ink],[.047,.049,c.shell],[.095,.049,metal],
    [.113,.046,c.edge],[.122,.033,steel]],24);
  for(const z of [.046,.102])rim(stamp,0,y,z,.053,.005,c.edge,polished);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    shaft(alt?ink:0x776655,.027,.104,.007,y+.045*Math.sin(a),.044*Math.cos(a));
  }
  p(c.shell,[[-.090,.071],[-.108,.111],[-.128,.118],[-.137,.103],[-.104,.082],[-.089,.079]],.032);
  screw(k,-.083,.055,.060,.018,brass);screw(k,.111,.053,.062,.009,c.edge);
  if(alt){
    p(c.shell,[[-.024,.027],[.077,.023],[.102,.050],[.088,.071],[-.014,.066]],.076);
    checker(k,-.019,.042,.078,.009);
    scars(k,-.012,.070,.032,.008,.078,c.edge,8,72);
    p(metal,[[-.071,.126],[-.062,.146],[-.016,.149],[.004,.131],[.067,.128],[.062,.118]],.048);
    seam(k,[[.109,.113],[.147,.111],[.168,.091]],ink,steel,.008);
    turning(stamp,0,y,[[.130,.037],[.165,.037,metal],[.174,.044,ink],[.192,.044,c.edge],
      [.205,.041,c.shell],[.238,.051,c.shell],[.274,.063,c.shell],[.330,.091,c.accent],
      [.334,.091,c.edge],[.334,.077,polished],[.323,.072,ink],[.260,.039,0x292428],[.193,.024,ink]],36);
    for(const m of [0,1,2,3,4,5]){
      const a=m*Math.PI/3;
      hex(stamp,Math.cos(a)*.045,y+Math.sin(a)*.045,.215,.007,c.edge);
    }
  }else{
    for(let j=0;j<3;j++){
      const a=j*Math.PI*.4;
      shaft(j%2?metal:0x4c4440,-.036,.119,.011,y+.036*Math.sin(a),.034*Math.cos(a));
    }
    turning(stamp,0,y,[[.112,.028],[.138,.042,ink],[.159,.042,c.edge],[.176,.038,steel],
      [.210,.029,metal],[.249,.033,brass],[.285,.054,c.edge],[.288,.050,polished],
      [.286,.039,metal],[.254,.020,ink]],32);
    p(c.accent,[[.042,.072],[.116,.069],[.115,.050],[.051,.052]],.061);
    vents(k,-.064,.048,.058,4,.030,.008);
    p(steel,[[.107,.102],[.117,.122],[.133,.120],[.136,.103]],.020);
  }
  legend(stamp,alt?'ASH 01':'RND 09',-.079,.043,alt?.060:.058,.007,polished);
  shaft(ink,.136,z-.034,.018,y);
  return {bores:[aperture(stamp,0,y,z,alt?.021:.018,metal,c.edge)]};
}

function cutman(k,stamp,c,alt){
  const {p,shaft}=k,y=.079,z=alt?.608:.663;
  p(ink,[[-.102,.050],[-.103,.076],[-.014,.089],[.119,.043],[.192,.042],
    [.226,.054],[.233,.031],[.175,.012],[.012,.016],[-.052,.026]],.057);
  p(c.shell,[[-.101,.086],[-.097,.111],[-.030,.129],[.079,.130],[.182,.118],
    [.222,.111],[.234,.083],[.201,.072],[.154,.094],[.054,.102],[-.032,.103]],.048);
  p(c.accent,[[.112,.027],[.147,.021],[.146,.071],[.125,.063]],.062);
  for(const x of [-.027,.027]){
    rod(stamp,[[x,.038,-.065],[x,.086,-.057],[x,.094,-.022],[x,.038,.038]],steel,.007);
    rod(stamp,[[x,.049,.069],[x,.062,.104],[x,.090,.144],[x,.093,.192]],c.edge,.009);
  }
  shaft(ink,-.076,.088,.023,y);
  shaft(brass,-.053,.139,.018,y);
  shaft(c.edge,.016,.050,.021,y);
  screw(k,.115,.032,.064,.008,polished);
  const cap=alt?.204:.178;
  crossMark(k,cap,.084,.072,alt?.036:.029);
  vents(k,-.031,.060,.064,alt?5:3,.024,alt?.012:.005);
  shaft(ink,.178,z-.023,.019,y);
  shaft(steel,.246,z-.076,.014,y);
  if(alt){
    shaft(heart,.020,.162,.019,.155);shaft(brass,.033,.132,.011,.155);
    shaft(metal,-.006,.024,.023,.155);shaft(metal,.158,.181,.024,.155);
    for(const s of [.030,.142])p(c.edge,[[s-.009,.119],[s-.009,.160],[s+.009,.160],[s+.010,.119]],.047);
    seam(k,[[.086,.151],[.095,.174],[.167,.173],[.182,.144]],ink,c.accent,.0052);
    for(const u of [.244,.271,.307,.398]){
      shaft(c.shell,u,u+.024,.039,y);shaft(c.edge,u+.018,u+.023,.040,y);
    }
    shaft(0x876340,.508,.555,.021,y);
    shaft(polished,.553,z-.014,.009,y);
  }else{
    for(const u of [.208,.284,.423]){
      shaft(ink,u,u+.047,.035,y);shaft(steel,u+.032,u+.041,.036,y);
    }
    shaft(c.accent,.231,.382,.017,.113);
    seam(k,[[.232,.094],[.235,.145],[.389,.146],[.420,.114]],metal,c.edge,.006);
    p(steel,[[.547,.090],[.553,.119],[.569,.119],[.573,.093]],.016);
    p(c.panel,[[-.089,.071],[-.196,.067],[-.237,.040],[-.227,.011],[-.149,.033],[-.074,.035]],.041);
    screw(k,-.189,.045,.050,.008,c.edge);
  }
  p(c.panel,[[-.024,.106],[.108,.106],[.133,.118],[.107,.125],[-.030,.121]],.057);
  maker(k,stamp,.038,.111,.060,.059,c.panel,c.edge,alt?'CUTMAN':'RING MED','SER 02');
  return {bores:[aperture(stamp,0,y,z,alt?.013:.017,metal,polished)]};
}

function ringside(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.589:.560,y=.073,spread=alt?.030:.027;
  p(ink,[[-.100,.044],[-.092,.078],[-.067,.079],[-.056,.114],[.021,.120],
    [.079,.102],[.129,.109],[.168,.091],[.172,.050],[.136,.026],[.043,.017],[-.035,.019]],.070);
  p(c.panel,[[-.080,.045],[-.059,.061],[-.049,.089],[.002,.098],[.033,.068],
    [.013,.038],[-.022,.032]],.074);
  p(c.accent,[[.023,.039],[.049,.076],[.087,.072],[.101,.087],[.146,.072],[.155,.044],[.120,.035]],.078);
  for(const q of [-1,1]){
    const x=q*.038;
    rod(stamp,[[x,.096,.057],[x,.123,.091],[x,.123,.119],[x,.097,.170]],metal,.010);
    rod(stamp,[[x,.029,.090],[x,.032,.127],[x,.060,.161],[x,.067,.189]],c.edge,.009);
  }
  screw(k,-.041,.049,.078,.016,c.edge);
  screw(k,.124,.050,.080,.009,steel);
  scars(k,.034,.084,.042,.012,.079,c.edge,8,16);
  if(alt){
    checker(k,-.060,.071,.079,.010);
    for(const [u,r] of [[.285,.061],[.390,.076],[.507,.095]]){
      rim(stamp,0,y,u,r,.011,c.accent,c.edge);
      for(const x of [-1,1]){
        const v=x*.045;
        shaft(metal,u-.023,u+.018,.016,y,v);
        hex(stamp,x*(r-.012),y,u+.026,.008,c.edge);
      }
    }
    shaft(metal,.173,.535,.015,y-.036);
    shaft(steel,.193,.526,.009,y-.052);
    shaft(c.edge,.186,.531,.015,y+.029);
  }else{
    p(c.accent,[[.070,.048],[.219,.051],[.246,.071],[.212,.087],[.059,.072]],.072);
    seam(k,[[.179,.036],[.403,.038],[.480,.052]],ink,c.edge,.019);
    for(const iz of [.202,.294,.406,.495]){
      shaft(ink,iz,iz+.035,.036,y-.031);
      shaft(steel,iz+.006,iz+.012,.037,y-.031);
    }
    vents(k,.144,.052,.074,5,.022,.006);
    p(steel,[[-.065,.100],[-.068,.123],[.018,.129],[.040,.106]],.069);
  }
  legend(stamp,alt?'RING 03':'FINAL BELL',.023,.044,.080,.007,polished);
  const bores=[];
  for(const side of [-1,1]){
    const x=side*spread;
    shaft(ink,.156,z-.025,.023,y,x);shaft(metal,.205,z-.041,.018,y,x);
    shaft(c.edge,z-.058,z-.041,.024,y,x);
    bores.push(aperture(stamp,x,y,z,.021,metal,c.edge));
  }
  return {bores};
}

function mitt(k,stamp,c,alt){
  const {p,shaft,disc}=k;
  clothHandle(k,c.wrap,c.band,-.133,.139,.026);
  const support=alt?0x5b5555:0x744832;
  turning(stamp,0,0,[[.105,.025],[.131,.047,c.band],[.155,.065,c.wrap],[.184,.080,support],
    [.225,.088,c.wrap],[.259,.092,c.wrap],[.271,.073,alt?metal:cork],[.289,.042,ink]],24,1.04,.024);
  turning(stamp,0,0,[[.160,.067],[.172,.080,c.band],[.180,.083,c.accent],[.201,.091,c.accent],
    [.215,.088,c.edge],[.218,.082,ink]],28,1.12);
  for(let i=0;i<4;i++){
    const y=-.068+i*.045,z=.328+.027*Math.sin(i*Math.PI/3);
    turning(stamp,0,y,[[.224,.022],[.249,.027,c.band],[.281,.031,support],[z-.014,.033,support],
      [z+.020,.034,alt?metal:c.accent],[z+.045,.025,alt?c.edge:cork],[z+.053,.009,c.band]],20,
    alt?1.50:1.26,.024);
    if(alt){
      p(metal,[[z-.037,y-.018],[z+.009,y-.018],[z+.045,y-.012],[z+.046,y+.015],
        [z+.016,y+.021],[z-.032,y+.016]],.102);
      p(c.edge,[[z-.023,y-.011],[z+.035,y-.009],[z+.042,y+.008],[z-.025,y+.010]],.108);
      screw(k,z-.007,y,.112,.007,steel);
    }else{
      for(let j=0;j<4;j++)disc(polished,z-.020+j*.012,y+.024-.003*Math.sin(j*1.3),.0024,.081);
      p(0x895a42,[[z-.044,y-.016],[z-.013,y-.023],[z+.021,y-.021],[z+.038,y-.012]],.084);
    }
  }
  for(const x of [-.058,.058]){
    const z=alt?.289:.266;
    rod(stamp,[[x,-.049,.135],[x,-.048,.171],[x,-.041,.206],[x,-.031,z]],ink,.023);
    shaft(steel,.213,z+.024,.012,-.035,x);
    shaft(c.edge,.206,.237,.022,-.035,x);
    shaft(alt?metal:brass,z+.014,z+.050,.017,-.035,x);
    hex(stamp,x,-.035,z+.050,.009,polished);
    rod(stamp,[[x,.029,.155],[x,.060,.176],[x,.074,.211],[x,.056,.256]],c.accent,.010);
  }
  for(const y of [-.046,.047])screw(k,.196,y,.209,.010,c.edge);
  maker(k,stamp,.191,.001,.199,.031,c.band,c.edge,alt?'ASH 04':'RND 04',null);
  seam(k,[[.141,.039],[.166,.064],[.192,.078],[.216,.072],[.240,.057]],ink,c.accent,.009);
}
function championship(k,stamp,c,alt){
  const {p,shaft,disc}=k,z=alt?.497:.560;
  clothHandle(k,c.wrap,c.band,-.137,.134,.025);
  shaft(ink,.120,z+.147,.025);
  const leather=[[.130,0,0,.018,.023],[.154,.006,-.010,.039,.031],[.212,.019,-.014,.072,.024],
    [z-.151,.004,-.005,.104,.023],[z-.042,0,.008,.119,.023],[z+.054,0,.010,.115,.023],
    [z+.137,.007,.006,.099,.023],[z+.186,.018,.003,.070,.021],[z+.196,.027,.004,.047,.008]];
  bowedLeather(stamp,leather,alt?0x39272a:0x623c2c,c.band);
  for(const q of [-1,1]){
    const x=q*.036;
    rod(stamp,[[x,.031,.105],[x,.072,.138],[x,.097,.188],[x,.091,.234],[x,.051,.268]],ink,.015);
    rod(stamp,[[x,-.029,.109],[x,-.071,.136],[x,-.097,.187],[x,-.087,.231],[x,-.048,.271]],c.edge,.010);
  }
  p(c.band,[[.225,-.047],[z-.158,-.087],[z+.110,-.093],[z+.160,-.068],[z+.148,.072],
    [z+.087,.093],[z-.169,.074]],.061);  shield(k,z,.024,.087,alt?.192:.163,c.band,c.edge,alt?0x784b34:0x693d25);
  shield(k,z,.024,.095,alt?.161:.134,ink,brass,alt?0x302626:0x69452d);
  p(cream,[[z-.057,.008],[z-.069,.070],[z-.034,.048],[z-.012,.085],[z+.021,.053],
    [z+.066,.076],[z+.052,.008],[z+.038,-.018],[z-.041,-.018]],.105);
  p(brass,[[z-.041,-.008],[z+.044,-.008],[z+.044,-.024],[z-.040,-.026]],.108);
  seam(k,[[z-.087,-.036],[z-.061,-.025],[z+.066,-.025],[z+.092,-.036]],0x3b231d,brass,.0058);
  legend(stamp,alt?'ASH 09':'CHAMPION',z-.047,-.047,.108,.009,polished);
  for(const [u,v] of [[z-.114,.066],[z+.114,.068],[z-.112,-.037],[z+.109,-.040]])
    screw(k,u,v,.108,.007,polished);
  for(const d of [-1,1])for(let n=0;n<6;n++){
    const u=z+d*(.056+n*.010),v=-.052+n*.0095;
    p(n%2?brass:polished,[[u-d*.012,v-.006],[u+d*.011,v+.006],[u+d*.014,v+.017],
      [u+d*.004,v+.013],[u-d*.004,v+.006]],.108);
    p(0x8c6c43,[[u-d*.011,v-.005],[u+d*.010,v+.010],[u+d*.007,v+.011],[u-d*.010,v-.003]],.109);
  }
  for(const sign of [-1,1])for(const y of [-.061,.062]){
    const u=z+.154*sign;
    p(c.edge,[[u-.018,y-.015],[u+.017,y-.015],[u+.027,y-.004],[u+.015,y+.014],[u-.014,y+.014]],.094);
    screw(k,u,y,.098,.008);
  }
  for(let j=0;j<10;j++){
    const a=.168+j*.017;
    for(const q of [-1,1])disc(0xa18361,a,q*(.042+j*.006),.0035,.059);
  }
  if(alt){
    for(const y of [-.057,-.004,.050])link(stamp,[0,y,z+.190],.036,.026,.009,brass,0,22);
    seam(k,[[z+.140,-.098],[z+.207,-.099],[z+.235,-.070],[z+.236,.070],[z+.149,.088]],ink,c.edge,.009);
  }else checker(k,.211,-.030,.060,.012);
}

function corner(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.772:.690;
  clothHandle(k,c.wrap,c.band);
  shaft(ink,.125,z-.137,.028);shaft(steel,.170,z-.167,.019);
  for(const start of [.169,.226,.490]){
    shaft(c.edge,start,start+.027,.032);shaft(metal,start+.005,start+.019,.034);
  }
  if(alt){
    p(c.shell,[[z-.283,-.028],[z-.226,.027],[z-.167,.030],[z-.116,.067],[z-.070,.040],
      [z-.021,.102],[z+.069,.096],[z+.121,.058],[z+.077,-.180],[z+.042,-.127],[z+.042,-.015],
      [z-.024,-.011],[z-.113,-.036],[z-.172,-.028],[z-.232,-.052]],.054);
    p(c.accent,[[z-.203,.014],[z-.142,.020],[z-.121,.051],[z-.066,.027],[z-.025,.086],
      [z+.058,.084],[z+.081,.054],[z+.024,.031],[z-.040,.043],[z-.110,.005],[z-.175,-.003]],.057);
    p(steel,[[z+.118,.056],[z+.077,-.180],[z+.049,-.127],[z+.067,-.104],[z+.090,.057]],.059);
    link(stamp,[0,-.007,-.191],.064,.027,.007,brass,.30);
  }else{
    p(ink,[[z-.185,-.031],[z-.113,.039],[z-.035,.048],[z+.073,.070],[z+.110,.036],[z+.109,-.058],
      [z+.062,-.087],[z-.002,-.085],[z+.025,-.055],[z+.059,-.040],[z+.059,.014],
      [z+.026,.020],[z-.016,-.021],[z-.103,-.050]],.054);
    p(steel,[[z-.172,-.022],[z-.108,.028],[z-.047,.032],[z+.057,.055],[z+.092,.025],
      [z+.093,-.063],[z+.058,-.075],[z+.067,-.047],[z+.071,.014],[z+.033,.032],[z-.076,-.010]],.059);
    p(c.accent,[[z-.163,-.035],[z-.081,-.048],[z-.063,-.020],[z-.095,.012],[z-.160,-.016]],.061);
  }
  screw(k,z-.192,.000,.064,.013,c.edge);
}

export function bellowsGear(d,i,gun,k,stamp){
  const c=colors(d.alt);
  if(gun){
    const gripStyles=d.alt?['hide','corded','tape']:['tape','corded','hide'];
    grip(k,i===0&&!d.alt?0xa08466:c.wrap,ink,i===1?0x6e5547:c.band,c.edge,gripStyles[i]);
    return [bell,cutman,ringside][i](k,stamp,c,d.alt);
  }
  [mitt,championship,corner][i](k,stamp,c,d.alt);
}
