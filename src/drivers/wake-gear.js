// Funeral-shop castings for Silas's ring and Requiem kits.
import {
  aperture,grip,hex,maker,rim,rod,screw,seam,turning,
} from './grip-hardware.js';
import {cross,quatre,wakeTools} from './wake-tools.js';

const black=0x202028,silver=0x949099,burnished=0xc9bba1,wood=0x453234,oxide=0x5c4a51;
const ivory=0xd9c9ac,pearl=0xd5c2d4,purple=0x65486a,dull=0x51404f;
const palette=alt=>alt
  ? {shell:0x362639,coat:0x4f3655,lining:0x251f28,rim:0xaa9277,hide:0x4e344d,piping:0x987d9b}
  : {shell:0x494045,coat:0x5d4759,lining:0x30272c,rim:0x82706c,hide:0x413638,piping:0x9e8291};

function woodGrain(k,begin,end,y,w,c){
  for(let j=0;j<6;j++){
    const v=y+j*.007,z=begin+(end-begin)*.08*Math.sin(j*2.9);
    k.p(j%3?c.lining:c.piping,[[z,v],[end-.01*Math.cos(j),v+.0025],
      [end-.031,v+.004],[z+.010,v+.0009]],w);
  }
}

function last(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.457:.459,y=.075;
  if(alt){
    const coffin=[[-.082,.016],[-.104,.080],[.064,.148],[.247,.110],[.290,.074],
      [.245,.022],[.057,-.014]];
    p(black,coffin,.063);
    p(c.rim,coffin.map(([u,v])=>[.042+(u-.042)*.95,.064+(v-.064)*.90]),.068);
    p(c.shell,coffin.map(([u,v])=>[.045+(u-.045)*.88,.065+(v-.065)*.81]),.073);
    p(c.coat,coffin.map(([u,v])=>[.049+(u-.049)*.81,.065+(v-.065)*.70]),.075);
    cross(k,.128,.063,.079,.129,burnished);
    for(const [u,v] of [[-.011,.094],[.083,.107],[.181,.086],[.221,.065]]){
      quatre(k,u,v,.078,.018,c.shell,0x887663);
    }
    seam(k,[[-.067,.083],[-.037,.094],[.032,.112],[.089,.115],[.214,.083]],c.lining,c.rim,.005);
    for(const u of [-.071,.038,.232])screw(k,u,.061,.079,.007,c.rim);
    woodGrain(k,-.060,.085,.037,.076,c);
    maker(k,stamp,.108,.030,.079,.052,c.shell,c.rim,'WAKE CO','RND 01');
    for(const x of [-.029,.029]){
      rod(stamp,[[x,.053,.235],[x,.037,.269],[x,.048,.305],[x,.064,.343]],burnished,.010);
      shaft(black,.247,.290,.022,.075,x);
      shaft(0x93816d,.268,.289,.026,.075,x);
    }
    for(const side of [-1,1]){
      const x=side*.029;
      rod(stamp,[[x,.051,.246],[x,.033,.289],[x,.035,.347],[x,.026,.401],[x,.039,.421]],burnished,.0094);
      hex(stamp,x,.035,.425,.008,c.rim);
    }
    for(const pz of [.293,.350,.414]){
      rim(stamp,0,y,pz,pz===.414?.061:.047,.010,dull,c.rim);
      for(const x of [-.030,.030])shaft(silver,pz-.016,pz+.025,.008,y-.025,x);
    }
  }else{
    p(wood,[[-.189,.017],[-.188,.063],[-.149,.095],[-.069,.084],[-.015,.061],
      [.062,.036],[.047,.015],[-.059,.014]],.048);
    woodGrain(k,-.165,-.061,.034,.050,c);
    p(black,[[-.093,.046],[-.073,.087],[-.021,.111],[.112,.105],[.184,.077],[.187,.043],
      [.104,.021],[.015,.020]],.055);
    p(oxide,[[-.077,.047],[-.046,.076],[.129,.075],[.148,.059],[.105,.037],[.022,.029]],.059);
    p(silver,[[-.066,.093],[-.056,.122],[-.028,.127],[-.020,.101]],.027);
    maker(k,stamp,.046,.057,.062,.059,c.lining,c.rim,'WAKE CO','LOT 01');

    p(wood,[[.145,.027],[.176,.008],[.231,-.008],[.327,.001],[.381,.019],
      [.403,.050],[.379,.062],[.314,.048],[.225,.049],[.182,.063]],.064);
    p(c.coat,[[.172,.021],[.213,.014],[.291,.011],[.356,.023],[.381,.040],[.348,.046],
      [.281,.031],[.220,.037]],.072);
    woodGrain(k,.197,.333,.016,.073,c);
    seam(k,[[.180,.039],[.219,.030],[.280,.027],[.335,.049]],c.lining,c.rim,.008);
    for(const u of [.166,.214,.370])screw(k,u,.029,.076,.007,burnished);
    for(const q of [-1,1]){
      rod(stamp,[[q*.033,.089,.005],[q*.039,.107,.046],[q*.041,.095,.097],
        [q*.030,.075,.151]],black,.009);
      hex(stamp,q*.030,.075,.152,.010,c.rim);
    }
    p(c.rim,[[-.091,.075],[-.109,.097],[-.100,.120],[-.076,.129],[-.067,.116],[-.087,.104]],.026);
  }
  const bores=[];
  for(const x of [-.023,.023]){
    shaft(black,.133,z-.012,.022,y,x);
    shaft(alt?c.coat:silver,.245,z-.042,.018,y,x);
    bores.push(aperture(stamp,x,y,z,.019,oxide,c.rim));
  }
  return {bores};
}

