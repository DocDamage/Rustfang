const black=0x191420, bone=0xfce4b2, brass=0xefaf49, blood=0x8c2331;
export function faceDetails(d,o,r,c,t){
  const {hat:h,color:a,trim:b,alt}=d;
  const shades=(lens,frame)=>{
    for(const q of [-1,1]){
      c(frame,q*.124,.265,.319,.236,.046,.236,0,1.57);
      c(lens,q*.124,.265,.345,.176,.038,.176,0,1.57);
      r(bone,q*.124-.025,.29,.368,.019,.087,.013,-.58);
    }
    r(frame,0,.279,.33,.12,.043,.042);
  };
  const whiskers=(color,angle)=>{
    for(const q of [-1,1])o(color,q*.112,.119,.362,.286,.078,.069,q*angle);
  };
  switch(h){
    case 'pomp':r(bone,.118,.181,.334,.149,.046,.026,-.54);o(blood,-.154,.208,.268,.154,.064,.081);break;
    case 'fin':for(let i=-2;i<=2;i++)t(bone,i*.069,.075,.374,.072,.13,.052,0,3.14);break;
    case 'veil':o(black,0,.12,.346,.086,.132,.057);for(let i=-2;i<=2;i++)r(bone,i*.066,.029,.345,.048,.093,.037);break;
    case 'cap':whiskers(0x5a3628,-.46);r(bone,.214,.071,.402,.046,.044,.25);break;
    case 'toad':o(blood,.06,.008,.341,.28,.079,.077);o(blood,.183,.042,.368,.112,.107,.059);break;
    case 'chef':whiskers(black,.31);break;
    case 'horn':r(a,0,.318,.302,.45,.059,.062);r(a,0,.257,.328,.046,.221,.047);break;
    case 'tails':shades(0xb33948,b);break;
    case 'beak':for(const q of [-1,1])t(bone,q*.225,.272,-.145,.151,.446,.16,-q*.3,-.75);break;
    case 'quiff':shades(black,brass);t(black,0,-.074,.248,.218,.32,.184,0,3.14);break;
    case 'flare':r(black,0,.24,.333,.511,.172,.085);r(a,0,.258,.385,.476,.044,.041);break;
    case 'helmet':c(black,-.117,.259,.335,.225,.054,.22,0,1.57);r(black,0,.326,.32,.51,.037,.043,.46);break;
    case 'hardhat':whiskers(0xcac0ac,-.24);for(let i=-2;i<=2;i++)o(0xaaa294,i*.067,-.015,.28,.119,.175,.136);break;
    case 'rail':c(brass,.116,.251,.349,.181,.027,.18,0,1.57);c(black,.116,.251,.366,.129,.021,.13,0,1.57);break;
    case 'moth':shades(0x49728b,bone);for(const q of [-1,1])o(bone,q*.239,.123,.15,.214,.273,.163);break;
    case 'rescue':o(black,0,.095,.316,.406,.216,.201);for(const q of [-1,1])c(b,q*.132,.085,.399,.125,.099,.125,0,
      1.57);break;
    case 'truss':r(brass,0,.371,.302,.458,.044,.058,-.09);o(black,.29,.179,0,.179,.203,.183);break;
    case 'lure':for(let i=-3;i<=3;i++)t(bone,i*.052,.024,.368,.035,.175,.036,i*.125);break;
    case 'curls':o(blood,0,.055,.331,.343,.127,.052);o(black,0,.054,.359,.213,.035,.022);break;
    case 'drill':shades(0x43283b,brass);break;
    case 'vault':for(let i=-3;i<=3;i++)r(brass,i*.056,.064,.366,.042,.109,.04);break;
    case 'prism':t(b,0,.26,.358,.136,.334,.071,0,3.14);break;
    case 'top':whiskers(black,.43);o(blood,0,.194,.357,.157,.149,.137);break;
  }
  if(alt)for(const q of [-1,1])r(b,q*.216,.201,.281,.037,.125,.027,q*.52);
}
export function outfit(d,o,r,c,t){
  const {hat:h,color:a,trim:b,width:w,coat:k}=d;
  const z=.227*w;
  if(['rail','top','veil','vault'].includes(h)){
    r(bone,0,.373,z,.204,.356,.041);
    for(const q of [-1,1])r(k,q*.13,.421,z+.036,.129,.418,.061,-q*.37);
    for(let j=0;j<3;j++)o(brass,0,.217+j*.088,z+.056,.046,.046,.042);
  }else if(['pomp','horn','tails','quiff'].includes(h)){
    for(let j=0;j<3;j++)for(const q of [-1,1])o(d.skin,q*.085,.245+j*.09,z,.163,.113,.084);
    for(const q of [-1,1])r(a,q*.219*w,.378,z,.109,.447,.083,q*.24);
    if(h==='horn')o(brass,0,.064,z+.04,.383,.186,.097);
  }else if(['helmet','rescue','truss','hardhat','cap'].includes(h)){
    for(let j=0;j<4;j++){
      r(k,(j-1.5)*.129,.335,z,.111,.186,.094);r(b,(j-1.5)*.129,.384,z+.055,.099,.052,.028);
    }
    if(h==='helmet')for(let i=0;i<3;i++)c(brass,.08+i*.069,.507,z,.057,.049,.057,0,1.57);
  }else if(h==='curls'||h==='moth'||h==='prism'){
    for(let j=0;j<10;j++){
      const ang=j*Math.PI/5;
      r(j%2?a:k,.244*Math.cos(ang),.018,.244*Math.sin(ang),.18,.384,.063,0,-ang+1.57);
    }
    o(b,0,.463,z,.151,.194,.085);
  }
  if(h==='lure'||h==='toad'||h==='drill')for(let j=0;j<4;j++)r(b,0,.134+j*.076,.304,.339,.028,.068);
  if(h==='chef')for(let i=-1;i<=1;i++)r(blood,.103*i,.231,.336,.046,.144-i*.04,.023,.31);
}
