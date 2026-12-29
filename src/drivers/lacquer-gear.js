// Castings, road tools and paint apparatus. The same two hand sockets serve both costumes.
import {
  bevel, bore, cable, glyph, handGrip, hardware, lathe, paintFlake, panel, pistolGrip, rollerMark,
} from './lacquer-hardware.js';

const body=0x413439, graphite=0x30383c, clay=0x9a5434, brass=0x927157;
const chrome=0xbdb3a4, iron=0x635b58, black=0x282628, cream=0xc6ad90, lead=0x5d5759;
const seal=0x363033, rust=0x78492e, tar=0x231f23;

function pinstripe(k,stamp,alt){
  const {p,shaft,wire}=k;
  const stock=[[-.093,.045],[-.078,.083],[-.047,.112],[.066,.104],[.158,.085],[.202,.076],
    [.164,.042],[.035,.035],[-.047,.025]];
  const ronin=[[-.084,.034],[-.072,.084],[-.041,.095],[.094,.089],[.162,.128],[.224,.11],
    [.183,.075],[.22,.048],[.141,.057],[.019,.03],[-.062,.025]];
  const enamel=alt?graphite:body;
  bevel(stamp,alt?ronin:stock,.046,[darkCopper(alt),enamel,darkCopper(alt)]);
  p(iron,[[-.057,.044],[-.048,.086],[-.019,.088],[.009,.082],[.006,.057],[-.045,.043]],.049);
  p(black,[[-.051,.051],[-.044,.081],[-.033,.085],[-.024,.078],[-.029,.059],[-.044,.052]],.051);
  lathe(stamp,[[.012,.015],[.045,.019,brass],[.071,.024,enamel],[.089,.022,seal],[.103,.021,chrome],
    [.141,.020,iron],[.156,.019,clay],[.177,.017,seal],[.220,.014,iron],[.236,.011,chrome]],
    (x,y,z)=>[x,.064+y,z]);
  lathe(stamp,[[.163,.015],[.170,.016,brass],[.179,.015,brass],[.198,.0118,seal],
    [.218,.0108,brass],[.239,.011,chrome],[.245,.010,brass]],(x,y,z)=>[x,.064+y,z]);
  const muzzle=[0,.064,alt?.239:.254];
  bore(stamp,...muzzle,alt?.014:.012,brass);
  shaft(iron,.216,.228,.011,.064);
  for(const [z,w,h] of [[-.048,.052,.057],[-.022,.052,.069],[.140,.052,.071]]){
    hardware(k,z,h,w,.0053);
  }
  const line=alt?[[.021,.080],[.085,.081],[.155,.103],[.205,.102]]:
    [[.020,.089],[.081,.086],[.155,.075],[.188,.070]];
  wire(alt?brass:clay,line,.0048);
  wire(chrome,line.map(([z,y])=>[z,y-.0048]),.0011);
  for(const side of [-1,1]){
    const x=side*.024;
    cable(stamp,[[x,.064,-.056],[x*1.12,.068,-.026],[x*1.12,.078,-.016],
      [x,.088,.024],[x*.83,.088,.066],[x*.72,.078,.102]],.0028,brass);
    const scroll=[[x*.85,.061,.018],[x*1.08,.064,.035],[x*1.10,.072,.041],
      [x*1.11,.075,.030],[x*1.10,.073,.021],[x*.91,.069,.022]];
    cable(stamp,scroll,[.0015,.0016,.002,.0019,.0014,.0011],alt?chrome:clay);
    for(let i=0;i<6;i++){
      const z=.063+i*.0134;
      cable(stamp,[[x*.89,.052,z],[x*1.08,.055,z+.002],[x*1.02,.065,z+.004]],.0022,black);
    }
  }
  glyph(k,.019,.061,.051,alt,7);
  if(alt){
    p(brass,[[.122,.080],[.164,.117],[.201,.111],[.185,.093],[.162,.084]],.047);
    p(black,[[.139,.088],[.165,.102],[.189,.101],[.173,.092]],.049);
  }else{
    p(body,[[-.082,.090],[-.070,.117],[-.056,.126],[.013,.105],[-.006,.095]],.036);
    p(clay,[[-.072,.107],[-.059,.12],[-.014,.108],[-.033,.106]],.039);
  }
  return {bores:[muzzle]};
}

function darkCopper(alt){
  return alt?0x625547:0x5a3c32;
}