function gong(stamp,z,y,r,alt){
  // An open casting with a fixed clapper seat and a thick rolled lip.
  const n=36;
  const rings=[
    [y+.039,r*.58],[y+.029,r*.69,cGold(alt)],[y+.009,r*.78,cGold(alt)],[y-.022,r*.89,dull],
    [y-.040,r*.99,cGold(alt)],[y-.046,r*.96,burnished],[y-.047,r*.79,cGold(alt)],
    [y-.037,r*.74,black],[y+.023,r*.40,black],[y+.030,.0003,black],
  ];
  turning((color,p,norm)=>{
    for(let i=0;i<p.count;i++){
      const a=p.getY(i),b=p.getZ(i);
      p.setY(i,b);p.setZ(i,z-a);
      const c=norm.getY(i),d=norm.getZ(i);
      norm.setY(i,d);norm.setZ(i,-c);
    }
    stamp(color,p,norm);
  },0,0,rings,n);
}
const cGold=alt=>alt?0x9f8566:0x806458;

function call(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.535:.522,y=alt?.108:.090;
  turning(stamp,0,y,[[-.105,.026],[-.077,.041,black],[-.044,.042,silver],
    [.005,.038,c.shell],[.073,.032,c.shell],[.121,.040,c.rim],[.149,.033,dull]],28);
  p(black,[[-.089,.039],[-.077,.068],[-.022,.049],[.039,.042],[.078,.057],
    [.117,.041],[.075,.013],[.009,.016]],.048);
  shaft(c.rim,.121,.240,.021,y);shaft(black,.237,z-.016,.028,y);
  for(const u of [.114,.173,.212]){
    rim(stamp,0,y,u,.033,.007,c.shell,c.rim);
    hex(stamp,.021,y+.024,u+.006,.008,alt?burnished:silver);
  }
  if(alt){
    gong(stamp,.301,-.006,.077,alt);
    shaft(burnished,.290,.314,.010,-.056);
    for(const x of [-.032,.032]){
      rod(stamp,[[x,.061,.162],[x,.058,.213],[x,.035,.240],[x,.031,.274]],c.rim,.006);
      hex(stamp,x,.034,.247,.008,silver);
    }
    cross(k,.302,-.018,.132,.055,burnished);
    for(const x of [-.055,.055]){
      rod(stamp,[[x,.048,.193],[x,.121,.209],[x,.158,.256],
        [x,.166,.304],[x,.149,.347],[x,.105,.390],[x,.029,.407]],silver,.008);
      rod(stamp,[[x,.021,.225],[x,.015,.252],[x,.023,.350],[x,.047,.397]],c.rim,.007);
    }
    shaft(silver,.295,.311,.024,.132);
    cross(k,.307,.157,.025,.067,burnished);
    rim(stamp,0,y,.471,.045,.007,dull,pearl);
    rim(stamp,0,y,.509,.052,.009,c.rim,pearl);
  }else{
    gong(stamp,.270,.004,.059,alt);
    rod(stamp,[[0,.031,.270],[0,.064,.270],[0,.090,.272],[0,.134,.272]],silver,.013);
    shaft(c.rim,.258,.283,.018,.086);
    shaft(black,.256,.288,.025,.102);
    shaft(silver,.262,.288,.010,-.046);
    quatre(k,.271,-.009,.116,.022,cGold(alt),dull);
    for(const u of [.242,.299])screw(k,u,.007,.105,.006,burnished);
    p(c.shell,[[.151,.012],[.160,.103],[.221,.132],[.312,.132],[.386,.093],
      [.407,.048],[.367,.032],[.341,.083],[.297,.102],[.231,.098],[.185,.061],[.183,.011]],.053);
    seam(k,[[.168,.060],[.195,.108],[.243,.126],[.312,.124],[.361,.092]],black,c.rim,.007);
    maker(k,stamp,.052,.065,.071,.042,c.lining,c.rim,'WAKE 02','CAST');
    for(const u of [.196,.388])screw(k,u,.066,.056,.008,silver);
    shaft(silver,.426,.491,.037,y);
  }
  return {bores:[aperture(stamp,0,y,z,.025,dull,c.rim)]};
}

