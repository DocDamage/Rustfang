// Each fitting shares its local axes and dimensions with the physics owner.
export function shopFitting(o,b){
  const steel=0x697684,oak=0xae7344,black=0x232437,glass=0x81afbc,ivory=0xf3e9d7;
  switch(o.model){
    case 'reinforcement':{
      const s=o.profile??o.shapes[0],h=s.maxY-s.minY;
      for(const j of [-1,1])b(j*s.hx*.64,h*.5,0,s.hx*.62,h,s.hz*1.75,steel);
      for(let i=.18;i<h;i+=.48)b(0,i,0,2*s.hx,.036,2*s.hz,black);
      break;
    }
    case 'locker':{
      const s=o.profile??o.shapes[0],w=2*s.hx,h=s.maxY-s.minY,d=2*s.hz;
      b(0,h*.5,d*.43,w,h,d*.14,steel);
      for(const i of [-1,1])b(i*w*.47,h*.5,0,w*.06,h,d,steel);
      for(let j=0;j<3;j++){
        b(0,(j+.09)*h/3,0,w,.04*h,d,oak);
        b(0,(j+.48)*h/3,0,w*.76,h*.18,d*.72,j===2?0xa44834:0xbca480);
        b(0,(j+.48)*h/3,-d*.37,w*.29,h*.05,d*.04,ivory);
      }
      break;
    }
    case 'apparel':
      b(0,.12,0,2,.2,.75,oak);
      for(const i of [-1,1])b(i*.91,.94,0,.055,1.77,.055,black);
      b(0,1.78,0,1.96,.06,.06,steel);
      for(let i=0;i<9;i++){
        const x=i*.195-.78,c=[0x773549,0x164662,0xe3ba86,0x306967,0xcc5342][i%5];
        b(x,1.68,0,.024,.19,.032,steel);b(x,1.53,0,.084,.11,.69,oak);
        b(x,1.07,0,.135,.86,.54,c);b(x,1.37,0,.143,.33,.86,c);
        b(x,1.32,-.436,.07,.15,.02,ivory);
      }
      break;
    case 'produce':
      b(0,.43,0,2,.86,1.18,oak);
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const x=i*.31-.775,z=j*.37-.37;
        b(x,.98,z,.28,.25,.32,[0xdc6631,0x7eae40,0xd43931][j]);
        b(x,1.12,z,.08,.05,.08,0x486331);
      }
      for(let i=0;i<3;i++)b(i*.63-.63,.84,-.61,.43,.15,.035,ivory);break;
    case 'medicine':case 'chiller':{
      const cold=o.model==='chiller',paint=cold?black:ivory;
      b(0,1,.37,2,2,.18,paint);b(0,1.89,0,2,.22,.78,cold?0x01798f:0x209152,1);
      for(let j=0;j<4;j++){
        b(0,.12+j*.42,0,2,.07,.76,paint);
        for(let i=0;i<8;i++){
          const x=(i-3.5)*.225,y=.30+j*.42;
          b(x,y,0,cold?.15:.205,.28,.23,[0xefb24d,0xf1ece0,0x3485aa,0x9ec567][(i+j)%4]);
          b(x,y,-.12,.14,.095,.025,ivory);
          if(cold)b(x,y+.17,0,.08,.075,.08,steel);
        }
      }
      if(cold)for(const x of [-.93,0,.93])b(x,.96,-.41,.05,1.88,.07,steel);
      break;
    }
    case 'mirror':
      b(0,1.32,.77,1.18,1.26,.14,oak);b(0,1.32,.68,1.04,1.12,.06,glass);
      b(0,.8,.52,1.85,.14,.65,oak);b(0,.24,-.34,.22,.48,.22,steel);
      b(0,.07,-.34,.8,.09,.8,steel);b(0,.54,-.34,.78,.22,.75,black);
      b(0,.85,-.69,.78,.62,.14,black);
      for(const i of [-1,1]){
        b(i*.39,.75,-.34,.1,.23,.6,black);
        b(i*.67,1.33,.62,.06,1.07,.08,ivory,1);
        b(i*.54,1,.45,.14,.26,.14,0xb96342);
      }break;
    case 'treadmill':
      b(0,.17,0,1.03,.26,1.86,steel);b(0,.31,0,.83,.035,1.74,black);
      for(const i of [-1,1]){
        b(i*.46,.79,.65,.075,1.23,.1,black);
        b(i*.46,1.15,.33,.08,.085,.71,steel);
      }
      b(0,1.42,.66,.94,.45,.17,black);b(0,1.48,.56,.52,.22,.04,glass,1);break;
    default:return false;
  }
  return true;
}