function tarStorm(k,stamp,alt){
  const {p,shaft,wire}=k;
  const stock=[[-.125,.033],[-.138,.081],[-.084,.127],[.015,.136],[.28,.140],
    [.42,.123],[.496,.091],[.473,.041],[.236,.035],[.149,.024],[.052,.028]];
  bevel(stamp,stock,.073,[iron,alt?graphite:body,lead]);
  p(black,[[-.112,.041],[-.101,.106],[-.027,.109],[.033,.101],[.055,.071],
    [.029,.039],[-.034,.029]],.070);
  panel(k,iron,.202,.085,.154,.036,.071);
  panel(k,black,.231,.085,.143,.028,.076);
  for(let j=0;j<(alt?5:8);j++){
    const z=(alt?.12:.135)+j*(alt?.052:.0325),y=.104+(j%3===0?.0031:0);
    const profile=alt?[[z-.047,y-.019],[z-.009,y+.053],[z+.036,y+.052],
      [z+.022,y+.010],[z-.001,y-.020]]:
      [[z-.019,y-.022],[z-.008,y+.012],[z+.010,y+.017],[z+.016,y+.012],[z+.004,y-.022]];
    p(alt?brass:lead,profile,.079+(j%3)*.001);
    p(alt?rust:seal,profile.map(([u,v])=>[z+.86*(u-z),y+.76*(v-y)]),.080+(j%3)*.001);
    wire(alt?chrome:clay,profile.slice(1,3),.0019);
  }
  p(black,[[.087,.044],[.156,.049],[.203,.018],[.193,-.056],[.164,-.078],[.081,-.058]],.051);
  p(alt?iron:clay,[[.095,.042],[.159,.036],[.187,.015],[.178,-.050],
    [.157,-.062],[.105,-.051]],.058);
  glyph(k,.119,-.012,.060,alt,21);
  for(const [z,y] of [[-.076,.079],[.064,.068],[.093,-.036],[.166,-.045],[.393,.067]]){
    hardware(k,z,y,z>.07&&z<.2?.083:.073);
  }
  for(const side of [-1,1]){
    const x=side*.034;
    cable(stamp,[[x*.94,.045,.102],[x*1.15,.050,.138],[x*1.27,.062,.196],[x*1.23,.063,.336],
      [x*.96,.057,.408]],.0039,alt?black:brass);
    cable(stamp,[[x,.052,.314],[x*1.24,.035,.330],[x*1.24,.019,.336],[x,.009,.287],
      [x*.67,.014,.187]],.0053,black);
    for(const [z,y] of [[.138,.050],[.205,.062],[.331,.019],[.383,.061]]){
      cable(stamp,[[x*.93,y,z],[x*1.24,y,z]],.0061,iron);
    }
  }
  p(iron,[[.402,.067],[.435,.096],[.481,.095],[.501,.055],[.471,.043],[.420,.044]],.069);
  shaft(iron,.436,.523,.023,.072);
  const muzzle=[0,.073,alt?.526:.549];
  bore(stamp,...muzzle,.026,brass);
  if(alt){
    p(graphite,[[-.138,.042],[-.207,.062],[-.236,.086],[-.224,.109],[-.162,.097],[-.121,.085]],.045);
    hardware(k,-.197,.082,.049,.008);
  }else{
    p(body,[[-.130,.061],[-.151,.077],[-.200,.090],[-.282,.081],[-.296,.056],
      [-.269,.004],[-.185,.014],[-.094,.035]],.047);
    p(black,[[-.286,.089],[-.272,.079],[-.256,.024],[-.268,-.007],[-.285,-.007],
      [-.304,.075]],.059);
    hardware(k,-.265,.058,.063);
  }
  return {bores:[muzzle]};
}

