// 157 Wooster. Assessor 10783, paired 22 ft bays + 4 ft storefront section.
// Eater (June 2015) and CT Insider (January 2025) document the two dining aisles, counter,
// numbered green booths, pendants and tiled bakehouse. Furniture spacing is photo-estimated.
import { apizza,cartons,coalOven,pane,portrait } from './spot.js';

const brass=0xd39f53,wood=0x80442b,green=0x154739,pine=0x102e25,enamel=0xf9e9c1;
const white=0xf1e6cc,iron=0x231f24,steel=0x939396,claret=0x73231e;

function booth(r,u,v,w,j,side){
  const {box,post,solid,quad}=r;
  solid(u,v,w,1.733,0,1.154);
  // Double-sided high backs with a rounded, piped shoulder at each aisle end.
  for(const d of [-1,1]){
    const z=v+.594*d,x=v+.823*d;
    box(u,z,w-.094,.416,.073,.392,pine);
    box(u,z,w,.469,.344,.439,green);
    box(u,z,w+.004,.452,.439,.47,0x245344);
    box(u,x,w,.073,.367,.956,pine);
    box(u-side*.093,x,w-.186,.073,.955,1.154,pine);
    box(u,x-d*.036,w-.026,.044,.469,.96,green);
    box(u-side*.094,x-d*.036,w-.217,.044,.95,1.141,green);
    const arc=(i,r)=>[u+side*(w/2-.193+r*Math.sin(i*.314)),.95+r*Math.cos(i*.314),x-d*.06];
    for(let i=0;i<5;i++)quad([arc(i,.194),arc(i+1,.194),arc(i+1,.001),arc(i,.001)],green);
    if(d>0){
      const edge=u+side*(w*.5-.049);
      box(edge,x,.047,.068,1.012,1.784,green);
      post(edge,x,.01,.025,1.781,1.833,brass,6);
      box(edge,x,.027,.176,1.665,1.708,iron);
    }
  }
  post(u,v,.049,.045,.021,.756,iron,8);
  post(u,v,.186,.111,.001,.037,iron,8);
  box(u,v,w-.039,.796,.706,.761,wood);
  box(u,v,w-.032,.792,.756,.788,enamel);
  // Napkin dispensers with a curved chrome cover, pepper flakes and cheese.
  const end=u-side*(w/2-.186);
  box(end,v,.114,.172,.788,.962,steel);
  box(end+side*.059,v,.013,.158,.805,.944,iron);
  box(end+side*.068,v,.024,.122,.811,.929,white);
  for(const d of [-1,1]){
    post(end,v+d*.163,.044,.037,.788,.896,d>0?claret:enamel,7);
    post(end,v+d*.163,.041,.034,.896,.922,steel,7);
  }
  if(j%4===0||j===1)apizza(r,u+side*.087,v,.788,j===4);
}
function lights({post,box,H},u,v){
  const y=H-.985;
  post(u,v,.011,.011,y+.428,H,iron,6);
  post(u,v,.144,.061,y+.349,y+.445,0x836436);
  post(u,v,.149,.149,y+.071,y+.356,0xfffac9);
  post(u,v,.086,.149,y+.008,y+.076,0xffe392);
  for(const k of [.061,.332])post(u,v,.154,.154,y+k,y+k+.012,brass);
  post(u,v,.026,.054,y-.034,y+.018,brass,8);
  box(u,v,.143,.143,H-.063,H,iron);
}
function ceiling({box,quad,H,L,R}){
  // Pressed dark tin coffers, two continuous gallery tracks and paddle fans.
  for(let j=-10;j<=10;j++)box(j*.6,5.595,.036,11.19,H-.038,H,0x375548);
  for(let j=1;j<=18;j++)box(0,j*.6,R-L,.035,H-.046,H-.006,0x365348);
  for(const x of [-5.596,-1.836,.469,5.812]){
    box(x,5.191,.062,10.38,H-.095,H-.033,iron);
    for(let j=1;j<=7;j++){
      const v=1.313*j;
      box(x,v,.094,.126,H-.176,H-.075,iron);
      box(x,v,.087,.117,H-.189,H-.164,0xffd484);
    }
  }
  for(const u of [-3.744,1.99])for(const v of [2.94,6.72]){
    box(u,v,.062,.062,H-.246,H-.036,brass);
    box(u,v,.233,.233,H-.307,H-.202,iron);
    for(let j=0;j<4;j++){
      const a=.401+j*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
      const p=(radius,w,h)=>[u+x*radius-z*w,H-.282+h,v+z*radius+x*w];
      quad([p(.092,-.03,0),p(.804,-.092,0),p(.84,.067,.021),p(.092,.034,.012)],0x674832);
    }
  }
}
function counter(r){
  const {box,post}=r;
  box(3.976,7.734,.872,6.154,.041,.946,wood,true);
  box(3.976,7.734,1.119,6.253,.946,1.044,0x9b5432);
  for(let j=0;j<6;j++){
    const z=5.172+j;
    box(3.528,z,.045,.887,.178,.821,0x552c23);
    box(3.501,z,.022,.802,.225,.768,0x844631);
    box(3.414,z,.213,.033,.153,.202,brass);
    if(j%2===1)lights(r,3.981,z);
  }
  box(3.32,7.734,.043,6.091,.169,.206,brass);
  for(const v of [4.798,10.651])box(3.396,v,.223,.032,.167,.205,brass);
  box(3.391,7.734,.068,6.222,.941,.999,brass);
  box(3.976,4.665,.976,.065,.086,.898,0x593421);
  box(3.975,5.41,.457,.348,1.044,1.096,iron);
  box(3.975,5.41,.078,.127,1.096,1.264,steel);
  box(3.975,5.41,.101,.409,1.179,1.439,iron);
  box(3.917,5.41,.022,.342,1.215,1.416,0x648189);
  for(const v of [6.082,8.31]){
    post(3.911,v,.099,.064,1.044,1.287,green,8);
    for(let i=0;i<11;i++){
      const x=3.911+Math.sin(i*2.396)*.09,z=v+Math.cos(i*2.396)*.093,h=1.318+.13*Math.sin(i);
      post(x,z,.008,.007,1.227,h+.141,green,5);
      post(x,z,.024,.057,h+.1,h+.163,[0xf69c7d,claret,0xf5b748,white][i%4],6);
    }
  }
  cartons(r,3.946,9.328,1.044,5);
  cartons(r,3.946,9.947,1.044,4);
}
function kitchen(r){
  const {box,solid,sign,L,R,H,D}=r;
  const front=11.231;
  solid(0,(front+D)/2,R-L,D-front,0,H);
  box(0,13.711,R-L,4.975,H-.069,H,white);
  for(const u of [-4.332,-1.527,2.011,4.581]){
    box(u,13.538,.182,2.671,H-.136,H-.069,0xfffedb);
  }
  box(-3.967,front+.115,4.964,.221,0,H,0xd9c499);
  box(-3.967,front-.018,4.964,.077,0,1.226,white);
  box(-3.967,front-.079,4.964,.077,1.22,1.262,green);
  box(2.482,front+.125,7.954,.25,2.681,H,0xe2cda6);
  box(2.482,front+.282,7.954,.562,.021,1.01,white);
  box(2.482,front+.277,7.954,.63,1.007,1.063,iron);
  box(2.482,front+.277,7.954,.655,1.065,1.083,enamel);
  for(let j=0;j<9;j++){
    const h=.102*j+.064;
    box(2.47,front,7.954,.023,h,h+(j===3?.027:.009),j===3?iron:0xb3a68f);
  }
  coalOven(r,2.656,14.626,6.437,false);
  // Stainless boxing station beside the oven.
  for(const u of [-1.271,5.88]){
    box(u,13.617,.823,3.336,.069,.94,steel);
    box(u,13.617,.891,3.393,.932,.985,white);
    for(let j=0;j<4;j++)cartons(r,u,12.448+.571*j,.985,7+(j*11)%13);
  }
  for(const u of [-.845,3.255])cartons(r,u,front+.254,1.083,4);
  apizza(r,1.572,front+.254,1.083,true);
  box(2.182,front-.037,3.438,.045,2.704,3.23,claret);
  sign(2.182,front-.071,3.102,1.58,.164,'The Original',0xffedb0,claret);
  sign(2.182,front-.071,2.859,3.35,.325,'Tomato Pies',0xffb9ac,claret);
  sign(-.887,front-.072,2.526,1.013,.278,'TAKE-OUT',iron,enamel);
  for(const x of [-1.367,-.401])box(x,front-.062,.02,.022,2.399,2.791,brass);
}
export function pepe(r){
  const {box,sign,L,R,H}=r;
  ceiling(r);
  for(const u of [5.56,4.227,-.251,-3.791,-5.08])pane(r,u,1.097,.81,2.42);
  box(1.99,1.219,2.461,2.289,.003,.022,0x352d2b);
  for(let j=0;j<28;j++)box(1.99,.143+.079*j,2.397,.037,.022,.028,0x493e37);
  box(-1.043,3.819,.146,7.635,.021,H,0xdbc69e,true);
  box(-1.043,9.429,.177,3.739,2.756,H,0xd4b993);
  // The parallel dining aisles connect just in front of the take-out counter.
  for(const [x,d,side] of [[L,10.86,1],[-1.12,7.62,-1],[-.971,7.62,1],[R,10.86,-1]]){
    box(x+side*.018,d/2,.037,d,0,1.248,white);
    box(x+side*.042,d/2,.046,d,1.219,1.267,green);
    box(x+side*.045,d/2,.041,d,.023,.148,pine);
    const n=d>10?6:4;
    for(let j=0;j<n;j++){
      const v=1.167+j*1.764;
      portrait(r,x+side*.032,v,side,j+(x>0?3:0));
      if(j<4)sign(x+side*.058,v,1.124,.115,.112,String(j+1+(x===L?8:0)),pine,white,side>0?'left':'right');
    }
  }
  for(let j=0;j<4;j++){
    const v=1.167+j*1.764;
    booth(r,-5.81,v,1.148,j+8,1);
    booth(r,-1.77,v,1.154,j+4,-1);
    booth(r,-.159,v,1.492,j+1,1);
    if(j<2)booth(r,5.24,v,2.161,j+6,-1);
  }
  counter(r);
  kitchen(r);
}
