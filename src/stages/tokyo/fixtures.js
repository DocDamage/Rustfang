// Both the camera and the first contact build parts from these same dimensions.
import {shopFitting} from './shops.js';
export function furniture(q,o,box){
  const {cx:x,cz:z,minY:y}=(o.profile??o.shapes[0]);
  if(shopFitting(o,box)||equipment(q,o,box))return;
  const wood=0xad6941,slate=0x28314a,cream=0xffedcd;
  switch(o.model){
    case 'plant':
      q.drum(x,z,y,y+.6,.26,.37,7,0xc96946);
      q.drum(x,z,y+.55,y+1.18,.09,.5,7,0x36735c);
      q.drum(x,z,y+1.18,y+1.84,.5,.09,7,0x628940);break;
    case 'sofa':
      box(0,.25,0,2,.44,1,0x273755);
      box(0,.67,.45,2,.75,.23,0x2a6684);
      for(const s of [-1,1]){
        box(.46*s,.53,0,.86,.18,.84,0x378db2);
        box(.92*s,.61,0,.17,.45,1,0x27546f);
      }break;
    case 'bed':
      box(0,.21,0,2,.42,1.86,wood);
      box(0,.56,0,2,.31,1.82,cream);
      box(0,.72,.28,2.01,.095,1.25,0x475fa2);
      for(const s of [-1,1])box(s*.5,.78,-.66,.73,.16,.36,cream);
      break;
    case 'bookcase':case 'rack':
      box(0,1.06,.33,2,2.12,.24,slate);
      for(let i=0;i<5;i++){
        box(0,i*.44+.14,0,2,.09,.74,wood);
        for(let j=0;j<6;j++)box(j*.31-.78,i*.44+.32,0,.26,.26+.05*(j%2),.35,
          [0xca6557,0xe7b555,0x53c1be,0xe6e1ca][(j+i)%4]);
      }break;
    case 'crate':
      box(0,.81,0,2,1.62,1.3,wood);
      for(const s of [-1,1])box(.62*s,.81,0,.086,1.64,1.34,slate);break;
    default:
      box(0,.78,0,2,.115,1.1,wood);
      for(const s of [-1,1])box(.84*s,.38,0,.09,.78,.91,slate);
      if(o.model==='desk'){
        box(0,1,.3,.12,.42,.08,slate);box(0,1.25,.32,.94,.55,.08,slate);
        box(0,1.25,.27,.87,.47,.04,0x38cce3,1);
        box(0,.85,-.12,.74,.04,.21,0x252838);
        box(0,.45,-.59,.58,.14,.52,slate);box(0,.69,-.8,.58,.56,.1,slate);
      }else{
        box(0,.94,0,.28,.24,.28,cream);
        for(const s of [-1,1])box(.56*s,.85,0,.36,.055,.36,cream);
      }
  }
}

