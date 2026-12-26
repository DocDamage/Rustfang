// Main room, 300 York St. Deck dimensions, risers, trim, grid, LED wall and house equipment
// follow https://www.toadsplace.com/tech-pack/ . Position in the building and furniture are
// inferred from venue, Register and Connecticut Public photographs. Coordinates face upstage.
const ft=.3048,deck=2.5*ft,lip=21.7,grid=deck+13*ft,trim=deck+11*ft;
const ebony=0x1d1d28,charcoal=0x2d3040,lead=0x4a515f,silver=0xa9b3ba,brass=0xc99d57;
const magenta=0xe25196,cyan=0x65cfe1,red=0xb43144,cream=0xffe6b2,green=0x1b7448,oak=0x9c5837;

// The house drawing shows the 7 ft extension at stage right and a sloping upstage edge.
function platform({box,solid,quad}){
  const left=-20*ft,right=20*ft,knee=-13*ft;
  const y=x=>lip+(18-4*(x-knee)/(right-knee))*ft;
  const top=(a,b,c,d,color)=>quad([[a,deck,lip],[a,deck,c],[b,deck,d],[b,deck,lip]],color);
  const edge=(x,z,u,v)=>quad([[x,0,z],[u,0,v],[u,deck,v],[x,deck,z]],charcoal);
  const short=lip+8.35*ft;
  top(left,knee,short,short,0x473546);
  top(knee,right,y(knee),y(right),0x483741);
  edge(left,lip,right,lip);
  edge(left,lip,left,short);
  edge(left,short,knee,short);
  edge(knee,short,knee,y(knee));
  edge(knee,y(knee),right,y(right));
  edge(right,y(right),right,lip);
  solid((left+knee)/2,(lip+short)/2,knee-left,short-lip,0,deck);
  // Short strips track the rake of the wall to within 5 cm.
  for(let i=0;i<13;i++){
    const w=(right-knee)/13,x=knee+(i+.5)*w;
    solid(x,(lip+y(x))/2,w,y(x)-lip,0,deck);
  }
  box(0,lip,40*ft,.09,deck-.065,deck+.004,lead);
  for(let i=-4;i<=4;i++)box(i*1.37,lip-.036,.07,.062,.07,deck-.071,lead);
  for(const k of [-1,1]){
    box(k*4*ft,25,8*ft,8*ft,deck,deck+ft,charcoal,true);
    box(k*4*ft,23.785,8*ft,.036,deck+ft-.065,deck+ft,silver);
  }
}

function drumKit({box,post,quad}){
  const y=deck+ft;
  // Kick, hoop, skin, sound port, and shell lugs.
  const circle=(i,r,v)=>[Math.cos(i*Math.PI/10)*r,y+.309+Math.sin(i*Math.PI/10)*r,v];
  for(let i=0;i<20;i++){
    const a=circle(i,.295,24.04),b=circle(i+1,.295,24.04);
    quad([a,b,circle(i+1,.295,24.58),circle(i,.295,24.58)],red);
    quad([a,b,circle(i+1,.264,24.033),circle(i,.264,24.033)],silver);
    const c=circle(0,0,24.035);
    quad([circle(i,.265,24.035),circle(i+1,.265,24.035),c,c],ebony);
    if(i%2===0)box(a[0],24.31,.023,.564,a[1]-.016,a[1]+.016,silver);
  }
  for(const [x,z,r,h] of [[-.443,24.68,.186,.59],[-.169,24.26,.14,.82],[.171,24.28,.148,.83],
    [.493,24.74,.22,.59],[.57,25.24,.247,.56]]){
    post(x,z,.023,.023,y,y+h,lead);
    post(x,z,r,r,y+h-.243,y+h,red);
    post(x,z,r+.01,r+.01,y+h-.034,y+h+.006,silver);
    post(x,z,r-.012,r-.012,y+h+.007,y+h+.013,0xe6d5d2);
  }
  for(const [x,z,h] of [[-.79,24.16,1.19],[-.73,24.88,1.03],[.858,24.51,1.09],[.546,24.02,1.29]]){
    post(x,z,.019,.011,y,y+h+.092,silver,6);
    post(x,z,.271,.071,y+h,y+h+.055,brass);
    post(x,z,.07,.016,y+h+.054,y+h+.086,cream);
  }
  post(0,25.08,.046,.046,y,y+.424,lead);
  post(0,25.08,.211,.21,y+.423,y+.496,ebony);
}

