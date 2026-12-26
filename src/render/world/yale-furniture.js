// Local furniture axes come from the same footprints the vehicle solver uses.
import { train,fig,sculpture,fountain,rose } from './yale-art.js';
const navy=0x1c3964,brass=0xc8a06a,wood=0x9f6840,steel=0xa6b5ba,ink=0x30323b;
const white=0xf6f2e5,blue=0x267099,walnut=0x744127,maple=0xdba96f,green=0x277d70;
const fascia={
  information:['I N F O R M A T I O N','Yale New Haven Hospital'],
  smilow:['S M I L O W','Patient & Visitor Registration'],
  raphael:['S A I N T   R A P H A E L','Information Center'],
  admitting:['W E S T   P A V I L I O N','Pediatric Admitting'],
  resources:['N O R T H   P A V I L I O N','Patient & Family Resource Center'],
  pharmacy:['A P O T H E C A R Y','Pharmacy'],
};
function counter(f,style,w,d,h,r){
  const {box,post,label}=f;
  const src=style==='raphael',kid=style==='admitting',dark=style==='information';
  const cut=src?green:kid?0x933637:dark?white:ink,panel=src?walnut:dark?wood:maple;
  const [name,service]=fascia[style],z=-d/2;
  box(0,d/2-.09,w,.16,0,3.17,0xe2d8b8);
  box(0,d/2-.2,w,.29,.93,1.02,wood);
  for(let i=-1;i<=1;i++){
    box(i*(w/2-.27),d/2-.24,.17,.14,0,1.03,walnut);
    post(i*w*.3,0,.11,.11,2.93,2.98,0xfff0bc);
  }
  box(0,0,w,d,2.98,3.43,0xe8d9be);
  box(0,0,w,d+.04,3.41,3.47,brass);
  label(0,z-.006,3.21,w*.68,.375,name,0xe8d9be,navy);
  label(0,d/2-.177,2.19,w*.76,.46,service,0xe2d8b8,navy);
  if(dark)label(0,d/2-.178,1.8,w*.49,.29,'YaleNewHavenHealth',0xe2d8b8,blue);
  box(0,z+.44,w-.16,.73,0,h-.16,panel);
  box(0,z+.39,w-.17,.7,.01,.14,ink);
  box(0,z+.37,w-.06,.78,h-.22,h-.17,steel);
  box(0,z+.37,w-.06,.79,.28,.315,brass);
  for(const side of [-1,1]){
    for(const s of [.21,.29,.37])post(side*w*s,z+.19,.021,.021,h-.16,h-.05,ink,7);
    box(side*.416*w,z+.37,w*.145,.77,.08,h-.23,src?maple:panel);
    const x=side*w*.208;
    post(x,z+.58,.076,.064,h,h+.19,ink);
    box(x,z+.59,.53,.073,h+.12,h+.46,ink);
    box(x,z+.547,.43,.04,h+.22,h+.28,0x535859);
    box(x-.53,z+.22,.24,.11,h,h+.28,white);
    for(let i=0;i<3;i++)box(x-.53,z+.154,.17,.017,h+.08+i*.06,h+.099+i*.06,blue);
  }
  box(0,z+.41,w,.85,h-.063,h,cut);
  for(const x of [-1,0,1])box(x*w*.345,z+.056,.034,.044,.22,h-.24,brass);
  if(src){
    for(const x of [-1.71,1.71]){
      post(x,d/2-.33,.08,.13,1.01,1.41,green);
      for(let j=0;j<8;j++)post(x+.13*Math.cos(j*2.2),d/2-.33+.1*Math.sin(j),.096,.076,
        1.37+j*.038,1.49+j*.038,[0xf4da91,0xb53743,green,white][j%4],7);
    }
  }
}
function shop(f,style,w,d,r){
  const {box,post,label}=f;
  const bakery=style==='cafe',canteen=style==='cafeteria',kitchen=bakery||canteen;
  const backing=kitchen?walnut:0x42453f;
  const title=style==='boutique'?'The Boutique':r.id==='yale-atrium'?'Atrium Gift Shop':'Glass Door Gift Shop';
  const name=bakery?'PASTRY      •      CROISSANTS      •      ESPRESSO':canteen?'C A F E T E R I A':title;
  const z=-d/2;
  box(0,d/2-.11,w,.18,0,2.95,backing);
  box(0,0,w,d,2.67,3.03,kitchen?walnut:wood);
  box(0,.01,w,d+.05,3.01,3.09,brass);
  box(0,z+.07,w-.11,.06,2.58,2.65,0xffdf89);
  label(0,z-.009,2.84,Math.min(5.91,w-.4),.35,name,kitchen?walnut:wood);
  const colors=[0xa3472b,0xeac567,0x817154,0x4c9478,0xc37252,0x54819e,0xc84c42,0xdeac3c];
  for(let i=0;i<5;i++){
    const x=w*(i-2)*.2;
    box(x,d/2-.36,w*.19,.38,0,.66,wood);
    for(let j=0;j<3;j++){
      const y=.65+j*.59;
      box(x,d/2-.41,w*.192,.49,y,y+.061,brass);
      for(let k=0;k<5;k++){
        const jx=x+(k-2)*w*.033,b=y+.074,color=colors[(i*5+j*2+k)%colors.length];
        if(kitchen){
          post(jx,d/2-.44,.085,.078,b,b+.31,color,7);
          post(jx,d/2-.44,.044,.044,b+.31,b+.39,white,7);
        }else{
          box(jx,d/2-.44,w*.029,.21,b,b+.28+(i*j+k)%4*.045,color);
          box(jx,d/2-.44,.036,.22,b,b+.31,white);
          box(jx,d/2-.44,w*.03,.23,b+.145,b+.18,white);
        }
      }
    }
    box(x-w*.095,d/2-.39,.065,.54,.66,2.67,brass);
  }
  if(kitchen){
    box(0,z+.56,w-.14,1.07,0,.92,bakery?wood:maple);
    box(0,z+.54,w,1.11,.89,.98,ink);
    box(0,z+.52,w-.07,1.02,.014,.17,walnut);
    for(let i=-1;i<=1;i++){
      const x=i*w*.31;
      post(x,z+.56,.023,.023,2.17,2.72,ink);
      post(x,z+.56,.21,.082,2.06,2.21,ink);
      post(x,z+.56,.18,.18,2.045,2.06,0xffecab);
      box(x,z+.51,w*.27,.85,1.48,1.54,steel);
      for(const side of [-1,1])box(x+side*w*.131,z+.21,.036,.041,.98,1.49,steel);
      for(let j=0;j<2;j++){
        const b=1+j*.23;
        box(x,z+.57,w*.258,.74,b,b+.038,steel);
        for(let k=-3;k<=3;k++)post(x+k*w*.032,z+.44,.117,.076,b+.038,b+.164,
          [0xcb843e,0x90572c,0xe4b259,0xffdb8d][(i+j+k+6)%4],8);
      }
    }
    label(0,z-.012,.51,w*.22,.37,bakery?'CAFÉ':'D I N I N G',bakery?0x9c3320:green);
  }
}
function chair({box},kid){
  const seat=kid?0x3e7d97:0x506d78;
  box(0,0,.71,.69,.24,.38,ink);box(0,-.06,.65,.59,.37,.485,seat);
  box(0,.307,.69,.13,.39,.91,seat);
  box(0,.219,.63,.08,.51,.85,kid?0x5fa0ac:0x638594);
  for(const x of [-.37,.37]){
    for(const z of [-.28,.31])box(x,z,.052,.052,.004,.64,wood);
    box(x,0,.079,.73,.62,.695,maple);
  }
}
function lift({box,label},style,w){
  const church=style==='chapel',b=church?walnut:steel;
  box(0,0,w,.17,0,2.99,ink);
  for(const u of [-1.46,1.46]){
    for(const s of [-1,1]){
      const x=u+s*.45;
      box(x,-.138,.87,.16,0,2.44,b);
      box(x,-.222,.49,.04,.23,2.27,church?wood:0xbdc6c6);
    }
    box(u,-.18,1.89,.28,2.38,2.49,brass);
    box(u+1.18,-.12,.13,.16,.79,1.16,brass);
    box(u+1.18,-.21,.082,.04,.92,1,white);
  }
  label(0,-.14,2.74,3.34,.4,church?'Chapel':'Elevators   /   1');
}
export function hospitalFurnishing(f,style,w,d,h,r){
  const {box,post}=f;
  if(fascia[style])return counter(f,style,w,d,h,r);
  if(['gifts','cafe','cafeteria','boutique'].includes(style))return shop(f,style,w,d,r);
  switch(style){
    case 'silver':case 'maple':
      post(0,0,w*.48,w*.48,0,h,style==='maple'?maple:steel,22);
      for(const y of [0,1.13,3.29])post(0,0,w*.5,w*.5,y,y+(y?.044:.17),0x6a7379,22);
      post(0,0,w*.51,w*.74,h-.39,h-.11,white,22);
      break;
    case 'chair':return chair(f,r.id==='yale-childrens');
    case 'lifts':case 'chapel':return lift(f,style,w);
    case 'tree':case 'fig':return fig(f,w);
    case 'sculpture':return sculpture(f);
    case 'fountain':return fountain(f);
    case 'train':return train(f,w);
    case 'rotunda':
      post(0,0,1.1,1.1,.02,1.05,walnut,26);
      post(0,0,1.16,1.16,1.05,1.12,green,26);
      for(const y of [.14,.68,.98])post(0,0,1.12,1.12,y,y+.042,brass,26);
      rose(f);break;
    case 'table':
      post(0,0,.28,.29,.02,.11,ink);post(0,0,.07,.072,.1,.73,steel);
      post(0,0,.56,.56,.73,.82,wood);post(0,0,.56,.56,.82,.85,white);
      for(const z of [-.71,.71]){
        box(0,z,.44,.42,.39,.46,maple);
        box(0,z*1.23,.42,.064,.41,.83,maple);
        for(const a of [-.17,.17])for(const b of [-.14,.14])box(a,z+b,.032,.032,0,.39,steel);
      }
      break;
  }
}