function equipment(q,o,box){
  const model=o.model,s=o.profile??o.shapes[0],wood=0xa26949,oak=0xc78b5c,cream=0xece3ca,blue=0x27536c,
    white=0xf4f0dc,dark=0x1e2734,brass=0xe0ae55,metal=0x889aa6,teal=0x1b827f;
  function drawers(n,w,v,y,height){
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*w;
      box(x,y,v,w-.025,height,.05,oak);
      box(x,y+.25*height,v-.04,.16,.03,.035,brass);
    }
  }
  switch(model){
    case 'sewing':
      box(0,.83,0,2,.12,1,oak);
      for(const u of [-.81,.81])box(u,.39,0,.1,.78,.9,metal);
      box(0,.96,0,1,.11,.46,cream);box(.34,1.27,0,.32,.66,.42,white);
      box(0,1.53,0,1.04,.25,.42,white);box(-.41,1.35,0,.22,.34,.37,white);
      box(-.41,1.09,0,.027,.19,.03,dark);box(.24,1.74,0,.1,.19,.1,0xbc3958);
      box(-.48,1.025,-.14,.69,.025,.52,0x367794);break;
    case 'yarn':case 'thread':case 'fabric':{
      box(0,.98,.38,2,1.96,.17,wood);
      const palette=[0xcf3860,0xf58b67,0xe6bf62,0x91c467,0x27b5ac,0x4973ae,0x9b5896,0xf0e0b3];
      const rows=model==='fabric'?1:4;
      for(let j=0;j<rows;j++){
        box(0,.12+j*.48,0,2,.08,.86,oak);
        for(let i=0;i<8;i++){
          const col=palette[(i+j*3)%8],u=i*.24-.84;
          if(model==='fabric'){
            box(u,.96,0,.21,1.55+(i%3)*.095,.42,col);
            box(u,.44,-.23,.2,.11,.04,cream);
          }else{
            const X=s.cx+u*s.cos,Z=s.cz-u*s.sin,h=s.minY+j*.48+.17;
            q.drum(X,Z,h,h+.22,.075,.132,7,col);
            q.drum(X,Z,h+.22,h+.37,.132,.073,7,col);
            box(u,j*.48+.35,-.105,.2,.082,.042,cream);
          }
        }
      }
      break;
    }
    case 'cabinet':
      box(0,.15,0,.88,.3,.26,wood);drawers(2,.42,-.13,.15,.26);break;
    case 'console':
      box(0,.47,0,.87,.92,.49,wood);drawers(2,.4,-.24,.48,.85);
      box(0,1.04,0,.27,.21,.24,cream);box(0,1.22,0,.36,.23,.18,0x518840);break;
    case 'kitchen':
      box(0,.46,.46,2,.91,.81,wood);drawers(4,.49,.052,.45,.81);
      box(0,.93,.43,2.07,.084,.9,cream);box(.5,.975,.43,.65,.02,.49,metal);
      box(.52,1.13,.73,.045,.31,.045,metal);box(.52,1.26,.59,.045,.04,.31,metal);
      box(-.5,.98,.43,.72,.04,.55,dark);
      for(const u of [-.68,-.32])box(u,1.01,.43,.21,.02,.3,0xb34938);
      box(0,1.78,.63,2,.52,.41,wood);drawers(4,.49,.42,1.78,.47);
      box(0,1.49,.55,1.83,.024,.17,0xffdb96,1);break;
    case 'media':
      box(0,.25,.4,2,.49,.63,wood);drawers(3,.65,.08,.27,.39);
      box(0,.6,.41,.13,.32,.18,dark);box(0,1.15,.41,1.8,1,.11,dark);
      box(0,1.15,.33,1.68,.87,.06,0x467495,1);box(0,1.04,.29,1.64,.13,.025,0xec9e70,1);break;
    case 'wardrobe':case 'copier':case 'ticket':case 'nurse':
      box(0,.96,.36,1.76,1.92,.86,model==='wardrobe'?wood:blue);
      if(model==='wardrobe')drawers(3,.56,-.07,.99,1.81);
      else{
        box(0,1.34,-.08,1.56,.94,.055,cream);box(-.26,1.38,-.12,.85,.55,.06,0x4ab8cc,1);
        box(.51,1.42,-.13,.36,.16,.07,dark);box(0,.63,-.085,1.25,.22,.055,dark);
        box(0,.55,-.21,.76,.044,.34,white);
      }break;
    case 'bath':
      box(-.34,.24,0,1.27,.48,1.6,white);box(-.34,.48,0,1.09,.026,1.4,0x68b8c0);
      box(.65,.45,.53,.66,.9,.65,white);box(.65,1.43,.79,.65,.82,.06,0x82afb8);
      box(.65,.93,.55,.49,.04,.43,0xb0c7cd);break;
    case 'bench':case 'booth':
      for(const u of [-.68,.68])box(u,.24,0,.09,.48,.72,metal);
      box(0,.53,0,1.91,.19,.74,wood);box(0,.82,.33,1.9,.6,.11,wood);
      for(const u of [-.6,0,.6])box(u,.68,-.04,.55,.13,.57,model==='booth'?0xbc4342:teal);break;
    case 'scope':
      box(0,.08,0,.67,.16,.65,dark);box(0,.76,0,.18,1.43,.18,metal);
      box(0,1.5,.1,.54,.44,.84,blue);
      for(const u of [-.13,.13]){
        box(u,1.5,-.39,.16,.16,.25,dark);box(u,1.5,.53,.2,.2,.04,0x77dce0,1);
      }break;
    case 'medical':
      box(0,.38,0,.56,.76,.61,metal);box(0,.77,0,2,.24,1,white);
      box(-.09,.94,0,1.63,.14,1,0x75bfbd);box(.71,.99,0,.4,.22,.78,cream);
      box(-.87,.87,.41,.044,1.74,.044,metal);box(-.76,1.51,.41,.31,.39,.12,white);break;
    case 'curtain':case 'board':
      box(0,1.24,0,2,1.35,.09,model==='board'?0x164841:teal);
      for(const u of [-.81,.81])box(u,.95,0,.09,1.9,.1,wood);
      box(0,.58,-.08,2,.06,.18,oak);break;
    case 'meeting':case 'student':
      box(0,.74,0,1.98,.1,1.08,oak);
      for(const u of [-.76,.76])box(u,.34,0,.1,.68,.86,dark);
      for(const u of [-.5,.5])for(const j of [-1,1]){
        box(u,.24,j*.68,.1,.48,.1,metal);box(u,.46,j*.68,.52,.12,.43,blue);
        box(u,.71,j*.88,.52,.6,.08,blue);box(u,.82,j*.24,.31,.04,.24,white);
      }break;
    case 'counter':case 'workbench':case 'altar':
      box(0,.46,0,1.95,.92,.83,model==='altar'?0x882f23:wood);
      box(0,.95,0,2.07,.12,1.04,model==='altar'?brass:cream);
      box(.45,1.14,0,.48,.28,.41,dark);box(.45,1.34,.04,.61,.31,.06,teal,1);
      for(const u of [-.8,-.6,-.4])box(u,1.16,.1,.14,.3,.14,brass);
      break;
    default:return false;
  }
  return true;
}
