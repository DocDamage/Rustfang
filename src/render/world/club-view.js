import {dressClub} from './club-history.js';
import {nyClubView} from './ny-club-view.js';
import {houseDetails} from './house-details.js';
import {clubLights} from './club-light.js';
const pi=Math.PI,coal=0x151322,brass=0xe5a965,ivory=0xffecba,chrome=0xd1d4e9,oak=0x8d4934;
export function clubView(a,lights){
 if(a.club.ny)return nyClubView(a);
 lights??=clubLights(a);
 const {W,D,title,style,red,gold}=a.club;
 const {rear,stages,stageZ,bar,booths,pools,glass,twin,island,factory}=a.layout;
 const {box,post,fixture,label}=lights;
 const strip=(x,y,z,w,h,d,col,r=0)=>box(x,y,z,w,h,d,col,r,true);
 const barTop=1.31;
 box(0,.006,0,2*W,.055,2*D,0x392332);
 // Street marquee with a recessed soffit, chasing bulbs and brass kick plates.
 if(!a.camera)label(title,0,6.93,D+.4,12.4,1.98,red,0,'L O U N G E     •     2 1 +');
 for(let i=-14;i<=14;i++)post(i*.335,5.68,D+2.8,.055,.13,i%3===0?red:ivory,true);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const x=side*(3.17+i*.21);
   strip(x,3,D+.37,.083,5.92,.14,i%2?gold:red);
  }
  for(let x=5;x<W-1;x+=2.1){
   box(side*x,2.8,D+.34,1.66,4.8,.14,coal);
   strip(side*x,2.85,D+.43,.065,3.85,.08,red);
  }
  for(let i=0;i<4;i++){
   const x=side*(3.4+i*.37);
   box(x,3.1,D-1.34,.22,6.2,2.4,0x781935);
  }
  strip(side*(W-.33),.28,0,.08,.065,D*2,gold);
  strip(side*(W-.33),5.6,0,.08,.11,D*2,red);
  for(let z=-D+1;z<D;z+=2.6){
   const x=side*(W-.34);
   box(x,3.05,z,.22,4.86,2.35,factory?0x633524:0x482339);
   for(let j=-3;j<=3;j++)box(x-side*.12,2.7,z+j*.31,.15,3.76,.23,0x673249);
   if(!factory)strip(x-side*.21,4.7,z,.1,.09,1.6,red);
   else for(let j=0;j<9;j++)box(x-side*.13,.8+j*.46,z,.08,.06,2.5,0x382a2c);
  }
  for(let x=1;x<W-1;x+=2){
   const u=x*side;
   box(u,7.5,0,.15,.36,2*D,coal);
   if(!factory&&!glass&&!island)strip(u,7.28,0,.08,.04,D*1.96,x%4===1?red:gold);
  }
  // Concealed lounge behind the drape.
  const x=side*(W-4);
  label(side>0?(twin?'PRIVATE PARTY':'CHAMPAGNE'):'VIP LOUNGE',x,5.02,rear+.27,4,.94,gold);
  for(const k of [-1,1]){
   const u=x+k*1.86;
   post(u,3.1,rear,.23,6.2,0x96183d);
   post(u,2,rear,.26,.12,brass);
  }
  label(side>0?'RESERVED':title,side*W*.47,3.55,-D+.31,5.2,1.32,red);
  strip(side*W*.5,6.12,-D+.42,W-.38,.09,.08,red);
  for(let k=1;k<W;k+=1.8)box(side*k,3,-D+.32,.08,5.88,.08,brass);
 }
 for(let z=-D+2;z<D;z+=4){
  box(0,7.22,z,2*W,.25,.24,factory?oak:coal);
  for(let x=-W+1;x<W-1;x+=1.5)post(x,7.03,z,.09,.12,island?ivory:red,true);
 }
 // The wall behind the platform has pleated velvet and a curved light crown.
 for(let i=-30;i<=30;i++){
  const u=(W-6.3)*i/30;
  if(!factory&&!glass&&!twin)post(u,3.46,rear+.23,.21,6.9,i%2?0x7e1634:0x501333);
  post(u,6.35+.5*Math.cos(i*.23),rear+.54,.056,.13,i%2?red:gold,true);
 }
 label(title,0,4.46,rear+.59,Math.min(11,W*1.04),2.26,gold,0,factory?'C L O C K    W O R K S':'C A B A R E T');
 if(factory){
  post(-7.6,4,stageZ,.24,8,oak);post(7.6,4,stageZ,.24,8,oak);
  for(let j=0;j<12;j++){
   const theta=j*pi/6;
   post(Math.sin(theta)*1.04,6.72+Math.cos(theta)*1.04,rear+.65,.056,.12,ivory,true);
  }
  box(0,7.1,rear+.65,.07,.78,.05,brass);
  box(.25,6.72,rear+.65,.56,.07,.05,brass);
 }
 for(const [x,z,w,d] of stages){
  const nx=Math.ceil(w/.65),nz=Math.ceil(d/.65);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const light=glass&&((i+j)%4!==0);
   box(x+w*((i+.5)/nx-.5),.298,z+d*((j+.5)/nz-.5),w/nx-.025,.018,d/nz-.025,
    glass?(i<nx/2?0x347365:0x563e98):(i+j)%2?0x702741:0x422237,0,light);
  }
  for(const s of [-1,1]){
   strip(x,.24,z+s*d/2,w,.085,.065,gold);strip(x+s*w/2,.24,z,.07,.085,d,red);
   fixture(x+s*w*.35,6.89,z,1.85,6.5,s>0?gold:red);
   if(glass)for(const v of [stageZ-3.6,stageZ+6.6]){
    for(const y of [.28,.58,6.4,6.8])box(5.6*s,y,v,.98,.24,.98,0xffdfd4);
   }
  }
  for(const u of glass?[-2.5,2.5]:[0]){
   post(x+u,4,z,.066,7.4,chrome);
   post(x+u,.36,z,.29,.1,brass);
   strip(x+u-.024,3.64,z+.064,.024,6.54,.012,ivory);
   for(let i=0;i<32;i++)post(x+u+Math.cos(i*pi/16)*1.68,6.84,z+Math.sin(i*pi/16)*1.68,.114,.12,gold,true);
  }
 }
 if(factory||style==='runway')for(const s of [-1,1])strip(s*1.8,.27,stageZ+5.4,.07,.06,5.6,gold);
 for(const [x,z,r] of booths){
  const c=Math.cos(r),s=Math.sin(r);
  function local(u,y,v,w,h,d,col){box(x+u*c+v*s,y,z+v*c-u*s,w,h,d,col,r);}
  for(let i=-6;i<=6;i++){
   local(i*.335,1.07,-.55,.308,1.55,.34,style==='cabaret'?0x634a97:0xad254b);
   local(i*.335,1.32,-.354,.052,.05,.04,brass);
  }
  local(0,1.88,-.55,4.48,.06,.38,brass);
  local(0,1.045,.04,4.45,.12,1.26,0xb23752);
  local(0,.8,1.95,1.83,.1,1.02,oak);
  post(x+1.95*s,1.02,z+1.95*c,.13,.34,ivory,true);
  for(const k of [-1,1]){
   post(x+k*.5*c+2*s,.97,z+2*c-k*.5*s,.081,.25,chrome);
   local(k*2.15,.99,0,.25,.55,1.54,brass);
  }
 }
 const [x,z,w,d]=bar;
 box(x,barTop,z,w+.48,.16,d+.48,oak);
 for(const k of [-1,1]){
  strip(x+k*w*.5,1.15,z,.08,.06,d,gold);strip(x,1.15,z+k*d*.5,w,.06,.07,gold);
 }
 function stool(u,v){
  post(u,.13,v,.42,.14,coal);post(u,.48,v,.085,.86,chrome);
  post(u,.46,v,.28,.034,brass);post(u,.95,v,.41,.21,0xad284c);
 }
 if(island){
  for(let i=-4;i<=4;i++)for(const k of [-1,1])stool(x+i*1.07,z+2.55*k);
  box(x,2.69,z,7.5,2.62,.38,coal);
  for(let i=-4;i<=4;i++)post(i*.43,1.83,z+.46,.07,.8,brass);
  box(x,4.26,z,10,.26,3.1,oak);label('D R A F T',x,3.45,z+.29,4,.85,gold);
 }else{
  for(let j=-5;j<=5;j++)stool(x+1.67,z+j*1.1);
  if(twin)for(let j=0;j<4;j++)strip(x+.36,1.412,z-4+j*2,.67,.025,1.06,0x298caf);
  for(let i=-2;i<=2;i++){
   const v=z+i*2.44;
   box(-W+.87,4.64,v,.17,1.49,2.33,coal);
   for(let j=0;j<14;j++){
    const h=.14+.87*Math.abs(Math.sin(i+j*.53));
    strip(-W+.98,4.08+h/2,v-.93+j*.14,.05,h,.086,j%2?gold:red);
   }
  }
 }
 for(let j=0;j<3;j++){
  const y=1.48+.73*j,u=island?x:-W+1.18;
  box(u,y,z,island?7.5:.72,.095,island?1:12,brass);
  for(let i=-15;i<=15;i++){
   const v=island?i*.225:i*.38,X=island?u+v:u,Z=island?z+.36:z+v;
   const color=[0x399278,0xca7038,0x558ece,0x9c3456][(i+j+16)%4];
   post(X,y+.25,Z,.092,.4,color);post(X,y+.49,Z,.04,.14,color);
   post(X,y+.25,Z,.096,.16,ivory);post(X,y+.56,Z,.044,.05,brass);
  }
 }
 for(const [u,v] of pools){
  box(u,.96,v,1.87,.08,3.12,0x208269);
  for(const k of [-1,1])for(let j=-1;j<=1;j++)post(u+k*.86,1.01,v+1.47*j,.083,.05,coal);
  for(let i=0;i<5;i++)for(let j=0;j<=i;j++)
    post(u+(j-i/2)*.139,1.06,v-.78+i*.123,.067,.12,[red,gold,ivory,coal][(i+j)%4]);
  post(u,1.07,v+.83,.071,.14,ivory);
  box(u,5.22,v,1.07,.36,1.88,0x244a32);strip(u,5.01,v,.92,.08,1.67,ivory);
  for(const k of [-1,1])post(u,6.67,v+k*.67,.034,2.64,brass);
 }
 houseDetails(a,{box,post,label,fixture});
 return dressClub(a,lights);
}
