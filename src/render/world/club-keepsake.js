// Salvaged fixtures use a local wall frame. Horizontal is along the wall,
// positive depth points into the room.
const brass=0xbf8953,cream=0xf6d692,wood=0x763d25,ebony=0x1b121a,steel=0x657482,pi=Math.PI;
export function keepsake(story,{box,post,art},red,gold){
 const {relic,seed}=story;
 const light=(x,y,z,w,h,d,c=cream)=>box(x,y,z,w,h,d,c,true);
 function bezel(x,y,r,d,c,count=32){
  for(let i=0;i<count;i++){
   const a=i*pi*2/count;
   box(x+Math.cos(a)*r,y+Math.sin(a)*r,d,r*6.34/count,.073,.076,c,false,a+pi/2);
  }
 }
 box(0,0,0,4.56,3.26,.13,ebony);
 for(const s of [-1,1]){
  box(0,1.61*s,.1,4.61,.09,.14,brass);
  box(2.25*s,0,.1,.08,3.27,.12,brass);
 }
 for(let n=-6;n<=6;n++)box(n*.33,0,.074,.304,3.07,.04,n%2?0x4b2824:0x562d24);
 if(relic==='radio'){
  box(0,.1,.31,3.52,2.24,.47,wood);
  box(0,.16,.562,3.28,1.95,.07,ebony);
  for(let i=-10;i<=10;i++)box(i*.14,.53,.64,.066,1.06,.09,brass);
  light(0,-.31,.64,2.95,.32,.067,0xffbb6d);
  for(let n=-19;n<=19;n++)box(n*.072,-.34,.695,.026,n%4?.084:.19,.04,wood);
  box(.67,-.31,.721,.049,.34,.041,red);
  for(let n=-3;n<=3;n++)box(n*.24,-.8,.7,.18,.26,.15,cream);
  for(const s of [-1,1])bezel(1.26*s,-.77,.19,.74,steel,16);
 }else if(relic==='pool'){
  for(let n=0;n<6;n++){
   box(-1.65+n*.44,.13,.3,.082,2.53,.08,cream);
   box(-1.65+n*.44,-.64,.3,.105,.92,.1,n%2?red:ebony);
   box(-1.65+n*.44,1.4,.3,.1,.11,.1,steel);
  }
  for(const s of [-1,1])box(-.56,s*.89,.35,2.76,.12,.24,brass);
  for(let n=0;n<3;n++){
   const a=pi*n*2/3;
   box(1.45+.28*Math.sin(a),.14+.28*Math.cos(a),.24,1.02,.091,.09,cream,false,a);
  }
  for(let n=0;n<3;n++)for(let j=0;j<=n;j++)post(1.45+(j-n*.5)*.23,.36-n*.21,.32,.114,.2,[gold,steel,red][n]);
 }else if(relic==='tv'){
  box(0,0,.35,3.8,2.52,.56,steel);
  box(0,0,.66,3.6,2.34,.18,ebony);
  art(6,-.38,0,.76,2.64,1.95);
  for(let j=0;j<11;j++)box(1.34,.91-j*.086,.76,.59,.042,.07,steel);
  for(let n=0;n<2;n++)bezel(1.32,-.29-n*.48,.16,.83,brass,16);
  light(1.62,-.94,.81,.085,.06,.07,red);
 }else if(relic==='vinyl'){
  box(-.57,0,.18,2.97,2.97,.17,brass);
  art(9,-.57,0,.27,2.84,2.84);
  art(5,1.47,.6,.15,1.18,.96,-.07);
  art(7,1.46,-.5,.16,1.22,.74,.08);
 }else if(relic==='disco'||relic==='mirror'){
  const mirror=relic==='mirror';
  for(let j=-8;j<=8;j++){
   const h=2.66-Math.abs(j)*.13,x=j*.223;
   if(mirror)box(x,0,.17,.201,h,.09,j%2?0x655573:0xb9897e);
   else for(let i=-4;i<=4;i++){
    const k=(j*j+Math.abs(i*j)+seed+i)%7;
    box(x,i*.28,.18,.202,.25,.096,[steel,brass,red,0x5b4166,0x352833,gold,cream][k],k===6);
   }
  }
  for(const s of [-1,1])for(let n=-5;n<=5;n++)
   light(n*.36,s*(1.43-.119*Math.abs(n)),.3,.089,.1,.08,n===seed%5?wood:cream);
  art(5,0,0,.31,1.53,1.05,.08);
 }else{
  // Salvaged wall clock or a porthole with a lit coastal skyline.
  const clock=relic==='clock';
  for(let n=-10;n<=10;n++){
   const h=Math.sqrt(1.81-n*n*.016);
   box(n*.128,0,.19,.14,h*2,.12,clock?0xb99561:0x275265);
   if(!clock)box(n*.128,-h*.46,.29,.12,h*.86,.06,steel);
  }
  bezel(0,0,1.39,.34,brass,48);
  for(let j=0;j<12;j++){
   const a=j*pi/6;
   box(Math.sin(a)*1.18,Math.cos(a)*1.18,.33,.078,clock?.25:.082,.09,ebony,false,-a);
  }
  if(clock){
   box(.25,.17,.41,.076,.77,.06,ebony,false,-.97);
   box(-.22,.46,.45,.054,1.13,.04,ebony,false,.42);
  }else light(-.45,.68,.28,.21,.21,.04,cream);
 }
 box(0,-1.53,.36,4.73,.14,.93,wood);
 light(0,-1.46,.73,4.39,.037,.04,gold);
}
