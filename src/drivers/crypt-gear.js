// Tombhaul's ring equipment. All six roots stay at the stock hand socket.
import {BufferGeometry,Float32BufferAttribute} from 'three';

const leather=0x3e2d29,blued=0x33343c,steel=0x727375,black=0x232225,mud=0x705a44;
const brass=0x8f7147,bone=0xa48e70,deep=0x492b48,plum=0x713d85,oxblood=0x603731;
const colours=alt=>({coat:alt?oxblood:deep,mark:alt?brass:plum,trim:alt?bone:steel});

function surface(stamp,col,quads){
  const points=[];
  for(const [a,b,c,d] of quads)points.push(...a,...b,...c,...a,...c,...d);
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(points,3));
  geo.computeVertexNormals();
  stamp(col,geo.attributes.position,geo.attributes.normal);
  geo.dispose();
}
function turn(stamp,rings,place){
  const samples=32;
  const point=(i,r,h)=>{
    const a=i*2*Math.PI/samples,wear=1+.007*Math.sin(a*11)+.006*Math.cos(a*17+h*13);
    return place(r*Math.cos(a)*wear,r*Math.sin(a)*wear,h);
  };
  for(let i=1;i<rings.length;i++){
    const [h0,r0]=rings[i-1],[h1,r1,color]=rings[i],quads=[];
    for(let j=0;j<samples;j++)quads.push([point(j,r0,h0),point(j+1,r0,h0),point(j+1,r1,h1),point(j,r1,h1)]);
    surface(stamp,color,quads);
  }
}
function mouth(stamp,z,y,r,trim){
  turn(stamp,[[z-.040,r*.87],[z-.031,r,blued],[z-.012,r,trim],[z,r*.91,trim],
    [z+.001,r*.64,steel],[z-.009,r*.61,black],[z-.040,r*.56,0x111013],[z-.048,.0001,0x0e0d10]],
  (x,up,h)=>[x,y+up,h]);
}