function backline({box,post,sign,solid}){
  for(const k of [-1,1]){
    const x=k*3.19;
    solid(x,25.25,1.34,.71,deck,deck+1.37);
    box(x,25.25,1.34,.71,deck,deck+1.21,ebony);
    for(const side of [-1,1])for(const h of [.326,.861]){
      box(x+side*.311,24.877,.531,.027,deck+h-.245,deck+h+.245,lead);
      box(x+side*.311,24.855,.464,.022,deck+h-.215,deck+h+.215,charcoal);
    }
    box(x,25.25,1.08,.553,deck+1.21,deck+1.439,lead);
    box(x,24.961,.99,.048,deck+1.238,deck+1.376,brass);
    for(let i=-3;i<=3;i++)box(x+.122*i,24.929,.049,.041,deck+1.284,deck+1.34,ebony);
    for(let i=0;i<4;i++){
      const a=k*(.71+1.415*i);
      box(a,lip-.361,1.298,.684,.047,.645,ebony);
      box(a,lip-.71,1.153,.026,.117,.584,lead);
      box(a,lip-.74,1.104,.041,.149,.549,charcoal);
    }
    for(const z of [23.32,24.14,24.96]){
      box(k*5.28,z,.77,.53,deck,deck+.322,ebony);
      box(k*5.28,z,.696,.46,deck+.325,deck+.35,lead);
    }
  }
  for(const x of [-4.31,-2.28,0,2.28,4.31]){
    const z=22.246;
    post(x,z,.147,.153,deck,deck+.034,ebony);
    post(x,z,.022,.019,deck+.03,deck+1.46,silver,7);
    box(x,z,.063,.241,deck+1.423,deck+1.496,ebony);
    box(x,z-.135,.083,.096,deck+1.421,deck+1.516,silver);
    box(x,z+.432,.74,.563,deck,deck+.282,charcoal);
    box(x,z+.441,.679,.461,deck+.286,deck+.31,lead);
  }
  // Six by three half-metre panels, 5 ft above the playing surface.
  const y=deck+5*ft;
  box(0,26.29,3,.09,y,y+1.5,ebony);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const color=[0x644493,0x764490,0x9e427f,0x9f5088,0x714ea4,0x394f98][i];
    box((i-2.5)*.5,26.224,.488,.024,y+.5*j+.008,y+.5*(j+1)-.008,color);
  }
  sign(0,26.189,y+.748,2.842,.475,"TOAD'S PLACE",cream,0x321d47);
  for(const x of [-1.21,1.21])post(x,26.28,.021,.021,y+1.5,grid,silver,6);
}

function lighting({box,post,quad,H}){
  for(const z of [8.2,15.78,20.97,23.55,26.29]){
    for(const y of [grid-.274,grid])box(0,z,15.28,.074,y-.034,y+.034,lead);
    for(let i=0;i<38;i++){
      const x=-7.6+i*.4,a=grid-(i%2)*.274,b=grid-.274+(i%2)*.274;
      quad([[x,a,z],[x+.4,b,z],[x+.4,b+.045,z],[x,a+.045,z]],silver);
    }
    for(const x of [-7,-3,3,7])post(x,z,.026,.026,grid,H,ebony,6);
  }
  for(const x of [-7.52,7.52,-3.7,3.7])box(x,17.25,.062,18.45,grid-.212,grid-.149,lead);
  for(const k of [-1,1]){
    for(let i=0;i<4;i++){
      const x=6.508*k,z=21.24+i*.061,h=grid-.36*(i+1);
      box(x,z,.911,.704,h,h+.34,ebony);
      box(x,z-.363,.849,.036,h+.036,h+.301,lead);
      box(x,z-.39,.778,.033,h+.063,h+.28,charcoal);
    }
    for(let i=0;i<11;i++){
      const x=k*(.52+(i%6)*1.045),z=i<6?20.985:23.54;
      const c=[cyan,magenta,0x9182ff,cream][(i+(k+1))%4];
      post(x,z,.151,.124,trim,grid-.235,ebony);
      post(x,z,.135,.135,trim-.039,trim,c);
      box(x,z-.128,.207,.044,trim+.05,trim+.133,c);
    }
    for(let j=0;j<6;j++){
      const x=k*(.62+j*1.183);
      box(x,15.78,.224,.266,grid-.623,grid-.279,ebony);
      box(x,15.622,.19,.057,grid-.592,grid-.417,j%2?cyan:magenta);
    }
  }
  for(let j=0;j<43;j++){
    box((j-21)*.427,27.73,.432,.104+(j%2)*.141,.05,grid+.226,j%2?0x492032:0x30192d);
  }
}

