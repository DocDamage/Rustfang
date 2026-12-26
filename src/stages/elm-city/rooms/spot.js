// The Spot, 163 Wooster. Lisa Nichols / Hearst, Jan 2025 (original oven and front dining tables)
// and Pepe's private-party brochure. A banquet arrangement, not a surveyed seating chart.
const steel=0x798084,iron=0x272327,oak=0x914e28,cream=0xf2e6cf;

// Two different ovens. Only The Spot has the exposed dark masonry and open coal bin.
export function coalOven({box,quad,post,H,D},u,v,w,original){
  const brick=original?[0x5c3e37,0x805441,0x64453b,0x553935]:[0xe2cea5,0xf7e6c8,0xe3cfb3,0xecd8b9];
  const plane=(x,b,t,width,d,c)=>{
    const l=u+x-width/2,r=l+width;
    quad([[l,b,v-d],[r,b,v-d],[r,t,v-d],[l,t,v-d]],c);
  };
  const tile=.264,limit=w/2;
  box(u,(D+v)/2,w,D-v,0,H,original?0x9d8670:0x463731);
  for(let j=0;j<18;j++){
    const b=.121*j,count=Math.ceil(w/tile);
    for(let k=0;k<=count;k++){
      const x=(k-count/2+.5*(j%2))*tile;
      const l=Math.max(-limit,x-.125),r=Math.min(limit,x+.125);
      if(l<r)plane((r+l)/2,b,b+.107,r-l,.008,brick[(37*k+31*j+j*k)%4]);
    }
  }
  for(const x of [-1.48,1.48]){
    box(u+x,v-.04,.525,.08,.835,1.48,iron);
    box(u+x,v-.092,.435,.028,.88,1.428,0x4c4141);
    box(u+x,v-.128,.293,.083,1.09,1.135,iron);
    for(const h of [.927,1.32])box(u+x-.224,v-.122,.148,.074,h,h+.04,steel);
  }
  box(u,v-.058,1.83,.132,.838,1.55,iron);
  box(u,v-.135,1.62,.053,.93,1.438,0x271716);
  plane(0,.93,1.193,1.562,.165,0x962e18);
  for(let j=0;j<15;j++){
    const x=(j-7)*.102,t=1.129+.099*Math.sin(j*2.6)+.05*Math.cos(j);
    quad([[u+x-.079,.951,v-.18],[u+x+.05,.951,v-.18],[u+x+.045,t,v-.18],[u+x+.015,t+.06,v-.18]],
      j%3?0xf76b23:0xffc45c);
  }
  box(u,v-.257,2.094,.52,.827,.915,0x6b6156);
  box(u,v-.042,1.762,.09,.015,.772,0x1b181a);
  if(original){
    for(let j=0;j<47;j++){
      const x=Math.sin(j*3.3)*.74,d=.141+.225*Math.cos(12*j);
      const h=.095+(1-Math.abs(x))*.36*(.85+.175*Math.sin(j));
      post(u+x,v-.28-d,.138,.062,h-.167,h,0x373035+(j%4)*0x050505,5);
    }
    box(u,v-.018,2.076,.07,1.684,2.129,0x38251e);
    box(u,v-.218,2.258,.49,1.635,1.718,0x946445);
    box(u,v-.47,w+.17,1.04,2.174,H,0x565759);
    box(u,v-.998,w+.24,.086,2.163,2.347,0xb8aea0);
  }else{
    box(u,v-.094,1.53,.037,.135,.675,0x352d2a);
    box(u,v-.11,w+.055,.248,2.17,H,cream);
    box(u,v-.24,w+.098,.05,2.144,2.189,iron);
    for(let j=-5;j<=5;j++){
      const x=j*w/11;
      plane(x,2.29,2.531,.326,.244,steel);
      for(let i=-3;i<=3;i++)plane(x+i*.043,2.29,2.531,.012,.249,cream);
    }
  }
  // Long wooden pizza peels resting on the oven shelf.
  for(const side of [-1,1]){
    const x=u+side*.48,z=v-.283;
    post(x,z,.012,.017,.959,2.093,oak,6);
    box(x,z,.148,1.117,.93,.968,0xb88654,false,side*.19);
    box(x+.304*side,z-1.52,.043,2.238,.936,.963,oak,false,side*.19);
  }
}