function feet(k,stamp,c,alt){
  const {p,shaft,sphere}=k,z=alt?.648:.608,y=.079;
  p(black,[[-.109,.033],[-.081,.100],[-.005,.119],[.066,.090],[.175,.092],
    [.211,.045],[.150,.022],[.059,.017],[.013,.032],[-.042,.023]],.054);
  for(const x of [-.034,.034]){
    rod(stamp,[[x,.039,-.034],[x,.066,.041],[x,.077,.158],[x,.055,.249]],silver,.012);
    shaft(black,.129,z-.021,.020,y,x);
    shaft(silver,.212,z-.041,.015,y,x);
  }
  if(alt){
    for(const u of [.233,.326,.419]){
      const monument=[[u-.035,.009],[u-.037,.111],[u-.022,.141],[u+.014,.151],
        [u+.035,.130],[u+.043,.105],[u+.043,.012]];
      p(oxide,monument,.129);
      p(ivory,monument.map(([a,b])=>[u+(a-u)*.81,.071+(b-.071)*.88]),.134);
      cross(k,u,.080,.137,.101,oxide);
      screw(k,u,.029,.138,.0056,burnished);
    }
    p(c.coat,[[.209,.025],[.461,.025],[.491,.050],[.463,.068],[.222,.066]],.106);
    maker(k,stamp,-.047,.066,.103,.043,c.shell,c.rim,'SIX FEET','RND 03');
    for(const u of [.235,.330,.424]){
      shaft(black,u-.026,u+.025,.036,.044);
      rim(stamp,0,.043,u-.020,.042,.006,c.rim,burnished);
      screw(k,u,.042,.114,.007,c.rim);
    }
    sphere(burnished,.481,.137,.023);
    p(cGold(alt),[[.493,.115],[.524,.189],[.568,.201],[.551,.167],[.569,.178],
      [.553,.139],[.527,.113],[.531,.043],[.492,.028]],.053);
    p(ivory,[[.529,.120],[.555,.159],[.571,.166],[.554,.133],[.539,.115]],.055);
    for(let j=0;j<4;j++){
      const u=.502+j*.012,v=.157+j*.006;
      p(c.rim,[[u,v],[u+.029,v+.017],[u+.019,v-.013],[u-.002,v-.023]],.058);
      seam(k,[[u+.002,v-.015],[u+.011,v+.006],[u+.019,v+.009]],oxide,burnished,.0015);
    }
    shaft(c.rim,.463,.543,.029,.035);
  }else{
    p(c.shell,[[-.107,.059],[-.086,.106],[-.033,.108],[.133,.090],[.203,.066],
      [.183,.039],[.133,.060],[-.058,.062]],.062);
    quatre(k,.041,.075,.068,.029,dull,silver);
    p(c.shell,[[.064,.040],[.081,.049],[.140,.049],[.153,.042],[.140,.029],[.083,.027]],.072);
    screw(k,.121,.035,.076,.007,c.rim);
    p(wood,[[.161,.024],[.213,.003],[.305,-.009],[.428,.001],[.520,.024],[.535,.058],
      [.488,.074],[.374,.052],[.259,.064],[.205,.056]],.077);
    p(c.coat,[[.185,.026],[.214,.009],[.313,.002],[.444,.014],[.493,.040],[.476,.058],
      [.380,.034],[.250,.049]],.086);
    woodGrain(k,.228,.434,.017,.089,c);
    maker(k,stamp,.319,.028,.101,.067,c.coat,c.rim,'LOT 03','WAKE');
    for(const u of [.248,.313,.383,.452]){
      const y0=.042+.005*Math.sin(u*21);
      rod(stamp,[[0,y0-.007,u-.026],[0,y0-.032,u-.007],[0,y0-.034,u+.022],[0,y0-.008,u+.041]],oxide,.018);
      screw(k,u-.007,y0-.012,.094,.007,c.rim);
      screw(k,u+.018,y0+.015,.094,.005,burnished);
    }
  }
  return {bores:[-.034,.034].map(x=>aperture(stamp,x,y,z,.021,dull,c.rim))};
}

export function wakeGear(d,i,gun,k,stamp){
  const c=palette(d.alt);
  if(gun){
    grip(k,c.hide,c.lining,c.piping,c.rim,['hide','corded','ribbed'][i],false);
    if(i===0){
      k.p(wood,[[-.061,.021],[-.041,.000],[-.053,-.049],[-.066,-.090],[-.048,-.101],
        [-.006,-.084],[.007,-.022],[.012,.012]],.056);
      woodGrain(k,-.047,-.011,-.075,.058,c);
      screw(k,-.044,-.006,.060,.005);
      screw(k,-.031,-.074,.061,.006,burnished);
    }else if(i===1){
      for(let n=0;n<8;n++){
        const v=-.018-n*.009,u=-.045-n*.0019;
        k.p(n%3===0?c.piping:c.coat,[[u,v],[u+.040,v+.011],[u+.041,v+.006],[u-.001,v-.005]],.061);
      }
      screw(k,-.028,-.009,.065,.005);
      screw(k,-.042,-.092,.063,.0055,c.rim);
    }else{
      quatre(k,-.027,-.072,.054,.016,dull,burnished);
      cross(k,-.027,-.070,.058,.036,ivory);
      screw(k,-.022,-.007,.057,.006,c.rim);
    }
    return [last,call,feet][i](k,stamp,c,d.alt);
  }
  wakeTools(i,k,stamp,c,d.alt);
}
