// Machwraith signature props. Bores are gun mesh-local before wrist scaling and recoil.
import {BufferGeometry,Float32BufferAttribute} from 'three';

const dark=0x21222d,steel=0x6e666d,black=0x11141b,chrome=0x999091,leather=0x45343c;
const nickel=0x9b8d78,orchid=0x68446b,ink=0x393246,teal=0x339d90,mint=0x73b4a7;
const kit=alt=>({shell:alt?orchid:ink,trim:alt?0xa583a1:steel,accent:alt?mint:teal});

function mesh(stamp,color,faces){
  const p=[];
  for(const [a,b,c,d] of faces)p.push(...a,...b,...c,...a,...c,...d);
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(p,3));
  geo.computeVertexNormals();
  stamp(color,geo.attributes.position,geo.attributes.normal);
  geo.dispose();
}
function ring(stamp,x,y,steps){
  const n=32,at=(r,z,i)=>{
    const a=i*2*Math.PI/n,q=1+.004*Math.sin(9*a)+.005*Math.cos(13*a+z*17);
    return [x+r*Math.cos(a)*q,y+r*Math.sin(a)*q,z];
  };
  for(let j=1;j<steps.length;j++){
    const [z0,r0]=steps[j-1],[z1,r1,col]=steps[j],t=[];
    for(let k=0;k<n;k++)t.push([at(r0,z0,k),at(r0,z0,k+1),at(r1,z1,k+1),at(r1,z1,k)]);
    mesh(stamp,col,t);
  }
}
function petals(stamp,x,y,z,r,shade,count=9){
  for(let j=0;j<count;j++){
    const phase=j*2*Math.PI/count;
    const at=(q,a,up)=>[x+r*q*Math.cos(phase+a),y+r*q*Math.sin(phase+a),z+up];
    const blade=[at(.26,-.12,-.022),at(.91,.25,-.007),at(.94,.44,-.017),at(.29,.24,-.031)];
    const back=blade.map(([x,y,z])=>[x,y,z-.0034]);
    const outer=[];
    for(let k=0;k<4;k++)outer.push([blade[k],back[k],back[(k+1)%4],blade[(k+1)%4]]);
    mesh(stamp,shade,[blade,[...back].reverse()]);
    mesh(stamp,j%2?steel:black,outer);
  }
}
function motor(k,stamp,x,y,z,r,palette,alt){
  const {shell,trim,accent}=palette;
  ring(stamp,x,y,[[z-.142,r*.54],[z-.133,r*.70,dark],[z-.118,r*.74,trim],
    [z-.100,r*.84,shell],[z-.066,r*.86,shell],[z-.059,r*.96,dark],[z-.028,r*.98,shell],
    [z-.021,r*1.05,trim],[z-.015,r*1.058,steel],[z,r*1.04,trim],[z+.001,r*.89,chrome],
    [z-.008,r*.85,black],[z-.026,r*.80,accent],[z-.041,r*.77,black],
    [z-.084,r*.66,black],[z-.115,.0001,black]]);
  petals(stamp,x,y,z-.009,r*.84,accent,alt?10:8);
  ring(stamp,x,y,[[z-.057,.0001],[z-.051,r*.31,dark],[z-.022,r*.29,trim],[z-.013,r*.23,steel],
    [z-.013,r*.14,black],[z-.036,r*.11,black],[z-.044,.0001,black]]);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,px=x+r*.86*Math.sin(a),py=y+r*.86*Math.cos(a);
    k.shaft(i%2?dark:trim,z-.087,z-.026,r*.118,py,px);
    k.shaft(chrome,z-.037,z-.030,r*.097,py,px);
  }
  return [x,y,z+.001];
}
function plate(k,col,z,y,a,b,w){
  k.p(col,[[z-a,y-b*.67],[z-a*.80,y-b],[z+a*.77,y-b],[z+a,y-b*.63],
    [z+a,y+b*.67],[z+a*.74,y+b],[z-a*.71,y+b],[z-a,y+b*.61]],w);
}
function fastener(k,z,y,r,w){
  k.disc(black,z,y,r*1.21,w);
  k.disc(steel,z,y,r,w+.002);
  k.p(black,[[z-r*.73,y-.001],[z+r*.75,y+.0006],[z+r*.62,y+.002],[z-r*.63,y+.0004]],w+.004);
}
function vent(k,z,y,width,accent,n=5){
  plate(k,black,z,y,.011*n,.012,width);
  for(let i=0;i<n;i++){
    const u=z+.019*(i-(n-1)*.5);
    k.p(dark,[[u-.009,y-.015],[u+.003,y-.011],[u+.009,y+.011],[u-.004,y+.013]],width+.004);
    k.p(accent,[[u-.006,y-.006],[u+.002,y-.005],[u+.007,y+.010],[u+.003,y+.010]],width+.006);
  }
}
function trimLine(k,points,trim){
  k.wire(dark,points,.0048);
  k.wire(trim,points.map(([z,y])=>[z+.0007,y+.002]),.00215);
}
function flange(k,z,y,w,trim){
  plate(k,dark,z,y,.025,.024,w);
  plate(k,trim,z,y+.003,.015,.014,w+.002);
  fastener(k,z,y+.003,.008,w+.006);
}
function skinPanel(k,z,y,w,palette,n){
  const {shell,trim,accent}=palette;
  const outline=[[z-.067,y-.017],[z-.052,y-.026],[z+.041,y-.026],[z+.063,y-.013],
    [z+.065,y+.013],[z+.049,y+.024],[z-.051,y+.025],[z-.066,y+.016]];
  k.p(dark,outline,w);
  k.p(nickel,outline.map(([a,b])=>[z+(a-z)*.92,y+(b-y)*.82]),w+.0015);
  k.p(shell,outline.map(([a,b])=>[z+(a-z)*.86,y+(b-y)*.69]),w+.0032);
  trimLine(k,[[z-.052,y+.013],[z-.031,y+.016],[z+.035,y+.016],[z+.054,y+.011]],trim);
  if(n<5)vent(k,z,y-.003,w+.0047,accent,n);
  else trimLine(k,[[z-.042,y-.009],[z-.031,y-.003],[z+.017,y-.003],[z+.038,y+.009]],accent);
  for(const d of [-.052,.053])fastener(k,z+d,y-.005,.0048,w+.0078);
}
function sideHub(k,stamp,z,y,r,depth,palette,alt){
  k.disc(dark,z,y,r*1.21,depth*2);
  k.disc(palette.trim,z,y,r*1.06,depth*2+.004);
  k.disc(black,z,y,r*.81,depth*2+.006);
  for(const face of [-1,1])for(let i=0;i<(alt?10:8);i++){
    const a=i*2*Math.PI/(alt?10:8),x=face*(depth+.004);
    const at=(scale,angle,dx)=>[x+face*dx,y+scale*r*Math.sin(a+angle),z+scale*r*Math.cos(a+angle)];
    const quad=[at(.22,-.08,.001),at(.72,.19,.004),at(.73,.44,.001),at(.27,.32,0)];
    mesh(stamp,palette.accent,[face<0?quad:quad.reverse()]);
  }
  fastener(k,z,y,r*.20,depth*2+.011);
}
function pipeDetail(k,z,y,r,palette){
  const {accent,trim}=palette;
  railSaddle(k,z-.018,y,r,trim);
  trimLine(k,[[z-.073,y-.013],[z-.052,y-.013],[z-.029,y+.009],[z+.026,y+.009],[z+.051,y-.016]],accent);
  fastener(k,z-.048,y-.010,.0045,r*2+.005);
  fastener(k,z+.027,y+.010,.0045,r*2+.005);
}
function railSaddle(k,z,y,r,trim){
  k.shaft(dark,z-.011,z+.022,r*1.08,y);
  k.shaft(trim,z-.005,z+.012,r*1.10,y);
  k.shaft(dark,z,z+.006,r*1.115,y);
}
function grip(k,alt){
  const {trim}=kit(alt);
  k.p(dark,[[-.089,.071],[-.068,.014],[-.089,-.099],[-.067,-.117],[-.005,-.104],
    [.006,-.086],[.019,-.017],[.071,.005],[.100,.042],[.056,.070]],.041);
  k.p(leather,[[-.055,.017],[-.048,-.012],[-.069,-.097],[-.010,-.097],[.003,-.029],[.008,.014]],.046);
  trimLine(k,[[.010,-.018],[.029,-.031],[.076,-.026],[.091,.021],[.106,.042]],trim);
  k.p(dark,[[.039,.025],[.059,.024],[.055,.005],[.042,-.020],[.035,-.013],[.045,.003]],.022);
  k.p(chrome,[[.041,.018],[.053,.018],[.048,.001],[.040,-.015],[.037,-.011]],.0244);
  fastener(k,.048,.023,.0043,.026);
  for(let i=0;i<11;i++){
    const y=-.015-i*.007,z=-.045-i*.0016;
    k.p(0x30262d,[[z,y],[z+.035,y+.004],[z+.035,y+.006],[z,y+.002]],.047);
  }
  fastener(k,-.025,.003,.0067,.049);
  fastener(k,-.049,-.089,.0063,.049);
}
function shaft(k,end,p){
  k.shaft(dark,-.136,end,.023);
  for(let i=0;i<19;i++){
    const z=-.132+i*.0141;
    k.shaft(i===0?p.trim:leather,z,z+.013,.0258);
  }
  k.shaft(p.trim,.133,.153,.030);
  k.shaft(p.shell,.155,end-.034,.024);
  for(const z of [.190,end-.067])k.shaft(p.trim,z,z+.015,.029);
}
function contrail(k,alt,stamp){
  const p=kit(alt),{shell,trim,accent}=p,z=alt?.424:.356,r=alt?.081:.067;
  k.p(dark,[[-.073,.047],[-.057,.077],[.034,.101],[.112,.095],[.198,.083],
    [.253,.071],[.210,.040],[.121,.031],[.041,.034],[-.037,.024]],.067);
  k.p(shell,[[-.059,.061],[.033,.091],[.137,.085],[.217,.070],[.180,.038],[.069,.046],[-.030,.036]],.072);
  k.shaft(dark,.118,z-.055,r*.56,.075);
  skinPanel(k,.091,.067,.079,p,4);
  const apertures=[motor(k,stamp,0,.079,z,r,p,alt)];
  if(alt){
    k.p(shell,[[.111,.091],[.186,.156],[.285,.196],[.353,.175],[.343,.148],
      [.302,.116],[.235,.102],[.162,.079]],.076);
    k.p(accent,[[.126,.089],[.195,.156],[.290,.193],[.318,.178],[.274,.155],[.213,.124]],.078);
    trimLine(k,[[.079,.038],[.151,.024],[.216,.019],[.274,.029],[.314,.057]],trim);
  }else{
    k.p(shell,[[.044,.091],[.087,.121],[.225,.145],[.273,.132],[.233,.111],[.105,.096]],.063);
    k.p(trim,[[.075,.096],[.121,.119],[.230,.137],[.239,.131],[.209,.117]],.066);
    trimLine(k,[[.126,.035],[.183,.031],[.221,.044],[.247,.055]],trim);
  }
  for(const t of [.141,.193,.229])fastener(k,t,.067,.0054,.082);
  return apertures;
}
function echo(k,alt,stamp){
  const p=kit(alt),{shell,trim,accent}=p,spread=alt?.109:.091,z=alt?.464:.412;
  k.p(dark,[[-.111,.065],[-.084,.088],[.015,.093],[.066,.080],[.129,.097],[.214,.088],
    [.229,.058],[.186,.016],[.090,.023],[.040,.038],[-.040,.027],[-.097,.033]],.077);
  k.p(shell,[[-.101,.064],[-.073,.077],[.016,.085],[.068,.073],[.129,.085],[.185,.074],
    [.160,.034],[.092,.032],[.037,.044],[-.059,.041]],.082);
  plate(k,dark,.036,.132,.025,.042,.0700);
  k.disc(nickel,.038,.165,.0166,.0705);
  k.disc(0x9aab9d,.038,.165,.0125,.0710);
  k.wire(black,[[.038,.165],[.042,.174]],.00155);
  plate(k,shell,.196,.074,.057,.048,spread*2.04);
  plate(k,dark,.216,.073,.032,.032,spread*2.38);
  skinPanel(k,.035,.062,.086,p,5);
  const centers=[];
  for(const side of [-1,1]){
    const x=spread*side;
    k.shaft(dark,.157,z-.045,.043,.077,x);
    k.shaft(trim,.183,.205,.048,.077,x);
    for(const a of [.0,Math.PI*.66,Math.PI*1.34]){
      k.shaft(accent,.211,z-.111,.005,.077+.039*Math.cos(a),x+.037*Math.sin(a));
    }
    centers.push(motor(k,stamp,x,.077,z,alt?.065:.052,p,alt));
    if(!alt)k.shaft(trim,.267,.296,.050,.077,x);
  }
  if(alt)for(const f of [-1,1]){
    const arc=[[.221,.079+f*.038],[.281,.079+f*.089],[.372,.079+f*.099],
      [.438,.079+f*.077],[.454,.079+f*.046],[.419,.079+f*.064],[.353,.079+f*.076],[.276,.079+f*.064]];
    k.p(shell,arc,spread*2.12);
    k.p(trim,[[.281,.079+f*.083],[.373,.079+f*.095],[.428,.079+f*.079],
      [.400,.079+f*.076],[.350,.079+f*.086]],spread*2.135);
  }
  flange(k,.195,.069,spread*2.39,trim);
  trimLine(k,[[.067,.105],[.116,.118],[.160,.133],[.197,.114]],trim);
  return centers;
}
function afterburn(k,alt,stamp){
  const p=kit(alt),{shell,trim,accent}=p,spread=alt?.078:.059,z=alt?.545:.493;
  k.p(dark,[[-.086,.058],[-.069,.080],[.041,.096],[.108,.109],[.225,.116],[.253,.080],
    [.237,.044],[.120,.006],[.068,.024],[-.047,.029]],.085);
  k.p(shell,[[-.070,.061],[.068,.087],[.144,.083],[.214,.099],[.224,.077],
    [.184,.041],[.112,.020],[.062,.037],[-.052,.039]],.088);
  plate(k,dark,.211,.085,.055,.070,.155);
  skinPanel(k,.047,.072,.091,p,5);
  vent(k,-.003,.039,.086,0x756b64,3);
  trimLine(k,[[.018,.106],[.073,.108],[.119,.123],[.196,.123],[.221,.091]],nickel);
  const y=alt?.049:.054,centers=[[-spread,y,z],[0,alt?.162:.142,z-.021],[spread,y,z]];
  if(alt){
    k.p(shell,[[.123,.111],[.171,.161],[.278,.223],[.354,.231],[.303,.181],[.228,.139]],.112);
    k.p(accent,[[.170,.142],[.243,.195],[.347,.227],[.318,.213],[.273,.181],[.223,.149]],.114);
  }else{
    for(const x of [-.037,.037])k.shaft(trim,.135,.265,.018,.116,x);
    trimLine(k,[[.068,.104],[.112,.131],[.151,.142],[.177,.133]],trim);
  }
  return centers.map(([x,u,z])=>{
    k.shaft(dark,.200,z-.042,.049,u,x);
    k.shaft(steel,.251,.272,.053,u,x);
    return motor(k,stamp,x,u,z,alt?.065:.056,p,alt);
  });
}
function foil(k,alt,stamp){
  const p=kit(alt),{shell,trim,accent}=p;
  shaft(k,.238,p);
  flange(k,.208,.008,.076,trim);
  k.loop(dark,.169,.009,alt?.073:.050,.0058);
  sideHub(k,stamp,.199,.007,alt?.034:.025,.039,p,alt);
  const points=alt?[[.220,-.015],[.421,-.002],[.700,.029],[.823,.086],[.873,.166],[.855,.235],
    [.843,.181],[.812,.148],[.769,.106],[.686,.052],[.419,.020],[.220,.014]]:
    [[.216,-.013],[.405,-.007],[.688,.019],[.810,.074],[.834,.132],[.818,.168],
     [.801,.126],[.761,.093],[.685,.043],[.405,.011],[.216,.010]];
  k.p(accent,points,alt?.014:.010);
  k.p(trim,points.map(([z,y])=>[.223+(z-.223)*.91,y*.78]),alt?.015:.011);
  const edge=alt?[[.249,-.010],[.433,.001],[.703,.034],[.824,.090],[.873,.166],[.855,.235],[.854,.181],
    [.860,.166],[.817,.087],[.700,.028],[.433,-.003]]:
    [[.240,-.011],[.404,-.006],[.691,.020],[.813,.075],[.834,.132],[.818,.168],
      [.821,.135],[.805,.074],[.685,.017],[.406,-.010]];
  k.p(chrome,edge,alt?.016:.013);
  plate(k,shell,.232,.005,.046,.020,.049);
  if(alt)trimLine(k,[[.081,.030],[.116,.062],[.151,.071],[.199,.065],[.237,.020]],trim);
  else trimLine(k,[[.091,.035],[.144,.061],[.199,.051],[.226,.019]],trim);
}
function rod(k,alt,stamp){
  const p=kit(alt),{trim,shell,accent}=p,end=alt?.816:.746;
  shaft(k,end,p);
  for(let i=0;i<9;i++){
    const z=.262+i*.049;
    k.shaft(i%2?trim:accent,z,z+.016,.027);
  }
  k.shaft(shell,end-.154,end-.004,.040,.014);
  k.p(trim,[[end-.166,.015],[end-.110,.052],[end-.042,.079],[end+.057,.031],
    [end+.050,-.016],[end-.004,-.038],[end-.105,-.025]],.070);
  motor(k,stamp,0,.019,end+.052,alt?.056:.042,p,alt);
  sideHub(k,stamp,end-.048,.032,alt?.043:.037,.047,p,alt);
  pipeDetail(k,.557,0,.027,p);
  k.p(shell,[[end-.142,.020],[end-.022,.075],[end+.071,.106],[end+.052,.072],[end+.027,.041]],.081);
  k.p(accent,[[end-.111,.026],[end-.010,.072],[end+.052,.096],[end+.025,.065],[end-.022,.051]],.082);
  if(alt)k.p(accent,[[-.235,.010],[-.179,.042],[-.129,.018],[-.129,-.018],[-.193,-.035]],.035);
  else k.shaft(steel,-.157,-.128,.027);
}
function claw(k,alt,stamp){
  const p=kit(alt),{trim,shell,accent}=p;
  shaft(k,.221,p);
  k.p(dark,[[.101,.023],[.152,.057],[.213,.071],[.262,.086],[.343,.072],
    [.370,.046],[.332,.017],[.263,-.006],[.174,.006]],.155);
  k.p(shell,[[.132,.029],[.184,.059],[.280,.073],[.337,.052],[.333,.022],[.259,.007],[.175,.015]],.163);
  motor(k,stamp,0,.053,.314,alt?.068:.052,p,alt);
  sideHub(k,stamp,.249,.051,alt?.047:.040,.085,p,alt);
  for(const i of [-1,0,1]){
    const a=alt?.064:.049,x=i*a,z=.275-.013*Math.abs(i);
    const route=[[x,.064,z],[x+i*.009,.106,z+.097],[x+i*.027,.077,z+.196],
      [x+i*.036,.022,z+.253],[x+i*.041,-.042,z+.305]];
    const blade=route.map(([x,y,z],index)=>{
      const u=[.018,.019,.014,.007,.0001][index],lift=[.017,.016,.012,.007,.0001][index];
      return [[x-u,y,z],[x,y+lift,z],[x+u,y,z],[x,y-lift,z]];
    });
    for(let j=1;j<blade.length;j++)for(let n=0;n<4;n++){
      const m=(n+1)%4;
      mesh(stamp,n===0||n===2?accent:chrome,[[blade[j-1][n],blade[j-1][m],blade[j][m],blade[j][n]]]);
    }
    k.shaft(steel,z-.073,z+.085,.016,.066,x);
  }
  for(const y of [.023,.077])fastener(k,.179,y,.0068,.171);
}
export function jetGear(d,i,gun,k,stamp){
  if(gun){
    grip(k,d.alt);
    return {bores:[contrail,echo,afterburn][i](k,d.alt,stamp),axis:[0,0,1]};
  }
  [foil,rod,claw][i](k,d.alt,stamp);
}
