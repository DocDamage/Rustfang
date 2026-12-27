// Individual fit-outs. The wall and furniture footprints come from club-layout.
export function houseDetails(a,{post,box,fixture,label}){
 const {W,D,red,gold,style,title}=a.club;
 const {tables,island,glass,factory,stageZ,rear,twin}=a.layout;
 const pi=Math.PI,steel=0x242332,brass=0xdca565,white=0xffedc8,wine=0x85213d;
 const led=(x,y,z,w,h,d,col,r=0)=>box(x,y,z,w,h,d,col,r,true);
 const down=(x,z,y,col)=>{
  post(x,(8+y)/2,z,.028,8-y,brass);
  post(x,y,z,.44,.4,steel);
  post(x,y-.235,z,.39,.085,col,true);
 };
 function dial(x,y,z,r){
  for(let k=0;k<60;k++){
   const t=pi*k/30;
   post(x+r*Math.sin(t),y+r*Math.cos(t),z,.041,k%5?.063:.18,k%5?brass:white,true);
  }
  for(let i=0;i<15;i++)post(x-i*.041,y+i*.054,z,.045,.085,white,true);
  for(let i=0;i<9;i++)post(x+i*.066,y+i*.048,z,.048,.095,white,true);
 }
 for(const [x,z]of tables){
  post(x,1.06,z,.94,.12,steel);
  post(x,1.13,z,.91,.045,brass);
  post(x,1.18,z,.89,.062,factory?0x864328:0x451d2f);
  post(x,1.39,z,.095,.38,white,true);
  for(let i=0;i<3;i++){
   const t=i*2*pi/3,u=Math.sin(t),v=Math.cos(t);
   const X=x+u*1.34,Z=z+v*1.34;
   post(X,.4,Z,.088,.8,steel);
   post(X,.08,Z,.36,.095,brass);
   post(X,.68,Z,.44,.19,wine);
   box(x+u*1.69,1.07,z+v*1.69,.71,.82,.16,wine,t);
   box(x+u*1.7,1.49,z+v*1.7,.72,.055,.18,brass,t);
   post(x+u*.63,1.33,z+v*.63,.073,.23,0xc4a580);
  }
  if(!glass)down(x,z,5.03,white);
 }
 for(const s of [-1,1]){
  const x=s*(W-6.66);
  // Suspended speaker stacks stay above robot clearance.
  for(let i=0;i<3;i++){
   const y=5.3+i*.63;
   box(x,y,rear+1.04,1.38,.6,.79,steel);
   for(const k of [-1,1])box(x+k*.32,y,rear+1.45,.42,.42,.035,0x090811);
   led(x+.57,y,rear+1.48,.05,.05,.04,gold);
  }
  for(let k=0;k<3;k++)down(s*(W*.42-1.6+1.6*k),-D+2.1,5.43+(k%2)*.5,gold);
  // A continuous brass handrail along the back wall of each suite.
  box(s*W*.5,2.28,-D+.45,W-.7,.088,.09,brass);
  for(let k=0;k<4;k++){
   const u=s*(1.5+k*2.28);
   box(u,4.83,-D+.44,1.3,.041,.09,brass);
   led(u,4.97,-D+.45,1.26,.07,.092,gold);
  }
 }
 if(factory){
  // Clock factory clerestory and iron-framed arched bays.
  for(const s of [-1,1]){
   for(let i=0;i<3;i++){
    const x=s*(5.5+i*3.9);
    for(let j=-4;j<=4;j++){
     const h=3.5+Math.sqrt(1.6**2-(j*.34)**2);
     box(x+j*.34,h*.5+.74,D+.52,.31,h,.19,0x2f5267);
     led(x+j*.34,h+.77,D+.55,.32,.081,.21,gold);
    }
    for(let j=1;j<=3;j++)box(x,j+.72,D+.65,3.1,.1,.12,steel);
   }
   for(let v=rear+2;v<D-1;v+=4){
    const x=(W-.72)*s;
    box(x,3.95,v,.46,7.9,.48,steel);
    box(x,6.7,v,1.4,.32,.52,brass);
    box(0,6.95,v,2*W,.31,.31,steel);
    for(let j=0;j<5;j++)post(x-s*.26,j+1.18,v,.055,.112,brass);
   }
  }
  box(0,9,D,5.4,3.2,.87,0x683d32);
  dial(0,9.07,D+.5,1.25);
  led(0,10.65,D,5.64,.095,.98,gold);
 }else if(glass){
  // Square coffered canopy from the Waterbury room.
  for(const s of [-1,1]){
   const c=stageZ+1.5;
   box(s*5.55,6.49,c,.82,.53,11,0x764150);
   box(0,6.49,c+s*5.14,11,.53,.81,0x764150);
   for(let i=-12;i<=12;i++){
    post(s*5.55,6.19,c+i*.412,.099,.12,red,true);
    post(i*.412,6.19,c+s*5.14,.099,.12,red,true);
   }
   for(let j=0;j<3;j++){
    const x=s*(W-1.42-j*2.87);
    box(x,3.62,D+.44,2.7,5.72,.36,0x121321);
    for(let k=0;k<5;k++)led(x,1.26+k*1.14,D+.66,2.48,.074,.08,k===0?gold:red);
   }
  }
  for(let j=0;j<6;j++){
   const z=-7+j*3.4;
   box(W-.73,4.32,z,.21,1.71,2.83,steel);
   for(let i=-6;i<=6;i++){
    const h=.38+Math.sin(i/2+j)**2;
    led(W-.86,3.61+h/2,z+i*.18,.057,h,.158,i%3?0x5caabb:0xb783bd);
   }
  }
 }else if(twin){
  // Black Rock twin marquees, scalloped canopy and upholstered diamond wall.
  for(let j=0;j<4;j++)for(let k=-7;k<=7;k++){
   const x=k*1.26+(j%2)*.63;
   box(x,1+j*1.5,rear+.24,1.12,1.33,.16,(j+k)%2?0x851a44:0x51162b);
   post(x,1+j*1.5,rear+.39,.072,.14,brass);
  }
  for(let k=-20;k<=20;k++){
   box(.6*k,5.19,D+1.38,.61,.39,2.6,k%2?0x7e1333:0x47101f);
   post(.6*k,4.96,D+2.63,.071,.091,white,true);
  }
  for(const s of [-1,1]){
   label(s<0?'STAGE   01':'STAGE   02',s*6,2.28,rear+.53,4.3,1.01,red);
   for(let i=0;i<9;i++)post(s*(4.2+i*1.27),3,D+.57,.23,4.2,i%2?wine:steel);
  }
 }else if(island){
  for(let j=-3;j<=3;j++){
   box(j*3.5,7,0,.41,.4,D*2,0x895133);
   for(let k=-2;k<=2;k++)down(j*3.5,5*k,6.33,white);
  }
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const x=s*(5.25+j*(W-6)/4);
    box(x,3,D+.54,1.98,5.56,.46,0x87482a);
    for(const h of [1.2,2.7,4.2])led(x,h,D+.79,.98,.094,.07,white);
   }
   box(s*4.48,2.77,5,.22,3.31,.28,brass);
   for(let i=0;i<5;i++)post(s*(3.47+i*.41),1.55,5.66,.11,.27,0xccccdd);
  }
 }else{
  if(title==='ZEBRA CLUB')for(let k=-12;k<=12;k++)box(k*.46,3,rear+.35,.2,6,.1,k%2?white:steel);
  for(let j=-6;j<=6;j++)if(j)down(j*1.34,stageZ+2.5,5.93+Math.cos(j)*.5,style==='lounge'?white:gold);
 }
}