function wetPaint(k,stamp,alt){
  const {p,shaft,wire}=k;
  const center=alt?.095:.132,rad=alt?.055:.059,rim=alt?chrome:brass;
  const frame=[[-.093,.039],[-.071,.101],[-.028,.124],[.128,.117],[.195,.068],
    [.162,.023],[.021,.022],[-.025,.036]];
  bevel(stamp,frame,.065,[iron,alt?graphite:body,graphite]);
  // Rolled can seams, sloping shoulder and a rounded bottom.
  lathe(stamp,[[-.027,0],[-.023,rad*.95,black],[-.014,rad*1.08,rim],
    [-.003,rad,iron],[.092,rad,alt?iron:clay],[.102,rad*1.08,rim],[.110,rad*.95,lead],
    [.118,rad*.84,alt?graphite:body],[.119,0,lead]],(x,z,y)=>[x,y,center+z]);
  for(let j=0;j<36;j++){
    const theta=j*2.399963;
    const top=.082-.017*Math.sin(j*1.09)**2,fall=.037*Math.cos(j*2.47)**2;
    const fill=j%4!==1?(alt?cream:clay):chrome;
    const r=rad+.00063;
    const bowl=(a,y)=>[r*Math.cos(a),y,center+r*Math.sin(a)];
    const width=.039+.103*Math.cos(j*2.791)**4;
    const a=bowl(theta-width,top),b=bowl(theta+width,top+.002*Math.sin(j));
    const c=bowl(theta+width*.17,top-fall),d=bowl(theta-width*.39,top-fall*.78);
    paintFlake(stamp,[...a,...b,...c,...a,...c,...d],center,fill,false);
  }
  const jets=alt?[[0,.116,.246,.026],[-.024,.062,.258,.018],[.024,.062,.258,.018]]:
    [[0,.106,.293,.026],[0,.050,.271,.017]];
  for(const [x,y,z,r] of jets){
    shaft(iron,.141,z-.004,r*.92,y,x);
    shaft(lead,.149,.179,r*.99,y,x);
    shaft(brass,.174,.190,r*1.15,y,x);
    bore(stamp,x,y,z,r,rim);
  }
  const pipe=alt?[[-.038,.086],[-.044,.130],[-.037,.164],[-.010,.179],[.064,.177],[.109,.144],[.113,.106]]:
    [[-.054,.076],[-.041,.119],[-.017,.144],[.027,.157],[.092,.151],[.144,.125],[.149,.106]];
  wire(black,pipe,.0065);
  wire(rim,pipe.slice(1,-1),.0025);
  for(const side of [-1,1]){
    const x=side*.036;
    const feed=alt?[[x*.53,.105,.066],[x*1.27,.129,.052],[x*1.70,.122,.133],
      [x*1.81,.081,.160],[x*1.76,.033,.148],[x*1.32,.013,.111]]:
      [[x,.096,.144],[x*1.06,.124,.073],[x*1.13,.128,.064],[x*1.16,.113,.046],
        [x*1.32,.073,.057],[x*1.43,.066,.088],[x*1.13,.024,.124]];
    cable(stamp,feed,.0047,side===-1?black:seal);
    for(const index of [0,feed.length-1]){
      const here=feed[index];
      const next=feed[index?index-1:1];
      const finish=here.map((value,i)=>.73*value+.27*next[i]);
      cable(stamp,[here,finish],[.0081,.0072],brass);
      cable(stamp,[here.map((value,i)=>i===0?.79*value:value),here],.0102,iron);
    }
  }
  for(let i=0;i<5;i++){
    const z=-.026+i*.016;
    p(black,[[z,.090],[z+.008,.090],[z+.015,.108],[z+.007,.108]],.0662);
    p(alt?clay:brass,[[z,.089],[z+.008,.089],[z+.009,.091],[z+.001,.091]],.0672);
  }
  hardware(k,-.029,.071,.060,.009);
  hardware(k,.086,.089,.068,.0062);
  if(!alt){
    p(black,[[.136,.014],[.193,.015],[.230,.035],[.220,.051],[.182,.062],
      [.141,.060]],.063);
    hardware(k,.193,.040,.069,.0064);
  }else{
    wire(lead,[[.074,.003],[.055,-.013],[.020,-.014],[.002,.032]],.0055);
    hardware(k,.011,.042,.062);
  }
  const bores=jets.map(([x,y,z])=>[x,y,z]).sort(([a],[b])=>a-b);
  return {bores};
}

function kerb(k,alt){
  const {p,shaft,wire}=k;
  shaft(iron,.161,.299,.021);
  p(black,[[.159,-.032],[.205,-.040],[.317,-.042],[.349,-.017],
    [.305,.033],[.201,.037],[.162,.026]],.047);
  const edge=alt?[[.211,-.042],[.267,-.087],[.417,-.119],[.662,-.163],[.615,-.036],
    [.469,.025],[.355,.042],[.292,.018]]:[[.219,-.044],[.276,-.100],[.489,-.158],
    [.661,-.144],[.674,-.062],[.623,.006],[.556,.041],[.410,.038],[.360,.020],[.282,.024]];
  p(lead,edge,.024);
  const grind=alt?[[.267,-.087],[.417,-.119],[.662,-.163],[.620,-.125],[.413,-.090],[.291,-.060]]:
    [[.276,-.100],[.489,-.158],[.661,-.144],[.664,-.117],[.501,-.126],[.296,-.072]];
  p(chrome,grind,.026);
  const inlay=alt?[[.310,-.045],[.398,-.077],[.592,-.116],[.580,-.052],[.452,-.009],[.363,.017]]:
    [[.290,-.046],[.436,-.096],[.558,-.103],[.627,-.085],[.604,-.008],[.539,.015],[.351,-.009]];
  p(alt?graphite:body,inlay,.030);
  for(const [z,y] of [[.258,-.006],[.304,-.009],[.391,-.028],[.542,-.063]]){
    hardware(k,z,y,z<.32?.049:.033,.0068);
  }
  glyph(k,.484,-.072,.032,alt,19);
  wire(brass,[[.207,-.028],[.232,-.015],[.299,.019]],.0033);
}

