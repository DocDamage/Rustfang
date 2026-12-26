// 138 Wooster. Reference: New Haven Register opening gallery, 1 August 2019, and CT Insider's
// 2024 dining feature. The L-shaped service area and table spacing are inferred from sight lines.
const iron=0x211d21,walnut=0x57321f,oak=0x92552f,pine=0xc68a4c,steel=0xb3b1ab,silver=0xe1ded1;
const tomato=0xc32820,linen=0xfff1d8,emerald=0x304832,glow=0xffe9a2,brass=0xdf9b38;
const tau=2*Math.PI;
function lamp({post,H},x,z,y){
  post(x,z,.07,.073,H-.061,H,iron,8);
  post(x,z,.009,.009,y+.19,H-.05,tomato,5);
  post(x,z,.159,.022,y,y+.257,tomato,12);
  post(x,z,.152,.153,y-.01,y+.002,glow,12);
  post(x,z,.029,.032,y+.233,y+.275,iron,8);
}
function oven({quad,post,box,H}){
  const x=1.31,z=9.36;
  box(x,z-.073,2.29,2.052,.028,1.037,walnut,true);
  box(x,z-.144,2.381,2.217,1.025,1.107,silver);
  box(x,z-1.109,2.212,.029,.031,.479,steel);
  box(x,z-1.132,1.265,.057,.52,.971,iron);
  box(x,z-1.168,1.027,.038,.588,.9,0x36271d);
  // Slightly flared courses on the dome lead to the vertical flue. Leave the oven mouth open.
  const levels=[[0,1.072],[.126,1.069],[.239,1.049],[.342,1.022],[.45,.979],[.55,.919],
    [.66,.828],[.763,.703],[.854,.553],[.96,.412],[1.071,.311],[1.226,.247],[1.394,.232],[H-1.107,.232]];
  const gold=[0xda9338,0xfbbc4f,0xe6a739,0xffdb7d,0xbf8127];
  const front=(a,h,r)=>[x+Math.sin(a)*r,1.107+h,z-Math.cos(a)*r];
  for(let j=1;j<levels.length;j++){
    const [a,r]=levels[j-1],[b,R]=levels[j];
    const n=j>10?16:48;
    for(let i=-n/2;i<n/2;i++){
      if(j<4&&Math.abs(i+.5)<4)continue;
      if(j===4&&Math.abs(i+.5)<3)continue;
      const p=tau*i/n,q=tau*(i+1)/n,c=gold[Math.floor(Math.abs(Math.sin(i*51.41+j*171.7))*654)%5];
      quad([front(p,a,r),front(q,a,r),front(q,b,R),front(p,b,R)],c);
      if(Math.cos(p)>.05){
        quad([front(p,a,r+.002),front(p+.009,a,r+.002),front(p+.009,b,R+.002),front(p,b,R+.002)],0x986422);
        quad([front(p,a,r+.003),front(q,a,r+.003),front(q,a+.009,r+.003),front(p,a+.009,r+.003)],0x925f23);
      }
    }
  }
  const mouth=(p,h,t)=>[x+p,1.104+h,z-t];
  for(let i=0;i<12;i++){
    const a=(i-6)/12,b=a+1/12,h=t=>.274+.178*Math.sqrt(Math.max(0,1-4*t*t));
    const t=a=>Math.sqrt(1.14-a*a);
    quad([mouth(a,0,.49),mouth(b,0,.49),mouth(b,h(b),.49),mouth(a,h(a),.49)],0x461b12);
    quad([mouth(a,h(a),.49),mouth(b,h(b),.49),mouth(b,h(b),t(b)),mouth(a,h(a),t(a))],iron);
    quad([mouth(a,h(a),t(a)),mouth(b,h(b),t(b)),mouth(b,h(b)+.064,t(b)),mouth(a,h(a)+.064,t(a))],brass);
    const y=.078+.184*Math.pow(Math.sin(i*1.72),2);
    quad([mouth(a,0,.593),mouth(b+.026,0,.593),mouth(a+.078,y,.59),mouth(a+.033,y*.6,.59)],
      i%2?0xff671f:0xffbe4a);
  }
  for(const s of [-1,1]){
    const u=s*.5;
    quad([mouth(u,0,.49),mouth(u,0,.936),mouth(u,.275,.936),mouth(u,.275,.49)],0x381e10);
  }
  post(x,z-1.072,.204,.219,1.107,1.121,steel,12);
  box(x,z-1.466,.031,.716,1.117,1.138,oak);
}
function seat({box},x,v,s,high=false){
  const h=high?.747:.462;
  box(x,v,.415,.401,h-.069,h,high?walnut:iron);
  for(const a of [-1,1])for(const b of [-1,1])box(x+b*.172,v+a*.17,.04,.044,0,h-.045,walnut);
  box(x,v+s*.172,.408,.05,h+.373,h+.454,walnut);
  for(let i=-2;i<=2;i++)box(x+i*.086,v+s*.17,.031,.041,h,h+.389,walnut);
  if(high)box(x,v-.159,.402,.034,.221,.256,brass);
}
function table(r,x,z,w){
  const {box,post,solid}=r;
  post(x,z,.252,.232,0,.052,iron,8);
  post(x,z,.047,.046,.05,.741,iron,6);
  box(x,z,w,.804,.71,.764,walnut);
  box(x,z,w+.018,.813,.758,.781,0xac6941);
  solid(x,z,w+.02,1.668,0,.88);
  for(const s of [-1,1])for(const u of w>1?[-.333,.333]:[0]){
    const a=x+u,b=z+s*.273;
    seat(r,a,z+s*.607,s);
    // Inverted water glasses on folded napkins, silverware alongside.
    box(a,b,.236,.159,.781,.789,linen);
    post(a,b,.044,.033,.789,.883,0xbbd3d2,6);
    box(a+.139,b,.017,.181,.783,.795,silver);
  }
}
function counter(r){
  const {box,post}=r;
  for(const [x,v,w,d] of [[4.021,4.839,.737,5.307],[1.41,7.488,5.945,.776]]){
    box(x,v,w,d,0,1.041,walnut,true);
    box(x,v,w+.094,d+.084,1.034,1.097,oak);
    box(x,v,w+.113,d+.101,1.093,1.12,0x763d20);
    for(let i=0;i<7;i++){
      const h=.033+i*.144;
      box(x,v,w+.021,d+.012,h,h+.136,[0x76442b,0x8c5030,0x704529,0x824427][i%4]);
    }
  }
  for(let i=0;i<5;i++){
    const v=2.835+i*.917;
    // Timber stools with round seats, curved back and brass footrest.
    const x=3.299;
    post(x,v,.22,.22,.693,.748,walnut,10);
    for(const s of [-1,1])for(const a of [-1,1])box(x+s*.146,v+a*.147,.044,.044,0,.7,walnut);
    for(const s of [-1,1])box(x-.154,v+s*.15,.045,.046,.741,1.103,walnut);
    box(x-.154,v,.052,.401,1.05,1.16,walnut);
    box(x-.155,v,.038,.352,.23,.259,brass);
    r.solid(x,v,.44,.44,0,1.16);
  }
  for(let i=0;i<3;i++){
    const x=-1.286+i*.694;
    seat(r,x,6.766,-1,true);
    r.solid(x,6.766,.43,.439,0,1.169);
  }
  for(const x of [4.021,3.03,-.61]){
    const z=x>4?2.757:7.443;
    for(let i=0;i<8;i++)post(x,z,.126,.143,1.12+.027*i,1.143+.027*i,linen,10);
  }
  for(let i=0;i<4;i++)lamp(r,3.978,2.614+1.329*i,2.289);
  for(const u of [-1.07,.562,2.19])lamp(r,u,7.313,2.286);
}
function drinks({box,post,quad,sign,R,H}){
  const wall=R-.336;
  box(wall,5.532,.647,7.144,0,.971,oak,true);
  box(wall,5.532,.746,7.181,.959,1.057,silver);
  for(let i=0;i<5;i++)box(wall,2+i*1.754,.521,.13,1.051,H-.047,pine);
  for(const y of [1.45,1.896,2.357])box(wall,5.547,.525,7.052,y,y+.055,oak);
  for(let row=0;row<3;row++)for(let j=0;j<23;j++){
    const x=wall-.058,v=2.19+j*.148+(j>=11?.229:0),h=1.504+row*.454;
    const c=[emerald,0x48241e,iron,0x664128][(row*3+j)%4];
    post(x,v,.044,.044,h,h+.195,c,6);
    post(x,v,.044,.017,h+.195,h+.24,c,6);
    post(x,v,.018,.017,h+.235,h+.303,c,6);
    box(x-.044,v,.007,.059,h+.045,h+.141,j%4?linen:tomato);
  }
  // Espresso machine, cups and two painted specials boards.
  box(5.96,6.622,.677,1.067,1.056,1.504,steel);
  box(5.618,6.622,.113,.886,1.111,1.358,iron);
  for(let i=0;i<6;i++)post(5.703,6.243+i*.132,.047,.05,1.503,1.595,linen,7);
  for(const [v,label] of [[6.628,'CAFFÈ'],[8.199,'VINO']]){
    box(5.843,v,.037,1.103,1.869,2.343,iron);
    sign(5.816,v,2.129,.907,.222,label,linen,iron,'right');
  }
  // The three good-luck emblems over the bar. A blue eye, horseshoe and red cornicello.
  const p=(v,y,t=.005)=>[5.794-t,y,v];
  for(let i=0;i<12;i++){
    const circle=(j,d,t)=>p(3.84+Math.cos(j*tau/12)*d,2.708+Math.sin(j*tau/12)*d,t);
    for(const [a,b,c] of [[.114,.077,0x253f81],[.077,.041,linen],[.041,0,iron]])
      quad([circle(i,a),circle(i+1,a),circle(i+1,b),circle(i,b)],c);
    const arc=(j,d)=>p(5.69+d*Math.sin((j-6)*.348),2.715-d*Math.cos((j-6)*.348));
    quad([arc(i,.113),arc(i+1,.113),arc(i+1,.076),arc(i,.076)],brass);
    const horn=(j,k)=>p(7.55+.056*Math.sin(j*.296)+k*(12-j)*.0038,2.841-j*.022);
    quad([horn(i,-1),horn(i,1),horn(i+1,1),horn(i+1,-1)],tomato);
  }
}
function mural({L,box,quad,sign}){
  // Pen-and-ink travel scene interpreted from the framed family mural. No source pixels are used.
  const v=4.637,x=L+.108;
  box(L+.045,v,.096,3.53,1.013,2.893,walnut);
  box(x,v,.022,3.293,1.119,2.78,0xeee1c9);
  const p=(t,y)=>[x+.02,y,v+t];
  for(let i=0;i<32;i++){
    const a=i*.1-1.6,b=a+.1,h=t=>2.29+.09*Math.cos(t*4)+.081*Math.cos(t*8);
    quad([p(a,h(a)),p(b,h(b)),p(b,h(b)+.02),p(a,h(a)+.02)],oak);
    const low=1.251+.21*Math.sin(i*2.7);
    quad([p(a,low),p(b,low+.01),p(b,low+.019),p(a,low+.009)],0x967154);
  }
  quad([p(-1.11,1.717),p(1.14,1.717),p(.76,1.475),p(-.637,1.475)],0x78543b);
  for(const t of [-.526,.247]){
    quad([p(t,1.727),p(t+.024,1.727),p(t+.024,2.444),p(t,2.444)],oak);
    quad([p(t+.057,2.377),p(t+.485,1.825),p(t+.281,1.79),p(t+.057,1.835)],0xb29a79);
  }
  sign(x+.037,2.132,2.152,1.052,.377,'THIS IS US',walnut,0xe5d7bf,'left');
}
export function zeneli(r){
  const {box,H,D,L,R}=r;
  oven(r);counter(r);drinks(r);mural(r);
  box(L+.022,D/2,.061,D,.787,.895,oak);
  for(const v of [1.452,3.714,5.976,8.238]){
    table(r,-5.363,v,1.431);
    lamp(r,-5.363,v,2.264);
  }
  for(const v of [1.906,4.517]){
    table(r,-2.074,v,1.424);
    lamp(r,-2.074,v,2.264);
  }
  table(r,4.413,1.054,1.416);
  lamp(r,4.413,1.054,2.264);
  for(const v of [1.121,4.514,7.529]){
    box(0,v,R-L,.137,H-.181,H,0x782b21);
    box(0,v+.265,R-L,.047,H-.071,H,iron);
  }
  // Assessor sketch 10687. The 42 ft storefront steps in at 30 ft, leaving a 22 ft rear bay.
  const back=30*.3048,lo=-14*.3048,hi=8*.3048;
  for(const [a,b] of [[L,lo],[hi,R]]){
    box((a+b)/2,(D+back)/2,b-a,D-back,0,H,0xb69170,true);
    box((a+b)/2,back-.018,b-a,.053,.079,.134,walnut);
  }
  box(4.317,back-.476,2.539,.874,0,.953,steel,true);
  box(4.275,back-.625,2.61,1.237,2.257,2.55,steel);
  box(4.275,back-.496,2.314,.919,2.542,H,0x898b89);
  box(-2.846,D-.261,2.829,.482,.017,.89,walnut,true);
  box(-2.846,D-.271,2.842,.554,.887,.933,oak);
}
