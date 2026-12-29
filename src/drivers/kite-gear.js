// Major Kite's signature castings, measured from the existing grip sockets.
import {BufferGeometry,Float32BufferAttribute} from 'three';

const gunmetal=0x313742,steel=0x747b87,bright=0x9a9693,black=0x14161b;
const navy=0x383d52,blue=0x366f9f,gold=0xae8242,oxide=0x775131;
const leather=0x40332a,canvas=0x9c9586;
const kit=alt=>({shell:alt?navy:blue,trim:alt?gold:steel,edge:alt?0xbb9865:0x9ba6a9});

function stampQuads(stamp,color,faces){
  const points=[];
  for(const [a,b,c,d] of faces)points.push(...a,...b,...c,...a,...c,...d);
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(points,3));
  geo.computeVertexNormals();
  stamp(color,geo.attributes.position,geo.attributes.normal);
  geo.dispose();
}
function crownBore(stamp,rings,x,y){
  const segments=36,point=(r,z,i)=>{
    const a=2*Math.PI*i/segments,w=1+.006*Math.sin(a*11)+.004*Math.cos(a*19+z*17);
    return [x+r*Math.cos(a)*w,y+r*Math.sin(a)*w,z];
  };
  for(let i=1;i<rings.length;i++){
    const [z,r]=rings[i-1],[zz,rr,color]=rings[i],faces=[];
    for(let j=0;j<segments;j++)faces.push([point(r,z,j),point(r,z,j+1),point(rr,zz,j+1),point(rr,zz,j)]);
    stampQuads(stamp,color,faces);
  }
}
function muzzle(stamp,x,y,z,r,shell,trim,flare=.92){
  crownBore(stamp,[[z-.053,r*.76],[z-.044,r*.86,gunmetal],[z-.021,r*.91,shell],[z-.008,r*flare,trim],
    [z,r*flare,trim],[z+.002,r*.72,bright],[z-.007,r*.66,black],[z-.039,r*.48,black],[z-.054,.0001,0x121118]],
  x,y);
}
function ferrule(k,z,y,r,trim,x=0){
  k.shaft(gunmetal,z-.014,z+.013,r,y,x);
  k.shaft(trim,z-.010,z-.006,r*1.045,y,x);
  k.shaft(black,z-.005,z+.003,r*1.067,y,x);
  k.shaft(trim,z+.004,z+.010,r*1.05,y,x);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,u=x+r*.91*Math.sin(a),v=y+r*.91*Math.cos(a);
    k.shaft(steel,z-.011,z+.012,r*.18,v,u);
  }
}
function gasket(k,z,y,w,shell,n){
  block(k,z,y,.011*n,.013,w,black);
  for(let i=0;i<n;i++){
    const u=z+.019*(i-(n-1)*.5);
    k.p(shell,[[u-.007,y-.011],[u+.006,y-.008],[u+.009,y+.010],[u-.004,y+.011]],w+.004);
  }
}
function rail(k,trim,points,w){
  k.wire(gunmetal,points,w);
  k.wire(trim,points.map(([z,y])=>[z-.002,y+.002]),w*.46);
}
function fastener(k,z,y,r,w){
  k.disc(black,z,y,r*1.17,w);
  k.disc(steel,z,y,r,w+.002);
  k.p(black,[[z-r*.69,y-.001],[z+r*.72,y+.0008],[z+r*.63,y+.0021],[z-r*.62,y+.0006]],w+.004);
}
function block(k,z,y,a,b,w,col){
  k.p(col,[[z-a,y-b*.58],[z-a*.8,y-b],[z+a*.79,y-b],[z+a,y-b*.66],
    [z+a,y+b*.62],[z+a*.78,y+b],[z-a*.73,y+b],[z-a,y+b*.59]],w);
}
function vane(k,col,edge,pts,w){
  k.p(col,pts,w);
  const z=pts.reduce((s,p)=>s+p[0],0)/pts.length,y=pts.reduce((s,p)=>s+p[1],0)/pts.length;
  k.p(edge,pts.map(([u,v])=>[z+(u-z)*.85,y+(v-y)*.48]),w+.0014);
}
function mark(k,z,y,w,trim,s=1){
  for(const q of [-1,1]){
    vane(k,trim,gold,[[z,y-.006*s],[z+q*.061*s,y+.028*s],[z+q*.037*s,y+.009*s],
      [z+q*.017*s,y-.013*s],[z+q*.005*s,y-.019*s]],w);
  }
}
function gunGrip(k,alt){
  k.p(gunmetal,[[-.091,.047],[-.067,.011],[-.085,-.097],[-.062,-.116],[-.003,-.105],
    [.010,-.087],[.018,-.020],[.036,.005],[.078,.011],[.092,.042],[.062,.052]],.041);
  k.p(leather,[[-.054,.018],[-.050,-.016],[-.070,-.098],[-.015,-.101],[.002,-.025],[.006,.013]],.046);
  k.wire(alt?oxide:gunmetal,[[.011,-.019],[.027,-.032],[.071,-.027],[.083,.012],[.095,.041]],.0048);
  k.wire(steel,[[.039,.033],[.043,.003],[.048,-.016]],.0030);
  for(let i=0;i<10;i++){
    const y=-.020-i*.0072,z=-.046-i*.0018;
    k.p(0x2c2423,[[z,y],[z+.036,y+.004],[z+.036,y+.006],[z,y+.002]],.047);
  }
  fastener(k,-.028,.002,.0069,.049);
  fastener(k,-.053,-.086,.0069,.049);
}
function stem(k,alt,reach){
  const {trim,shell}=kit(alt);
  k.shaft(gunmetal,-.135,reach,.023);
  for(let i=0;i<20;i++){
    const z=-.132+i*.0138;
    k.shaft(i===0?trim:leather,z,z+.0134,.026);
  }
  k.shaft(trim,.139,.157,.029);
  k.shaft(shell,.155,reach-.037,.0238);
  k.shaft(trim,reach-.065,reach-.034,.028);
}
function dial(k,alt){
  const {trim,shell}=kit(alt);
  block(k,.038,.128,.025,.043,.070,gunmetal);
  k.disc(shell,.038,.165,.017,.0667);
  k.disc(trim,.038,.165,.015,.0706);
  k.disc(canvas,.038,.165,.0122,.0709);
  k.wire(gunmetal,[[.038,.165],[.034,.174]],.0016);
  k.disc(black,.038,.165,.003,.0724);
  rail(k,trim,[[-.007,.099],[.009,.109],[.017,.133],[.028,.153]],.0037);
  for(const z of [.021,.054])fastener(k,z,.145,.0037,.074);
}
function gust(k,alt,stamp){
  const {shell,trim,edge}=kit(alt);
  block(k,.074,.060,.160,.035,.070,gunmetal);
  const fairing=[[-.055,.057],[.009,.079],[.112,.094],[.243,.116],[.337,.108],
    [.382,.075],[.256,.053],[.161,.029],[.021,.026]];
  vane(k,shell,gunmetal,fairing,.075);
  k.shaft(gunmetal,.137,.364,.040,.065);
  muzzle(stamp,0,.064,.380,.053,shell,trim);
  ferrule(k,.343,.064,.045,trim);
  gasket(k,.173,.049,.079,shell,4);
  rail(k,trim,[[.065,.035],[.116,.035],[.155,.027],[.208,.027],[.235,.050]],.0042);
  for(const z of [.152,.187,.220]){
    block(k,z,.049,.016,.004,.079,black);
    fastener(k,z+.003,.075,.0046,.081);
  }
  if(alt){
    vane(k,gunmetal,trim,[[.133,.086],[.201,.155],[.356,.172],[.319,.133],[.265,.106],[.211,.092]],.082);
    vane(k,trim,oxide,[[.258,.060],[.282,.021],[.348,.017],[.388,.033],[.398,.071],[.362,.052]],.083);
    vane(k,trim,bright,[[.302,.109],[.336,.143],[.382,.142],[.420,.107],[.408,.078],[.394,.104]],.079);
  }else{
    vane(k,gunmetal,edge,[[.044,.090],[.073,.119],[.250,.138],[.289,.117],[.186,.104],[.076,.086]],.052);
    block(k,.288,.109,.035,.010,.065,shell);
    vane(k,shell,edge,[[.262,.105],[.315,.132],[.365,.127],[.403,.104],[.393,.085],[.369,.104]],.062);
  }
  mark(k,.082,.062,.081,trim,.65);
}
function choir(k,alt,stamp){
  const {shell,trim,edge}=kit(alt);
  block(k,.041,.061,.183,.050,.076,gunmetal);
  block(k,-.042,.066,.087,.043,.079,shell);
  const yy=alt?[.030,.123]:[.050,.133];
  for(const [i,y] of yy.entries()){
    const z=alt?[.550,.514][i]:.483;
    k.shaft(gunmetal,.155,z-.013,.034,y);
    k.shaft(shell,.197,z-.046,.035,y);
    for(const r of [.248,.338,z-.066])ferrule(k,r,y,.039,trim);
    muzzle(stamp,0,y,z,.046,shell,trim);
  }
  block(k,.191,.088,.043,.059,.086,gunmetal);
  const start=alt?.247:.223,tail=alt?.468:.414;
  const truss=[[start,yy[0]],[start,yy[1]],[tail,yy[1]],[tail,yy[0]],[start,yy[0]]];
  rail(k,trim,truss,.0058);
  rail(k,trim,[[start,yy[0]],[(start+tail)*.5,yy[1]],[tail,yy[0]]],.0061);
  gasket(k,.110,.045,.086,shell,5);
  if(alt){
    vane(k,shell,trim,[[-.203,.079],[-.153,.115],[-.067,.163],[-.078,.126],[-.096,.059],[-.180,.045]],.076);
    vane(k,gunmetal,trim,[[.103,.107],[.117,.169],[.209,.165],[.243,.120],[.247,.100],[.159,.094]],.084);
  }else{
    vane(k,gunmetal,edge,[[-.145,.053],[-.112,.068],[-.088,.133],[.010,.139],[-.015,.111],[-.058,.064]],.073);
    block(k,.297,.079,.021,.044,.063,gunmetal);
  }
  dial(k,alt);
  mark(k,.076,.066,.085,trim,.75);
  for(const z of [-.078,.145,.205])fastener(k,z,.043,.006,.089);
}
function dive(k,alt,stamp){
  const {shell,trim,edge}=kit(alt);
  block(k,.077,.060,.161,.038,.059,gunmetal);
  block(k,.058,.063,.125,.026,.069,shell);
  block(k,.211,.091,.076,.063,.091,gunmetal);
  const lower=alt?.059:.042;
  const bells=[[-lower,.056,.522],[lower,.056,.522],[0,.137,alt?.554:.452]];
  for(const [x,y,z] of bells){
    const radius=alt?.065:.054;
    k.shaft(gunmetal,.197,z-.035,radius*.76,y,x);
    for(const at of [.276,.324,z-.052])ferrule(k,at,y,radius*.83,trim,x);
    for(const t of [-.45,0,.45])k.shaft(trim,.324,z-.054,.0038,y-radius*.72,x+t*radius);
    muzzle(stamp,x,y,z,radius,shell,trim,1.07);
  }
  if(alt){
    vane(k,gunmetal,trim,[[.017,.090],[.103,.149],[.128,.192],[.158,.207],[.154,.147],[.210,.114]],.075);
    vane(k,shell,edge,[[.010,.034],[.092,.028],[.214,.005],[.245,.058],[.127,.080],[.025,.061]],.086);
  }else{
    vane(k,gunmetal,edge,[[.052,.102],[.102,.140],[.192,.154],[.242,.146],[.211,.126],[.096,.111]],.061);
    for(const z of [.229,.369])block(k,z,.089,.019,.065,.086,gunmetal);
  }
  mark(k,.056,.062,.074,trim,.72);
}
function claw(stamp,x,side,base,reach,col,edge){
  const station=[
    [.00,.00,.007,.032],[.22,.026,.014,.032],[.46,.027,.017,.023],
    [.72,-.025,.012,.014],[.93,-.099,.005,.006],[1,-.137,.0008,.001]
  ];
  const corners=station.map(([t,l,w,h])=>{
    const zz=base+t*reach,y=.063+l*(side===0?1:.93),xx=x+side*t*.034;
    return [[xx-w,y,zz],[xx,y+h,zz],[xx+w,y,zz],[xx,y-h*.71,zz]];
  });
  for(let i=1;i<corners.length;i++)for(let j=0;j<4;j++){
    const a=corners[i-1],b=corners[i],l=(j+1)%4;
    stampQuads(stamp,j===1||j===3?edge:col,[[a[j],a[l],b[l],b[j]]]);
  }
}
function talon(k,alt,stamp){
  const {shell,trim,edge}=kit(alt);
  stem(k,alt,.228);
  block(k,.185,.034,.077,.052,.110,gunmetal);
  block(k,.212,.045,.052,.039,.121,shell);
  for(const s of [-1,0,1]){
    const z=.202-.011*Math.abs(s),x=s*(alt?.048:.036);
    k.shaft(gunmetal,z-.063,z+.077,.022,.047,x);
    ferrule(k,z+.031,.047,.022,trim,x);
    k.shaft(steel,z+.05,z+.106,.017,.060,x);
    claw(stamp,x,s,z+.021,alt?.31-.036*Math.abs(s):.253-.055*Math.abs(s),trim,edge);
  }
  fastener(k,.195,.048,.018,.122);
  if(alt)vane(k,gunmetal,gold,[[.059,.037],[.119,.091],[.251,.111],[.289,.094],[.226,.072],[.125,.058]],.079);
  else block(k,.107,.034,.028,.038,.071,steel);
}
function wingSpar(k,alt){
  const {shell,trim,edge}=kit(alt);
  stem(k,alt,.778);
  const peak=alt?.927:.837;
  const upper=[[.466,.009],[.539,.079],[.653,.146],[peak,.195],[.829,.144],[.753,.085],[.738,.012]];
  const lower=alt?[[.542,-.004],[.635,-.092],[.731,-.131],[.865,-.140],[.826,-.083],[.777,-.005]]
    :[[.611,-.004],[.638,-.070],[.773,-.108],[.806,-.075],[.714,-.004]];
  vane(k,trim,shell,upper,alt?.023:.019);
  vane(k,trim,shell,lower,.021);
  k.p(edge,[[.465,.009],[.532,.062],[.777,.139],[.862,.146],[.737,.069],[.610,.008]],.022);
  block(k,.714,.008,.102,.035,.077,gunmetal);
  block(k,.698,.008,.073,.024,.081,shell);
  for(const z of [.657,.708,.771])fastener(k,z,.006,.006,.083);
  if(alt){
    k.p(gold,[[.751,.023],[.911,.022],[.960,.002],[.906,-.017],[.754,-.016]],.034);
    k.p(trim,[[-.214,.00],[-.172,.030],[-.127,.017],[-.127,-.016],[-.175,-.025]],.044);
  }else{
    k.shaft(steel,.761,.829,.027,.006);
    vane(k,gunmetal,edge,[[.799,.025],[.863,.026],[.934,.004],[.862,-.021],[.799,-.014]],.027);
  }
  for(const z of [.284,.507,.618])ferrule(k,z,0,.028,trim);
}
function airBrake(k,alt){
  const {shell,trim,edge}=kit(alt);
  const hinge=.266,count=alt?7:5;
  stem(k,alt,hinge+.022);
  block(k,hinge,.021,.061,.053,.080,gunmetal);
  const angle=i=>(alt?-.30:-.13)+i*(alt?1.93:1.58)/count;
  const radius=i=>(alt?.399:.355)+.058*Math.sin(Math.PI*i/count)-.020*(i%3);
  const edgeAt=(i,r)=>[hinge+r*Math.cos(angle(i)),.021+r*Math.sin(angle(i))];
  for(let i=0;i<count;i++){
    const outerA=edgeAt(i,radius(i)),outerB=edgeAt(i+1,radius(i+1));
    const innerA=edgeAt(i,.058),innerB=edgeAt(i+1,.058);
    k.p(shell,[innerA,outerA,outerB,innerB],(alt?.006:.011)+i*.0014);
    k.p(i%2?canvas:steel,[edgeAt(i,radius(i)*.72),edgeAt(i,radius(i)*.87),
      edgeAt(i+1,radius(i+1)*.88),edgeAt(i+1,radius(i+1)*.71)],.026);
    k.wire(gunmetal,[innerA,outerA],.0069);
    k.wire(trim,[outerA,outerB],.0059);
    fastener(k,outerA[0],outerA[1],.005,.025);
    const spring=edgeAt(i,.103),pin=edgeAt(i,.147);
    rail(k,edge,[innerA,spring,pin],.0054);
    fastener(k,pin[0],pin[1],.0046,.025);
  }
  k.wire(edge,[edgeAt(count,.053),edgeAt(count,radius(count))],.007);
  k.disc(trim,hinge,.021,alt?.049:.041,.087);
  k.disc(gunmetal,hinge,.021,.027,.090);
  fastener(k,hinge,.021,.015,.095);
}
export function kiteGear(d,i,gun,k,stamp){
  if(gun){
    gunGrip(k,d.alt);
    [gust,choir,dive][i](k,d.alt,stamp);
  }else [talon,wingSpar,airBrake][i](k,d.alt,stamp);
}