function striper(k,stamp,alt){
  const {p,wire}=k;
  const bend=alt?.042:.006,back=alt?.062:.047,end=alt?.878:.764;
  const sweep=Array.from({length:29},(_,j)=>{
    const t=j/28;
    return [.192+t*(end-.192),-.027-bend*t*t-.012*Math.sin(t*Math.PI)];
  });
  const spine=sweep.slice(0,-1).map(([z,y],j)=>[z,y+back*(1-.73*(j/28)**2)]).reverse();
  p(iron,[...sweep,...spine],.023);
  const honing=sweep.slice(0,-1).map(([z,y],j)=>[z+.001,y+.004+.006*(1-j/28)]).reverse();
  p(chrome,[...sweep,...honing],.025);
  wire(alt?brass:clay,spine.slice(3).map(([z,y])=>[z,y-.008]),.0021);
  p(black,[[.147,-.027],[.187,-.032],[.254,-.031],[.253,.030],[.183,.031],[.147,.025]],.040);
  hardware(k,.229,.002,.044,.006);
  if(alt){
    lathe(stamp,[[.139,.022],[.141,.044,iron],[.145,.048,brass],[.157,.048,brass],
      [.164,.036,black],[.169,.025,iron]],(x,y,z)=>[x,y,z]);
    wire(brass,[[.149,.038],[.142,.059],[.133,.065],[.121,.057]],.0054);
  }else{
    wire(iron,[[.125,-.063],[.143,-.066],[.159,-.041],[.148,.033],[.13,.055],[.11,.056]],.0076);
    wire(brass,[[.126,-.063],[.143,-.065],[.156,-.043]],.0032);
  }
}

function roller(k,stamp,alt){
  const {shaft}=k;
  const pin=alt?.419:.377,rad=alt?.092:.082,half=alt?.134:.110;
  shaft(iron,.163,.232,.026);
  shaft(lead,.225,.250,.033);
  hardware(k,.244,0,.073,.010);
  for(const side of [-1,1]){
    const x=u=>side*u;
    const arm=alt?[[x(.013),0,.239],[x(.069),.008,.244],[x(half+.016),.019,.299],
      [x(half+.019),.022,.342],[x(half+.020),0,pin]]:
      [[x(.010),0,.238],[x(.048),.010,.242],[x(.107),.013,.261],[x(half+.017),.014,.297],
        [x(half+.021),0,pin]];
    cable(stamp,arm,[.021,.019,.016,.014,.022],alt?graphite:iron);
    const rib=arm.map(([u,y,z],i)=>[u*1.013,y+(i===0?.011:.014),z]);
    cable(stamp,rib,[.006,.007,.006,.0049,.006],brass);
    lathe(stamp,[[x(.022),0],[x(.022),.026,iron],[x(half+.009),.026,alt?iron:chrome],
      [x(half+.017),.031,lead],[x(half+.026),.031,iron],[x(half+.030),.027,brass],
      [x(half+.035),.023,black],[x(half+.041),.016,chrome],[x(half+.043),0,lead]],
      (u,v,h)=>[h,u,pin+side*v]);
  }
  lathe(stamp,[[-half,.022],[-half,rad*.88,iron],[-half+.007,rad,chrome],[-half+.011,rad*1.02,brass],
    [-half+.016,rad*.91,black],[-half+.021,rad*.968,lead],[-half+.026,rad,alt?graphite:seal],
    [half-.026,rad,alt?graphite:seal],[half-.019,rad*.97,lead],[half-.015,rad*.91,black],
    [half-.012,rad*1.019,brass],[half-.006,rad,chrome],[half,rad*.87,iron],[half,.024,iron]],
    (u,v,h)=>[h,u,pin+v]);
  rollerMark(stamp,pin,half-.021,rad,alt);
  for(let j=0;j<33;j++){
    const theta=j*2.399+1.8,a=.009+.038*Math.sin(j*3.19);
    const x=(half-.04)*Math.sin(j*8.1);
    const roll=i=>[x+i*a,(rad+.0011)*Math.cos(theta+i*.08),
      pin-(rad+.0011)*Math.sin(theta+i*.08)];
    const a0=roll(-.76),b=roll(.31),c=roll(.54),d=roll(.02);
    d[0]-=.0037;
    c[0]+=.0031;
    paintFlake(stamp,[...a0,...b,...c,...a0,...c,...d],pin,j%4===0?cream:j%3?clay:black);
  }
}

export function lacquerGear(d,i,gun,k,stamp){
  if(gun){
    pistolGrip(k,d.alt);
    return [pinstripe,tarStorm,wetPaint][i](k,stamp,d.alt);
  }
  handGrip(k,stamp,d.alt,i);
  if(i===0)kerb(k,d.alt);
  else if(i===1)striper(k,stamp,d.alt);
  else roller(k,stamp,d.alt);
}