function bolt(k,y,z,w,r=.008){
  k.disc(black,z,y,r*1.25,w);
  k.disc(steel,z,y,r,w+.003);
  k.p(black,[[z-r*.75,y-.001],[z+r*.72,y+.0005],[z+r*.72,y+.002],[z-r*.75,y+.0007]],w+.005);
}
function block(k,col,z,y,a,b,w){
  k.p(col,[[z-a,y-b*.68],[z-a*.80,y-b],[z+a*.81,y-b],[z+a,y-b*.64],
    [z+a,y+b*.70],[z+a*.72,y+b],[z-a*.71,y+b],[z-a,y+b*.70]],w);
}
function saddle(k,z,y,w,trim){
  k.p(blued,[[z-.037,y],[z-.027,y+.022],[z-.009,y+.037],[z+.012,y+.034],
    [z+.033,y+.013],[z+.038,y]],w);
  k.p(trim,[[z-.027,y+.005],[z-.018,y+.018],[z+.016,y+.020],[z+.026,y+.005]],w+.004);
  bolt(k,y+.009,z,w+.006,.0063);
}
function seam(k,z,y,width,a=.081){
  k.p(black,[[z-width,y],[z-width*.68,y+.004],[z+width*.77,y+.004],[z+width,y],[z+width*.4,y-.001]],a);
  k.p(0x777477,[[z-width*.68,y+.004],[z+width*.79,y+.004],[z+width*.71,y+.006],[z-width*.65,y+.006]],a+.001);
}
function skullStamp(k,z,y,s,w,col){
  const skull=[[-.051,.024],[-.033,.049],[.032,.050],[.051,.025],[.046,-.005],[.024,-.017],
    [.018,-.039],[.009,-.033],[.003,-.045],[-.006,-.033],[-.016,-.040],[-.023,-.016],[-.046,-.009]];
  k.p(col,skull.map(([u,v])=>[z+u*s,y+v*s]),w);
  for(const side of [-1,1]){
    const u=z+side*.023*s,v=y+.009*s;
    k.p(black,[[u-.012*s,v+.003*s],[u+.010*s,v+.009*s],[u+.012*s,v-.007*s],[u-.008*s,v-.010*s]],w+.002);
  }
  k.p(black,[[z-.004*s,y-.002*s],[z+.006*s,y-.016*s],[z-.006*s,y-.016*s]],w+.003);
}
function stockGrip(k,alt){
  // The visible slabs and guard leave the same space for the hand as the base armory.
  k.p(blued,[[-.076,.061],[-.054,.015],[-.069,-.068],[-.084,-.105],[-.071,-.118],
    [-.003,-.106],[.002,-.094],[.018,-.017],[.034,.004],[.069,.008],[.083,.036],[.049,.064]],.041);
  k.p(leather,[[-.055,.019],[-.045,-.009],[-.069,-.102],[-.009,-.096],
    [.003,-.024],[.006,.012]],.046);
  k.wire(blued,[[.009,-.023],[.055,-.027],[.077,-.016],[.090,.034]],.0049);
  k.wire(steel,[[.046,.032],[.038,.006],[.045,-.010]],.0038);
  for(let i=0;i<10;i++){
    const y=-.016-i*.0076,z=-.043-i*.002;
    k.p(alt?0x483327:0x322823,[[z,y],[z+.031,y+.004],[z+.031,y+.0067],[z,y+.0024]],.047);
  }
  bolt(k,-.006,-.023,.049,.0055);
  bolt(k,-.088,-.043,.049,.0055);
}
function shroud(k,start,end,y,r,coat,trim){
  k.shaft(blued,start,end-.029,r,y);
  k.shaft(coat,start+.021,end-.046,r*.96,y);
  k.shaft(trim,start+.005,start+.023,r*1.06,y);
}
function pop(k,alt,stamp){
  const {coat,trim}=colours(alt);
  block(k,blued,.068,.063,.145,.035,.074);
  block(k,coat,.077,.066,.108,.026,.077);
  shroud(k,.140,.340,.070,.043,coat,trim);
  mouth(stamp,.343,.071,.071,trim);
  saddle(k,-.019,.092,.047,steel);
  saddle(k,.230,.111,.048,trim);
  for(const z of [.114,.154,.198])seam(k,z,.049,.022,.085);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,y=.071+.055*Math.cos(a),x=.055*Math.sin(a);
    k.shaft(alt?bone:0x54535a,.286,.325,.013,y,x);
    k.shaft(blued,.319,.330,.007,y,x);
  }
  skullStamp(k,.077,.062,.48,.081,alt?bone:brass);
  for(const z of [-.021,.151,.198])bolt(k,.055,z,.085,.006);
}
function shower(k,alt,stamp){
  const {coat,mark,trim}=colours(alt);
  block(k,blued,.046,.056,.166,.053,.078);
  block(k,coat,-.012,.064,.106,.038,.084);
  block(k,leather,-.192,.070,.087,.041,.065);
  block(k,blued,-.255,.072,.024,.034,.076);
  block(k,coat,-.174,.073,.058,.026,.068);
  saddle(k,-.102,.115,.077,trim);
  for(const z of [-.224,-.175,-.109])seam(k,z,.057,.021,.072);
  for(const y of [.047,.132]){
    shroud(k,.164,.542,y,.031,coat,trim);
    for(const z of [.213,.283,.351,.419]){
      k.shaft(trim,z,z+.018,.036,y);
      k.shaft(blued,z+.007,z+.012,.0372,y);
    }
    mouth(stamp,.548,y,.036,trim);
  }
  block(k,coat,.121,.141,.088,.037,.065);
  k.wire(mark,[[.059,.178],[.081,.195],[.177,.193],[.219,.177],[.258,.133]],.008);
  for(const z of [-.083,.098,.181])bolt(k,.046,z,.087,.0065);
  for(const z of [.091,.168])bolt(k,.14,z,.071,.0065);
  skullStamp(k,.020,.071,.56,.089,alt?bone:brass);
}
function air(k,alt,stamp){
  const {coat,mark,trim}=colours(alt);
  block(k,blued,.087,.061,.164,.035,.077);
  block(k,coat,.074,.061,.128,.028,.084);
  k.shaft(blued,.167,.465,.056,.090);
  k.shaft(deep,.212,.464,.060,.090);
  for(const z of [.211,.313,.411,.471]){
    k.shaft(mark,z-.007,z+.027,.069,.090);
    k.shaft(trim,z,z+.017,.076,.090);
    k.shaft(black,z+.008,z+.014,.077,.090);
    for(const x of [-.056,.056])k.shaft(blued,z-.022,z+.043,.011,.064,x);
  }
  mouth(stamp,.501,.090,.071,alt?0x80726d:0x74617e);
  saddle(k,.057,.092,.054,trim);
  saddle(k,.302,.134,.069,trim);
  k.wire(blued,[[.057,.127],[.093,.161],[.198,.168],[.265,.167],[.302,.160]],.008);
  for(const z of [.097,.140,.201])seam(k,z,.064,.018,.085);
  for(const z of [-.058,.141,.202])bolt(k,.053,z,.086,.0065);
}
function handle(k,alt,end){
  k.shaft(blued,-.136,end,.024);
  for(let i=0;i<19;i++){
    const z=-.132+i*.0141;
    k.shaft(i===0?(alt?bone:steel):leather,z,z+.0128,.026);
  }
  k.shaft(steel,.121,.142,.034);
  k.shaft(black,.139,.158,.029);
  k.shaft(alt?oxblood:deep,.158,end-.046,.023);
  for(const z of [.179,end-.073])k.shaft(brass,z,z+.018,.029);
}
function tread(stamp,z,r,center,side,shade){
  const arc=(x,h,o)=>[x,(h+r)*Math.sin(center+o),z+(h+r)*Math.cos(center+o)];
  const p=[arc(side*.008,0,-.14),arc(side*.072,0,-.23),arc(side*.074,0,-.026),arc(side*.007,0,.071),
    arc(side*.013,.013,-.116),arc(side*.067,.016,-.197),arc(side*.063,.011,-.052),arc(side*.017,.012,.046)];
  const f=[[0,4,5,1],[1,5,6,2],[2,6,7,3],[0,3,7,4],[4,7,6,5],[0,1,2,3]];
  surface(stamp,shade,f.map(q=>(side<0?q.slice().reverse():q).map(i=>p[i])));
}
function maul(k,alt,stamp){
  handle(k,alt,.553);
  const center=.565;
  turn(stamp,[[-.084,.089],[-.082,.128,black],[-.074,.149,0x3f3a39],[-.062,.163,0x282527],
    [-.025,.169,black],[.024,.169,black],[.060,.163,black],[.076,.148,0x2b2726],
    [.082,.130,0x373333],[.083,.11,black]],(u,v,x)=>[x,u,center+v]);
  k.disc(blued,center,0,.119,.164);
  k.disc(alt?bone:steel,center,0,.096,.177);
  k.disc(black,center,0,.069,.184);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    tread(stamp,center,.164,a,-1,j%4===0?mud:0x3a3738);
    tread(stamp,center,.164,a+.16,1,j%5===0?mud:0x343133);
    if(j%2===0)bolt(k,.105*Math.sin(a),center+.105*Math.cos(a),.170,.010);
  }
  skullStamp(k,center,0,.86,.188,alt?bone:brass);
}
function club(k,alt){
  handle(k,alt,.835);
  k.shaft(0x514338,.277,.865,.038);
  for(let i=0;i<8;i++){
    const z=.359+i*.060,w=.029+.0042*i;
    const trim=alt?bone:0x6a5142;
    k.shaft(trim,z,z+.040,w+.017);
    k.shaft(blued,z+.026,z+.034,w+.021);
    for(const x of [-1,1])k.shaft(alt?bone:0x735e4f,z-.019,z+.041,.015,.004,x*w*.96);
    seam(k,z+.025,.014,.019,w*2+.014);
    for(const y of [-w,w])bolt(k,y,z+.021,w*2+.045,.008);
  }
  block(k,alt?bone:steel,.847,.002,.102,.072,.121);
  block(k,alt?oxblood:deep,.867,0,.073,.055,.128);
  skullStamp(k,.866,-.002,.83,.132,alt?bone:brass);
  k.shaft(black,.906,.949,.048);
  k.shaft(brass,.934,.955,.047);
}
function bell(k,alt,stamp){
  handle(k,alt,.610);
  const z=.639;
  block(k,blued,z,0,.069,.047,.112);
  skullStamp(k,z,.005,.70,.118,alt?bone:steel);
  for(const s of [-1,1]){
    turn(stamp,[[.032,.041],[.054,.055,steel],[.069,.061,0x7d633d],[.089,.062,brass],
      [.116,.073,brass],[.145,.085,0x9f8150],[.167,.101,brass],[.182,.107,0x8e754e],
      [.187,.100,brass],[.185,.087,0x5f4934],[.166,.075,0x392f27],[.086,.036,black],[.073,.0001,black]],
    (x,u,h)=>[x,s*h,z-s*u]);
    k.wire(alt?bone:0xa2895f,[[z-.063,s*.115],[z-.040,s*.121],[z+.033,s*.121],[z+.064,s*.116]],.0049);
    bolt(k,s*.079,z,.067,.007);
    k.sphere(alt?bone:steel,z,s*.191,.023);
  }
}

