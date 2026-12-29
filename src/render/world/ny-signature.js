// Each room has a different focal point. All trim is instanced per floor.
const pi=Math.PI,ivory=0xffe7c0,black=0x14101e,steel=0xc9ccdf,brass=0xffbd68;
export function signature(l,o,f,i){
 const {box,slat,led,post,fixture,label}=l;
 const {W,D,style,title,red,gold}=o;
 const arc=(x,y,z,r,start,end,n,color,depth=.11)=>{
  for(let j=0;j<n;j++){
   const a=start+(end-start)*(j+.5)/n;
   slat(x+r*Math.cos(a),y+r*Math.sin(a),z,r*(end-start)/n*1.025,.09,depth,color,a+pi/2,true);
  }
 };
 const ring=(x,y,z,r,n,color)=>{
  for(let j=0;j<n;j++){
   const t=2*pi*j/n;
   led(x+Math.sin(t)*r,y,z+Math.cos(t)*r,2*pi*r/n*1.02,.08,.12,color,t);
  }
 };
 // Street elevations retain the same clear door width and canopy height.
 if(!i){
  const z=D+.58;
  for(const s of [-1,1]){
   const mid=s*(W+3.95)/2,span=W-3.95;
   if(style==='lights'){
    for(let n=0;n<13;n++){
     const y=1.4+n*.45;
     box(mid,y,z,span,.42,.18,0x392732);
     if(!(n%3))led(mid,y,z+.13,span,.048,.06,n%2?red:gold);
    }
    label('767',mid,4,z+.22,4.6,1.69,gold);
   }
   if(style==='diamond'){
    for(let n=-2;n<=2;n++)arc(mid,4,z,2.74+n*.36,0,pi*2,4,n%2?red:gold,.22);
    arc(mid,4,z+.2,1.64,0,pi*2,4,ivory);
   }
   if(style==='star'){
    for(let n=0;n<5;n++){
     const a=n*pi*.4+pi/2;
     slat(mid+Math.cos(a)*1.06,4+Math.sin(a)*1.06,z,6.56,.19,.12,gold,a+pi/2,true);
    }
    for(let n=0;n<3;n++)led(mid,.37+n*.27,z,span,.085,.08,red);
   }
   if(style==='palace'){
    for(let n=-1;n<=1;n++){
     const x=mid+3.57*n;
     box(x,4,z,3.44,7.86,.42,0x720f20);
     for(const k of [-1,1]){
      post(x+1.57*k,4,z+.32,.19,7.97,brass);
      for(let j=0;j<17;j++)post(x+1.57*k,.4+j*.43,z+.52,.092,.11,ivory,true);
     }
     for(let j=0;j<3;j++)arc(x,4.82,z+.29,1.4-j*.22,0,pi,16,j%2?ivory:gold);
     led(x,3.14,z+.28,.24,4.43,.06,red);
    }
   }
   if(style==='blue'){
    for(let n=-3;n<=3;n++){
     const x=mid+n*.9;
     slat(x,3.96,z,.3,7.96,.28,0x344966,-s*.18);
     slat(x,3.96,z+.15,.067,7.96,.08,n%2?gold:red,-s*.18,true);
    }
    for(let n=0;n<3;n++)led(mid,7.61+n*.23,z+.26,span,.071,.075,gold);
   }
   if(style==='rick'){
    box(mid,4,z,span,8,.24,0xcfb8a1);
    for(let j=-2;j<=2;j++){
     const x=mid+j*1.32;
     box(x,3.84,z+.18,1.21,6.9,.14,black);
     for(let n=0;n<7;n++)box(x,.95+.93*n,z+.27,1.08,.83,.055,0x743544);
    }
    for(let n=-1;n<=1;n++)led(mid,7.53+n*.21,z+.31,span,.05,.055,red);
   }
  }
 }
 const curtains=(x,z,n)=>{
  for(let j=0;j<n;j++){
   post(x+j*.32,4,z,.23,7.95,j%2?0x86162a:0x53102a);
   post(x+j*.32,1.32,z,.245,.065,brass);
  }
 };
 const screen=(x,y,z,w,h,score)=>{
  box(x,y,z,w+.28,h+.27,.2,black);
  led(x,y,z+.11,w,h,.035,0x14694f);
  for(let j=-4;j<=4;j++)led(x+j*w/10,y,z+.139,.02,h,.015,ivory);
  for(let j=0;j<16;j++){
   const t=j*pi/8;
   led(x+Math.sin(t)*w*.28,y+Math.cos(t*3)*h*.28,z+.16,.13,.13,.02,j%2?0xf66c3a:ivory);
  }
  label(score,x,y-h*.38,z+.19,w*.6,h*.23,ivory);
 };
 if(f.stairs||f.cut){
  // Ribbed divider on the public side of the stair.
  for(let n=-7;!f.patio&&n<=7;n++){
   const x=W-4.55,z=n*1.12;
   box(x,3.94,z,.11,7.8,1.05,style==='rick'?0x5f2631:0x24355e);
   led(x-.08,3.94,z,.065,4.84+2.7*Math.cos(n*.83),.063,n%2?gold:red);
  }
 }
 if(f.skyline){
  for(let j=-14;j<=14;j++){
   const h=1.7+Math.abs(Math.cos(j*12.53+j*j*1.22))*4.65;
   box(j*.81,h/2,-D+.32,.78,h,.18,black);
   led(j*.81,h,-D+.46,.78,.09,.09,j%2?red:gold);
   for(let k=0;k<3;k++)for(let n=1;n*.34<h-.25;n++)
    if((n*7+j+3*k)%5)led(j*.81+.19*(k-1),n*.34,-D+.43,.085,.13,.045,(j+n)%3?0xffcc78:red);
  }
  label(title,0,4.75,-D+.66,9.85,2.25,red);
  for(let j=-2;j<=2;j++)ring(0,7.21,j*3,1.53,30,j%2?red:gold);
  for(const s of [-1,1])for(let n=-4;n<=4;n++)led(s*3.2,.053,n*1.49,.09,.017,1.32,n%2?red:gold);
 }
 if(f.facets){
  for(let j=-2;j<=2;j++){
   const x=j*4.86,z=f.rear+.55;
   for(let n=0;n<3;n++)arc(x,3.9,z,2.46-n*.26,0,2*pi,4,n%2?gold:red);
  }
  label(title,0,3.95,f.rear+.78,5.4,1.2,gold);
  for(let j=0;j<12;j++){
   const t=j*pi/6;
   post(3.5*Math.cos(t),6.81,3.5*Math.sin(t)-2,.071,1.56,j%2?red:gold,true);
  }
  for(let n=0;n<6;n++)ring(0,6+n*.26,-2,3.5-n*.34,8,n%2?red:gold);
  for(let j=-3;j<=3;j++)for(const s of [-1,1])
   led(0,.055,6+j*.6,5,.017,.064,s<0?red:gold,s*.83);
 }
 if(f.kitchen){
  for(let j=0;j<10;j++){
   const a=pi*j/5;
   slat(1+3*Math.sin(a),6.51,-2.5+3*Math.cos(a),.05,1.48,.05,brass,0);
   led(1+2.66*Math.sin(a),5.89,-2.5+2.66*Math.cos(a),.145,.1,3.26,j%2?gold:red,a+(j%2?-.63:.63));
  }
  label(title,0,3.99,f.rear+.45,5.56,1.44,red);
  for(let n=0;n<5;n++)arc(0,4,f.rear+.27,1.8+.255*n,0,pi,32,n%2?gold:red);
  const x=-W+2,z=-D+3.4;
  box(x,1.26,z,1.5,.15,5.1,steel);
  box(x,3.54,z,1.71,.56,4.85,steel);
  led(x,3.23,z,.25,.05,4.53,ivory);
  for(let j=-2;j<=2;j++){
   post(x,1.36,z+j,.38,.053,black);
   post(x,1.5,z+j,.31,.26,steel);
   box(x+.43,1.57,z+j,.46,.05,.09,black);
  }
  for(let j=0;j<12;j++)for(let k=0;k<7;k++)
   box(-8.7+.3*(j%2)+k*.97,1.25+j*.21,-D+.31,.93,.19,.11,0x566575);
  for(let k=0;k<4;k++){
   const u=-7.9+1.37*k;
   box(u,2.8,-D+.47,.045,.95,.06,black);
   post(u,2.36,-D+.54,.21,.31,k%2?brass:steel);
  }
  label('Kitchen',-5,4.9,-D+.41,4.6,1.22,ivory);
  for(let n=0;n<4;n++){
   box(-1.2,n*.85+1,-D+3.5,1.1,.08,4.8,steel);
   for(let j=-2;j<=2;j++)for(let k=0;k<5;k++)post(-1.2,n*.85+1.1+k*.064,-D+3.5+j,.36,.052,ivory);
  }
 }
 if(f.theatre){
  curtains(-14.5,-D+.54,91);
  for(const s of [-1,1]){
   curtains(s*8.3-1,-6.74,7);
   for(let j=0;j<4;j++){
    const x=s*(7+j*.33);
    post(x,3.95,-6.21,.18,7.9,brass);
    for(let n=0;n<17;n++)post(x,1+n*.39,-5.99,.066,.11,ivory,true);
   }
   for(let n=-2;n<=2;n++){
    fixture(s*5.26,7.35,n*3.6,1.21,7.21,n%2?gold:red);
    post(s*5.26,7.56,n*3.6,.52,.32,brass);
   }
  }
  for(let j=0;j<5;j++)for(let n=-10;n<=10;n++){
   const x=6.9*n/10,y=6.77+j*.2-.91*Math.pow(n/10,2);
   slat(x,y,-6.16,.72,.124,.32,j%2?gold:red,-.026*n,true);
  }
  // Red dot matrix behind the main stage.
  for(let n=-26;n<=26;n++)for(let j=0;j<17;j++)
   led(.272*n,1.1+.29*j,-D+.88,.13,.14,.06,Math.sin(n*.29+j*.64)>.5?0xff2529:0x920d25);
  label(title,0,3.93,-D+.98,10.2,2.3,gold);
  for(let n=0;n<5;n++)ring(0,7.29-n*.34,5,3.35-n*.42,40,n%2?gold:ivory);
 }
 if(style==='blue'){
  if(f.dj){
   for(const s of [-1,1]){
    screen(s*6.4,4.51,-D+.42,5.59,3.28,'NY   21  /  17');
    for(let j=0;j<6;j++)slat(s*(3+j*.56),4,-D+.27,.13,8,.13,j%2?red:gold,-s*.36,true);
    post(1+s*1.8,1.48,-D+4,.5,.16,black);
    post(1+s*1.8,1.59,-D+4,.19,.05,steel);
   }
   for(let n=-13;n<=13;n++)led(1+n*.222,.75,-D+4.76,.155,.32+.6*Math.abs(Math.cos(n*.7)),.04,n%2?red:gold);
   label(title,0,4.45,-D+.49,6.95,1.59,red);
  }else{
   screen(.1,3.55,f.rear+.29,5.15,2.92,'NY   97  /  94');
   label(f.name,-1,4.8,D-.32,8,2,red,pi);
  }
  for(let n=0;n<7;n++){
   const z=9-n*2.8;
   led(-1,6.97,z,14,.19,.27,n%2?red:gold);
   for(const s of [-1,1])slat(-1+s*6.3,5.93,z,.17,2.51,.26,n%2?red:gold,-s*.59,true);
  }
 }
 if(style==='rick'){
  if(f.patio){
   for(let n=-10;n<=10;n+=4)for(let j=0;j<9;j++){
    const x=n+Math.sin(j*2)*1.4,z=-D+1+Math.cos(j*3)*.36;
    post(x,1.39,z,.21,1.8+Math.sin(j),j%2?0x267947:0x769f41);
   }
   for(let n=-3;n<=3;n++){
    const x=n*3.65;
    for(let j=0;j<12;j++){
     const t=j*pi/6;
     post(x+Math.cos(t)*.53,1.37,-D+1+Math.sin(t)*.51,.14,1.1+Math.sin(t*3)*.35,0x426543);
    }
    post(x,2.13,-D+1,.18,.32,ivory,true);
   }
   for(let j=-1;j<=1;j++){
    for(const s of [-1,1])post(s*8,2.74,9*j,.085,5.48,black);
    for(let n=-16;n<=16;n++){
     const y=4.62+.003*n*n;
     slat(n*.5,y,j*9,.52,.034,.043,black,n*.012);
     if(n%2===0)post(n*.5,y-.12,j*9,.1,.24,ivory,true);
    }
   }
   return;
  }
  if(f.velvet||f.dinner){
   curtains(-12.5,-D+.56,79);
   label(f.velvet?title:f.name,0,4.72,-D+1,9,2.12,gold,0,f.velvet?
     'W E S T    3 3 R D    S T R E E T':'N E W    Y O R K');
   for(let n=-2;n<=2;n++)for(let k=0;k<3;k++)
    arc(n*5,2.94,-D+.89,2.38-k*.17,0,pi,32,k%2?gold:red);
   for(const [x,z]of f.seats){
    post(x,5.94,z,.027,3.69,brass);
    post(x,4.11,z,.56,.41,ivory,true);
    post(x,4.35,z,.6,.08,brass);
   }
  }
  if(f.crystal){
   label(f.name,0,4,f.rear+.23,5.6,1.45,gold);
   for(let k=0;k<5;k++){
    const r=3.28-k*.51;
    ring(0,7.32,-1,r,32,brass);
    for(let n=0;n<28;n++){
     const a=n*pi/14,h=.68+k*.29+.24*Math.cos(a*7);
     post(Math.cos(a)*r,7.3-h/2,-1+Math.sin(a)*r,.053,h,n%3?ivory:gold,true);
    }
   }
  }
 }
}
