// Wooster Street, 237. Booth rows, the offset service window and the lights follow the original
// dining room in Eater's 2014 photo and the New Haven Register's reopening and 2020 delivery photos.
// Footprint based on assessor sketch 10752. Booth pitches and sight lines are photo estimates.
const black=0x251d1b,oak=0x733f26,vinyl=0x8a4827,welt=0xc47940,brass=0xce9a50;
const cream=0xfff4cc,enamel=0xf5f0dd,steel=0xa9a7a0,crimson=0xb72b22;
const tau=Math.PI*2;
function shade({post,quad,H},u,v,drop){
  const b=H-drop;
  post(u,v,.089,.111,H-.052,H,black,8);
  post(u,v,.009,.009,b+.218,H-.041,black,5);
  // Scalloped, leaded milk glass with a flared crown and a striped upper band.
  const pt=(i,r,y)=>[u+r*Math.cos(tau*i/24),b+y,v+r*Math.sin(tau*i/24)];
  const band=(i,j,r,R,h,k,color)=>quad([pt(i,r,h),pt(j,r,h),pt(j,R,k),pt(i,R,k)],color);
  for(let i=0;i<24;i++){
    const y=i=>.036-.047*Math.sin(Math.PI*(i%3)/3);
    const tile=i%3===1?0xf3a34b:i%3===2?0x467451:crimson;
    quad([pt(i,.291,y(i)),pt(i+1,.291,y(i+1)),pt(i+1,.275,.075),pt(i,.275,.075)],cream);
    band(i,i+1,.275,.224,.075,.127,tile);
    band(i,i+1,.224,.118,.127,.197,0xffd786);
    if(i%3)continue;
    band(i,i+3,.118,.139,.197,.26,i%2?crimson:cream);
    band(i-.052,i+.052,.294,.121,.035,.2,black);
    band(i-.052,i+.052,.121,.143,.199,.265,black);
  }
  post(u,v,.265,.263,.021+b,.028+b,0xffffde,12);
  post(u,v,.145,.141,.251+b,.264+b,black,8);
}
function pie({post,box},u,v){
  post(u,v,.255,.29,.77,.794,steel,12);
  post(u,v,.26,.248,.794,.821,0xbd6d32,13);
  post(u,v,.221,.228,.821,.826,0xb33320,13);
  for(let i=0;i<19;i++){
    const a=i*2.41,r=Math.sqrt(i)*.045,x=u+Math.cos(a)*r,z=v+Math.sin(a)*r;
    post(x,z,.051,.047,.826,.831,i%4===1?0xd98731:0xffda8d,5);
    if(i%4===0)box(x,z,.032,.053,.832,.834,0x5e702d,false,a);
  }
}
function booth(r,u,v,index){
  const {box,post,solid}=r;
  // Broad bench frames under padded caramel vinyl. Side piping is visible from the aisle.
  for(const s of [-1,1]){
    const t=v+s*.661;
    box(u,t,1.694,.445,.063,.359,black);
    box(u,t,1.772,.463,.292,.378,oak);
    box(u,t,1.746,.456,.375,.46,vinyl);
    box(u,t-s*.23,1.708,.012,.409,.425,welt);
    box(u,v+s*.824,1.773,.134,.345,1.031,black);
    box(u,v+s*.77,1.715,.157,.443,1.01,vinyl);
    box(u,v+s*.745,1.676,.077,.996,1.022,welt);
    for(const d of [-1,1])box(u+d*.846,v+s*.714,.019,.043,.495,.965,welt);
    post(u+s*.484,v,.053,.04,.015,.713,black,6);
    solid(u,t,1.77,.467,0,1.023);
  }
  box(u,v,1.622,.759,.686,.739,oak,true);
  box(u,v,1.636,.766,.735,.763,black);
  box(u,v,1.593,.714,.76,.77,0x99613b);
  const x=u+(u>2?.629:-.629);
  // Seasoning jars, folded napkins and stainless dispensers.
  box(x,v,.14,.11,.77,.915,steel);
  box(x,v,.122,.034,.915,.95,enamel);
  for(const s of [-1,1]){
    post(x,v+s*.117,.04,.037,.77,.876,s>0?0x8b4027:cream,6);
    post(x,v+s*.117,.039,.031,.876,.901,steel,6);
  }
  if(index%3===1)pie(r,u,v);
}
function paneling(r){
  const {box,post,quad,H,D,L,R}=r;
  for(const [s,x] of [[1,L],[-1,R]]){
    for(let i=0;i<15;i++){
      const v=(i+.5)*D/15;
      box(x+s*.026,v,.055,D/15-.009,.021,H-.018,[0xa46234,0x995b31,0x9f6237,0xa26639][i%4]);
    }
    box(x+s*.04,D/2,.079,D,.021,.151,oak);
    box(x+s*.04,D/2,.086,D,H-.058,H,black);
    // Assorted dark frames with sepia storefront studies and small newspaper columns.
    for(let j=0;j<9;j++){
      const v=1.12+.81*j,h=1.59+.156*Math.cos(j*2.57+s),w=j%3?.439:.676,b=j%2?.548:.438;
      const p=(a,y,t)=>[x+s*t,h+y,v+a];
      const patch=(a,y,w,b,t,c)=>quad([p(a,y,t),p(a+w,y,t),p(a+w,y+b,t),p(a,y+b,t)],c);
      box(x+s*.085,v,.063,w,h-b/2,h+b/2,black);
      patch(-w*.443,-b*.44,w*.886,b*.88,.119,0xdec595);
      if(j%2){
        patch(-.13,.107,.26,.032,.122,oak);
        for(let k=0;k<10;k++)patch(-.135,.052-.02*k,.221+.043*Math.sin(k*4),.007,.122,0x604936);
      }else{
        patch(-.34*w,-.132,w*.68,.222,.122,0x906747);
        patch(-.37*w,.038,w*.74,.04,.125,0x523b27);
        for(const m of [-1,0,1])patch(w*(m*.214-.066),-.105,.13*w,.113,.125,0x392f28);
      }
    }
    for(const v of [1.36,4.03,6.7]){
      box(x+s*.145,v,.208,.047,H-.091,H,oak);
      post(x+s*.191,v,.007,.007,2.45,H,black,4);
      post(x+s*.191,v,.069,.069,2.135,2.476,0xffdd88,7);
      for(const h of [2.127,2.457])post(x+s*.191,v,.079,.08,h,h+.024,brass,7);
    }
  }
  // Suspended ceiling tees and round, recessed vents.
  for(let i=1;i<11;i++)box(L+(R-L)*i/11,D/2,.018,D,H-.023,H,black);
  for(let i=1;i<15;i++)box((L+R)/2,D*i/15,R-L,.017,H-.019,H,black);
  for(const v of [2.155,4.62,7.084]){
    post(2.6,v,.135,.128,H-.033,H,black,10);
    post(2.6,v,.088,.083,H-.043,H-.032,0x807463,8);
  }
}
function hearth({box,sign,quad,D,H}){
  const x=2.74,v=D-.465;
  box(x,v+.207,2.89,.452,0,H,black,true);
  for(let j=0;j<19;j++)for(let i=0;i<9;i++){
    const a=x+(i-4+(j%2)*.5)*.304,b=.046+j*.136;
    if(Math.abs(a-x)<.59&&b>.69&&b<1.55)continue;
    const c=(17*j+3*i)%11===1?crimson:(j*5+i)%7?0xd8cdac:0xaf9e82;
    box(a,v-.021,.293,.039,b,b+.124,c);
  }
  box(x,v-.082,1.31,.106,.524,1.64,0x413630);
  box(x,v-.141,1.141,.052,.902,1.535,black);
  box(x,v-.172,.907,.029,1.035,1.393,0x8c2a18);
  box(x,v-.281,1.312,.42,.94,1.031,steel);
  for(let i=0;i<13;i++){
    const a=x-.44+i*.068,h=1.161+.163*Math.pow(Math.cos(i*1.5),2);
    quad([[a,1.038,v-.202],[a+.091,1.038,v-.202],[a+.064,h,v-.201],[a+.037,h-.042,v-.201]],
      i%3?0xe9601b:0xffc048);
  }
  box(x,v-.221,1.136,.127,1.387,1.497,0x756250);
  box(x,v-.292,.73,.06,1.405,1.45,steel);
  sign(x,v-.143,2.122,1.19,.467,"Sally’s APIZZA",0xa12a18,cream);
}
function service(r){
  const {box,post,sign,L,H}=r;
  box((L+.747)/2,6.116,.747-L,.138,0,H,0x995b31,true);
  box(.741,7.64,.091,3.053,0,H,oak,true);
  box(-.319,6.021,1.857,.056,1.946,2.422,cream);
  sign(-.319,5.983,2.261,1.812,.264,'Salvatore Consiglio',enamel,0x195b48);
  sign(-.319,5.982,2.035,1.812,.174,'Corner',enamel,0x195b48);
  sign(.357,5.996,1.526,.602,.253,'PLEASE WAIT',enamel,black);
  sign(.357,5.996,1.317,.602,.166,'TO BE SEATED',enamel,black);
  box(2.102,7.267,2.614,.673,.015,.983,0x70503b,true);
  box(2.102,7.267,2.674,.712,.96,1.022,steel);
  for(const x of [1.136,1.621,3.044])for(let i=0;i<(x===1.136?9:4);i++){
    const u=x+.012*(i%2),b=1.022+i*.049;
    box(u,7.227,.429,.448,b,b+.044,enamel);
    box(u,7.227,.437,.447,b+.036,b+.048,0xd7c6a5);
    box(u,7.003,.211,.009,b+.008,b+.027,crimson);
  }
  box(2.332,7.226,.607,.398,1.02,1.184,black);
  box(2.332,7.266,.511,.211,1.184,1.36,steel);
  box(2.332,7.15,.437,.041,1.237,1.328,black);
  box(4.517,8.551,1.737,.81,0,.913,steel,true);
  box(4.517,8.551,1.805,.866,.896,.948,enamel);
  for(const v of [1.69,4.41])shade(r,1.974,v,.54);
  for(const u of [-.251,4.204])for(const v of [1.32,3.14,4.96])shade(r,u,v,.61);
  shade(r,4.204,6.78,.61);
  post(2.41,7.94,.195,.197,H-.063,H,cream,8);
}
export function sally(r){
  paneling(r);
  for(let i=0;i<4;i++){
    const v=1.32+1.82*i;
    booth(r,4.391,v,i);
    if(i<3)booth(r,-.47,v,i+1);
  }
  hearth(r);
  service(r);
}