function roomBar({box,sign,post,solid,H},k){
  const x=8.88*k,z=7.39;
  box(x,z,.682,8.66,.01,1.145,green,true);
  box(x,z,.807,8.704,1.126,1.237,oak);
  box(x,z,.853,8.737,1.21,1.269,brass);
  box(10.575*k,z,.621,8.81,.01,.928,oak,true);
  for(const h of [.931,1.395,1.858])box(10.575*k,z,.678,8.94,h,h+.076,brass);
  for(let i=0;i<25;i++){
    const v=z+(i-12)*.315;
    for(let j=0;j<2;j++){
      const y=1.007+.464*j,b=10.48*k,c=[0x347159,0x8d4637,0x9b7848,0x466889][(i+2*j)%4];
      post(b,v,.069,.067,y,y+.19,c,6);
      post(b,v,.067,.023,y+.19,y+.25,c,6);
      post(b,v,.023,.021,y+.25,y+.317,c,6);
      post(b,v,.071,.071,y+.048,y+.126,i%3?cream:red,6);
    }
  }
  for(let i=0;i<7;i++){
    const v=z+(i-3)*1.398;
    box(x,v,.082,.086,1.262,2.291,brass);
    post(x,v,.015,.015,2.771,H,ebony,6);
    post(x,v,.184,.047,2.583,2.788,brass);
    post(x,v,.13,.154,2.531,2.589,cream);
    if(i%2===0){
      box(x,v+.363,.236,.074,1.27,1.631,silver);
      box(x,v+.363,.271,.094,1.584,1.692,ebony);
    }
  }
  box(x,z,.092,8.46,2.252,2.319,brass);
  // Hand-drawn concert panels above the counters, without reproducing artist portraits.
  const words=['ROCK','BLUES','SOUL','JAZZ','METAL','REGGAE'];
  for(const [j,word] of words.entries()){
    const v=z+(j-2.5)*1.412,x=10.74*k;
    box(x,v,.109,1.373,2.57,4.304,ebony);
    box(x-.075*k,v,.072,1.31,2.648,4.221,[0x844759,0x326783,0x985233][(j+k+1)%3]);
    for(let i=-4;i<=4;i++)box(x-.122*k,v+i*.138,.035,.082,2.73,3.03+Math.abs(Math.sin(i*3.9+j))*.63,brass);
    sign(x-.147*k,v,3.942,1.25,.356,word,cream,ebony,k>0?'right':'left');
  }
  const u=k*8.249;
  solid(u,18.86,1.21,4.96,0,.951);
  box(u,18.86,.99,4.96,.076,.451,oak);
  box(u,18.86,1.08,4.998,.451,.539,green);
  box(u+.505*k,18.86,.119,4.993,.506,1.011,oak);
}

export function toads(r){
  const {box,solid,post,sign}=r;
  platform(r);drumKit(r);backline(r);lighting(r);
  for(const k of [-1,1])roomBar(r,k);
  // Blow-through barricade and side wings.
  solid(0,20.39,12.75,.49,0,1.02);
  box(0,20.39,12.75,.47,.014,.083,lead);
  for(const y of [.26,.65,.976])box(0,20.39,12.75,.061,y,y+.045,silver);
  for(let i=-44;i<=44;i++)post(i*.143,20.39,.016,.016,.08,1.02,i%8?lead:silver,5);
  for(let i=-6;i<=6;i++)box(i,20.39,.048,.105,.03,1.041,lead);
  // Sound desk and ticket window leave the centre of the maple floor open.
  box(5.046,5.86,4.095,1.72,.034,1.09,green,true);
  box(5.046,5.86,4.18,1.79,1.09,1.184,oak);
  box(5.046,5.91,2.971,1.109,1.19,1.269,ebony);
  for(const x of [4.21,5.83])box(x,5.66,1.077,.069,1.264,1.647,cyan);
  for(let i=0;i<24;i++)box(3.754+i*.114,6.166,.042,.154,1.267,1.314,[silver,red,cyan][i%3]);
  box(-5.14,2.113,4.399,.863,.011,1.164,green,true);
  box(-5.14,2.113,4.563,.962,1.164,1.252,brass);
  sign(-5.14,1.592,.762,2.526,.455,'TICKETS',cream,ebony);
  sign(5.046,6.75,.671,2.056,.435,'SOUND',cream,ebony,'front');
  box(3.263,.56,.768,.773,.01,1.597,charcoal,true);
  sign(3.263,.982,1.401,.685,.225,'ATM',cream,green,'front');
  box(3.263,.968,.455,.049,.929,1.184,cyan);
}