export function cartons({box},u,v,b,count){
  for(let j=0;j<count;j++){
    const a=(j%3-1)*.04,h=b+j*.053;
    box(u,v,.527,.513,h,h+.048,j%3?0xf5efda:0xe8dbc2,false,a);
    box(u,v-.25,.164,.02,h+.011,h+.033,0x287053,false,a);
  }
}

// Hand-drawn family portraits. Each sits on a paper mat behind a thin dark rail.
export function portrait({box,quad},u,v,side,j,h=1.97){
  const w=.703+(j%3)*.07;
  box(u,v,.051,w,h-.371,h+.371,iron);
  box(u+side*.027,v,.024,w-.052,h-.347,h+.347,cream);
  let n=0;
  function panel(x,b,a,t,c,tilt=0){
    const d=u+side*(.045+.0035*n++);
    quad([[d,h+b,v+x-a],[d,h+b,v+x+a],[d,h+t,v+x+a-tilt],[d,h+t,v+x-a+tilt]],c);
  }
  panel(0,-.25,w*.5-.107,.25,j%2?0x59575a:0x777270);
  panel(0,-.25,w*.5-.107,-.122,0xb4a896);
  const count=j%3+1;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*.188;
    panel(x,-.177,.113,.032,i%2?0x464243:0xeae3cf,.048);
    panel(x,.026,.041,.157,0xbc9f85,-.021);
    panel(x,.156,.064,.189,0x393339,.027);
    if(j%2===i)panel(x,.119,.061,.225,0xece4d5,-.012);
    panel(x,-.152,.061,-.115,0x785f4b);
  }
}
export function apizza({post},u,v,h,white=false){
  post(u,v,.286,.32,h,h+.032,steel,16);
  post(u,v,.27,.285,h+.032,h+.067,0xae5620,16);
  post(u,v,.284,.265,h+.067,h+.085,0xe79949,16);
  post(u,v,.246,.246,h+.085,h+.089,white?0xecc782:0xb5371a,16);
  for(let j=0;j<17;j++){
    const x=u+Math.cos(j*2.39)*.051*Math.sqrt(j),z=v+Math.sin(j*2.39)*.051*Math.sqrt(j);
    post(x,z,.036,.034,h+.089,h+.101,white?(j%2?0xd8af82:cream):(j%2?0xf2cc80:0x992d15),6);
  }
}
function table({box,solid,post},u,v){
  solid(u,v,1.57,1.81,0,.91);
  box(u,v,1.525,.855,.691,.753,oak);
  box(u,v,1.532,.861,.749,.779,0xfff2dc);
  for(const s of [-1,1]){
    post(u+s*.436,v,.062,.044,.045,.718,iron,6);
    box(u+s*.436,v,.367,.538,0,.047,iron);
    for(const d of [-1,1]){
      const x=u+s*.36,z=v+d*.609;
      post(x,v+.235*d,.102,.123,.779,.795,0xd6c7b4,9);
      post(x,v+.235*d,.115,.099,.795,.798,0xfff9ea,9);
      post(x-.148,v+.118*d,.033,.044,.779,.898,0x9cb5b7,7);
      post(x-.148,v+.118*d,.039,.04,.898,.901,0x698c94,7);
      box(x+.156,v+.235*d,.023,.169,.78,.792,steel);
      box(x+.192,v+.235*d,.013,.189,.78,.792,steel);
      box(x,z,.436,.423,.395,.45,iron);
      box(x,z,.408,.414,.452,.476,0x503831);
      for(const a of [-.192,.192]){
        box(x+a,z+.17*d,.038,.043,0,.941,iron);
        box(x+a,z-.167*d,.032,.032,0,.416,iron);
      }
      for(const h of [.632,.76,.869])box(x,z+.18*d,.42,.047,h,h+.072,iron);
    }
  }
}
function palm({post,quad,solid},u,v){
  solid(u,v,.5,.5,0,.57);
  post(u,v,.181,.248,0,.441,0x9c4c2f);
  post(u,v,.266,.266,.41,.485,0xbb643c);
  post(u,v,.228,.228,.485,.493,iron);
  post(u,v,.031,.016,.493,1.877,oak,8);
  for(let j=0;j<25;j++){
    const a=2.39*j,x=Math.cos(a),z=Math.sin(a),h=1.71+.18*Math.cos(3*j);
    const p=(l,y,w)=>[u+l*x-w*z,y,v+l*z+w*x],c=[0x23533c,0x54762b,0x477440][j%3];
    const b=p(.24,h+.211,.035),d=p(.24,h+.211,-.035);
    quad([p(0,h,-.014),p(0,h,.014),b,d],c);
    quad([d,b,p(.488,h-.066,.012),p(.488,h-.066,-.005)],c);
  }
}
export function pane({box,quad},u,width,b=.93,t=2.41){
  const l=u-width/2,r=u+width/2;
  box(u,.141,width+.091,.096,b-.038,t+.06,iron);
  box(u,.191,width,.032,b,t,0x749295);
  quad([[l,b+.07,.214],[r,b+.333,.214],[r,t,.214],[l,t,.214]],0xb9cbc8);
  quad([[l,b+.123,.226],[r,b+.123,.226],[r,b+.539,.226],[l,b+.44,.226]],0x68817c);
  box(u,.232,width,.045,t-.286,t-.246,iron);
  box(u,.209,width+.074,.207,b-.068,b+.019,oak);
  if(width>1.58)box(u,.22,.057,.046,b,t,iron);
}
export function spot(r){
  const {box,solid,post,H,D,L,R}=r;
  for(const [l,h] of [[L,-1.26],[1.66,R]]){
    box((l+h)/2,.104,h-l,.033,0,H,0xe3c5a1);
    for(let j=0;j<22;j++)for(let x=l-.142*(j%2);x<h;x+=.309){
      const a=Math.max(l,x),b=Math.min(x+.287,h);
      if(a<b)r.quad([[a,j*.137,.128],[b,j*.137,.128],[b,j*.137+.12,.128],[a,j*.137+.12,.128]],
        [0xa75d42,0xaa5838,0xc4784f][(j+Math.floor(x*7)+60)%3]);
    }
  }
  pane(r,-4.528,2.75);
  for(const x of [-2.323,3.083,5.179])pane(r,x,.873,.975,2.518);
  // Dark ladder backs, enamel tops and clay pots by a brick window reveal.
  for(const x of [L+.04,R-.04]){
    const side=x<0?1:-1;
    box(x,5.29,.089,10.58,0,.126,oak);
    for(let j=0;j<7;j++)portrait(r,x,1.217+j*1.318,side,j+(x>0?1:0));
  }
  for(const x of [-5.03,-2.44,3.067]){
    for(let j=0;j<3;j++)table(r,x,1.626+2.322*j);
  }
  palm(r,1.976,.49);
  for(const x of [-5.06,-2.48,3.036])for(let j=0;j<3;j++){
    const v=1.626+2.322*j;
    box(x,v,.163,.094,.779,.937,steel);
    box(x,v-.049,.141,.019,.804,.924,cream);
    post(x-.102,v,.029,.023,.781,.883,j%2?0x754536:iron,6);
    post(x+.102,v,.029,.023,.781,.883,0xe9ca84,6);
  }
  palm(r,5.698,.617);
  // A stack of plates and a buffet run, as set for private dining at The Spot.
  box(5.536,4.664,1.042,5.846,0,.77,0x724d3b,true);
  box(5.536,4.664,1.127,5.951,.77,.845,cream);
  for(let j=0;j<4;j++)apizza(r,5.457,3.042+j*.97,.845,!!(j%2));
  for(const z of [2.086,6.739,7.177]){
    for(let j=0;j<11;j++)post(5.476,z,.135,.162,.845+j*.022,.867+j*.022,cream,12);
  }
  solid(0,(D+10.92)/2,R-L,D-10.92,0,H);
  box(0,11.29,R-L,.736,0,.974,0x644437);
  box(0,11.29,R-L,.826,.974,1.035,cream);
  box(0,10.922,R-L,.046,.081,.163,iron);
  for(let i=-10;i<=10;i++)box(.59*i,10.911,.041,.056,.163,.949,oak);
  for(const x of [-3.973,4.075])cartons(r,x,11.342,1.035,x<0?5:7);
  coalOven(r,.173,14.652,4.636,true);
  for(const x of [-4.295,4.373]){
    box(x,14.676,2.84,.86,0,.914,steel);
    box(x,14.676,2.962,.891,.914,.988,0xc5bcac);
    cartons(r,x-.662,14.676,.988,14);
    cartons(r,x,14.676,.988,9);
  }
  for(const u of [-4,0,3])for(const v of [3.31,7.8,13.12]){
    box(u,v,1.196,.174,H-.112,H-.038,steel);
    box(u,v,1.104,.146,H-.131,H-.11,0xfff7cf);
  }
}