// Bone Crusher fittings bed into the original shells ahead of the shared hand sockets.
function jawGuard(k){
  k.p(blued,[[.155,.063],[.192,-.007],[.271,-.030],[.342,-.014],[.366,.033],
    [.336,.055],[.303,.019],[.239,.021],[.206,.071]],.117);
  k.p(bone,[[.183,.031],[.207,.003],[.248,-.015],[.293,-.019],[.340,-.007],
    [.352,.025],[.330,.016],[.300,-.001],[.242,.001],[.207,.029]],.121);
  for(const [z,y] of [[.205,.020],[.265,-.009],[.326,.000]])bolt(k,y,z,.125,.005);
}
function coffinStock(k){
  k.p(blued,[[-.297,.086],[-.285,.122],[-.246,.136],[-.183,.119],[-.157,.092],
    [-.190,.061],[-.228,.023],[-.274,.021],[-.302,.043]],.084);
  k.p(bone,[[-.290,.085],[-.277,.114],[-.247,.124],[-.189,.112],[-.170,.093],
    [-.208,.064],[-.245,.035],[-.275,.033],[-.290,.049]],.090);
  k.p(oxblood,[[-.275,.079],[-.260,.105],[-.234,.106],[-.198,.094],
    [-.235,.058],[-.269,.046]],.094);
  for(const [z,y] of [[-.276,.101],[-.213,.106],[-.260,.053]])bolt(k,y,z,.100,.006);
}
function spineCage(k){
  for(const z of [.230,.286,.342,.398]){
    k.p(blued,[[z-.027,.100],[z-.031,.139],[z-.012,.178],[z+.017,.173],[z+.022,.132],[z+.017,.093]],.111);
    k.p(bone,[[z-.022,.114],[z-.020,.144],[z-.009,.170],[z+.011,.164],[z+.014,.131],[z+.009,.109]],.114);
    k.p(brass,[[z-.015,.141],[z-.007,.163],[z+.007,.161],[z+.007,.151]],.118);
    bolt(k,.123,z-.005,.120,.006);
  }
}
function hubCleats(k){
  const center=.565;
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3+.28,cs=Math.cos(a),sn=Math.sin(a);
    const points=profile=>profile.map(([u,v])=>[center+u*cs-v*sn,u*sn+v*cs]);
    k.p(blued,points([[.051,-.021],[.115,-.025],[.152,-.015],[.152,.015],[.115,.025],[.051,.019]]),.189);
    k.p(bone,points([[.087,-.014],[.123,-.018],[.147,-.009],[.144,.009],[.117,.016],[.087,.013]]),.196);
    bolt(k,.133*sn,center+.133*cs,.200,.006);
  }
}
function ossuaryCrown(k){
  for(const side of [-1,1]){
    const shape=pts=>pts.map(([z,y])=>[z,y*side]);
    k.p(blued,shape([[.754,.031],[.773,.075],[.797,.101],[.855,.118],
      [.899,.104],[.918,.084],[.933,.041],[.882,.027]]),.139);
    k.p(bone,shape([[.771,.052],[.799,.088],[.855,.103],[.893,.091],
      [.908,.072],[.898,.051],[.858,.054],[.817,.049]]),.144);
    for(const [z,y] of [[.801,.064],[.851,.081],[.893,.068]])bolt(k,side*y,z,.150,.008);
  }
}
function bellYoke(k){
  for(const side of [-1,1]){
    const contour=[[.561,0],[.568,.048],[.552,.079],[.539,.125],[.562,.151],
      [.586,.140],[.578,.113],[.588,.074],[.615,.026]].map(([z,y])=>[z,side*y]);
    k.p(blued,contour,.122);
    k.wire(bone,[[.567,side*.038],[.567,side*.084],[.555,side*.124],[.565,side*.143]],.011);
    for(const [z,y] of [[.591,.040],[.564,.094],[.553,.127]])bolt(k,side*y,z,.129,.006);
  }
}
export function cryptGear(d,i,gun,k,stamp){
  if(gun){
    stockGrip(k,d.alt);
    [pop,shower,air][i](k,d.alt,stamp);
  }else [maul,club,bell][i](k,d.alt,stamp);
  if(d.alt)(gun?[jawGuard,coffinStock,spineCage]:[hubCleats,ossuaryCrown,bellYoke])[i](k);
}
