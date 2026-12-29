// The collision pass supplies box only. Decoration is generated in the near render pass.
const coal=0x171324,wood=0x66343c,wine=0x9e1742,ivory=0xffedc7,metal=0xc4b996;
export function nightShop(room,{box,decorate}){
  const {W,D,style,red}=room.club;
  box(0,0,W*2,2*D,8,.36,coal);
  box(0,-D,W*2,.3,0,8,wood);
  for(const k of [-1,1]){
    box(k*W,0,.35,2*D,0,8,coal);
  }
  box(0,D+1.2,9,3,5.56,.24,coal);
  function unit(name,x,z,w,d,h,col){
    box(x,z,w,d,0,h,col);
    decorate?.(name,x,z,w,d,h);
  }
  if(style==='diner'){
    unit('counter',-6,0,2.4,19,1.18,red);
    unit('kitchen',-W+1.25,0,1.6,21,1.35,metal);
    for(let i=-4;i<=4;i++)unit('stool',-3.5,i*2,.64,.64,.84,wine);
    for(let i=-2;i<=2;i++){
      unit('table',7,i*5,4,1.45,.9,wood);
      for(const k of [-1,1])unit('seat',7,i*5+k*1.7,4,.9,.6,wine);
    }
  }else if(style==='pool'||style==='cards'){
    for(const k of [-1,1])for(let j=-1;j<=1;j++){
      const x=k*W*.49,z=j*D*.51;
      unit(style,x,z,style==='pool'?2.35:3.36,style==='pool'?4.25:2.24,.99,wood);
      if(style==='cards')for(const s of [-1,1])unit('stool',x,z+s*1.82,.75,.75,.7,wine);
    }
    unit('cashier',0,-D+1.75,7,1.4,1.28,wood);
  }else{
    unit('cashier',0,-D+2,Math.min(8,W),1.33,1.19,wood);
    const n=D>10?3:2;
    for(const k of [-1,1])for(let j=0;j<n;j++){
      const z=-D+5.5+j*(2*D-9)/(n-1);
      unit(style,k*W*.56,z,Math.min(W*.48,3.8),2.45,
        style==='ink'?.7:style==='gallery'?1.15:1,style==='ink'?wine:coal);
    }
  }
}
export function shopDetails(room,{box,post,label,fixture}){
  const {W,D,red,gold,title,style}=room.club;
  const lit=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,true);
  const tags={diner:'BURGERS   /   SHAKES   /   24 HR',records:'VINYL   /   NEW & USED',ink:'TATTOO   /   PIERCING',
    cards:'POKER   /   CASHIER',pool:'BILLIARDS   /   OPEN LATE',costume:'COSTUMES   /   FEATHERS',
      gallery:'NEON   /   STAGE HISTORY'};
  label(title,0,5.12,-D+.28,Math.min(12,W*1.4),2.55,red,0,tags[style]);
  box(0,.004,0,W*2,.055,D*2,0x3e2b3d);
  for(const k of [-1,1]){
    for(const y of [.28,3.2,6.7])lit(k*(W-.23),y,0,.12,.065,D*2,y===3.2?gold:red);
    for(let z=-D+2;z<D-1;z+=3.8){
      const x=k*(W-.31);
      box(x,4.85,z,.12,2.62,3,wood);
      box(x-k*.1,4.85,z,.15,2.5,2.85,coal);
      for(let j=-5;j<=5;j++){
        const h=.33+1.62*Math.abs(Math.sin(z*.23+j*.31));
        lit(x-k*.22,3.83+h/2,z+j*.22,.05,h,.077,j%3?red:gold);
      }
    }
  }
  for(let z=-D+2;z<D;z+=4){
    box(0,7.6,z,W*2,.42,.58,wood);
    lit(0,7.36,z,W*1.94,.052,.14,red);
    for(const x of [-W*.58,W*.58])fixture(x,7,z,1.75,6.8,gold);
  }
  function decorate(type,x,z,w,d,h){
    const b=(u,y,v,a,t,l,c,lamp=false)=>box(x+u,y,z+v,a,t,l,c,0,lamp);
    const p=(u,y,v,r,t,c,lamp=false)=>post(x+u,y,z+v,r,t,c,lamp);
    b(0,h+.03,0,w+.08,.06,d+.08,metal);
    if(type==='pool'||type==='cards'){
      const pool=type==='pool';
      b(0,h+.075,0,w-.19,.05,d-.19,pool?0x0b9166:0x164362);
      for(const k of [-1,1]){
        b(0,h+.115,k*d*.47,w,.12,.13,wood);
        b(k*w*.47,h+.115,0,.13,.12,d,wood);
        if(pool)for(let i=-1;i<=1;i++)p(k*(w/2-.13),1.17,i*(d/2-.12),.118,.032,coal);
        p(k*.5,6.24,0,.024,3,metal);
      }
      b(0,4.75,0,1.6,.32,.9,pool?0x148262:wine);
      b(0,4.56,0,1.44,.06,.78,ivory,true);
      if(pool){
        for(let i=0;i<5;i++)for(let j=0;j<=i;j++)p((j-i/2)*.144,1.15,-1+i*.13,.071,.13,[ivory,gold,wine,coal][(i+j)%4]);
        p(.17,1.15,1,.074,.148,ivory);
        b(.85,1.15,.15,.043,.044,3.1,ivory);
      }else{
        for(let j=-2;j<=2;j++){
          b(j*.29,1.105,0,.24,.025,.37,ivory);
          b(j*.29,1.125,.08,.076,.02,.074,j%2?red:coal);
          for(let i=0;i<4+j;i++)p(j*.23,1.113+i*.045,-.55,.093,.043,i%2?gold:red);
        }
      }
    }else if(type==='counter'||type==='kitchen'){
      for(let i=-4;i<=4;i++){
        if(type==='counter'){p(0,h+.2,i*2,.16,.37,ivory);p(0,h+.43,i*2,.04,.18,red);}
        else {b(0,2,i*2,1.35,1,1.9,coal);b(.69,2,i*2,.035,.78,1.57,gold,true);}
      }
      for(const k of [-1,1])b(k*w/2,h-.26,0,.07,.085,d,ivory,true);
    }else if(type==='seat')b(0,1.03,Math.sign(z-Math.round(z/5)*5)*.39,w,1,.27,wine);
    else if(type==='table'){
      for(const k of [-1,1]){p(k*.87,1,0,.37,.04,ivory);p(k*1.5,1.13,0,.13,.38,red);}
      p(0,5.6,0,.034,4.2,metal);p(0,3.6,0,.45,.5,gold,true);
    }else if(type==='stool')p(0,h+.14,0,.46,.18,wine);
    else if(type==='cashier'){
      b(0,1.49,0,.8,.54,.26,coal);b(0,1.5,.143,.68,.38,.05,blue,true);
      for(const k of [-1,1])p(k*1.65,1.74,0,.12,.9,ivory,true);
    }else if(type==='ink'){
      b(0,1,0,w*.52,.6,1.9,coal);b(0,1.46,-.87,1.7,.94,.35,wine);
      p(1.49,1.8,0,.067,2.3,metal);b(.9,2.9,0,1.32,.077,.09,metal);p(.34,2.8,0,.42,.17,ivory,true);
      for(let i=-3;i<=3;i++)p(-1.46,1.2,i*.21,.072,.27,i%2?gold:red);
    }else if(type==='records'){
      for(let j=-1;j<=1;j++)for(let i=-5;i<=5;i++){
        b(j*1.16,1.51,i*.205,1.02,1,.055,[red,metal,ivory,gold,coal][(i+j+6)%5]);
        if(i===5)for(let u=-4;u<=4;u++)b(j*1.16+u*.092,1.51,1.07,.102,.85*Math.sqrt(1-u*u/21),.02,coal);
      }
    }else if(type==='costume'){
      for(const k of [-1,1])p(k*1.67,2.1,0,.055,2.2,metal);
      b(0,3.19,0,3.4,.08,.09,metal);
      for(let j=-5;j<=5;j++){
        b(j*.28,2.28,0,.19,1.5,.86,[wine,gold,red,ivory,coal][(j+5)%5]);
        p(j*.28,3.05,0,.032,.36,metal);
      }
    }else if(type==='gallery'){
      p(0,1.3,0,1.08,.14,gold,true);
      for(let i=-9;i<=9;i++){
        const a=i*.15,r=1.46+.18*Math.sin(i+z);
        for(let j=1;j<13;j++)p(Math.sin(a)*r*j/12,1.54+Math.cos(a)*r*j/12,0,.079,.18,i%2?red:gold,j>10);
      }
      b(0,1.23,1.18,1,.27,.09,ivory);
    }
  }
  nightShop(room,{box(){},decorate});
}
const blue=0x45cdea;
