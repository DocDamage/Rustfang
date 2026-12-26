// Yorkside public dining areas. Local reporting (The Politic, A Slice of Community) identifies
// the campus prints, sports photographs and bulldog over the kitchen. Diners describe booths
// beyond the kitchen. The service opening, seats and spacing are estimates, not surveyed plans.
const walnut=0x562c24,oak=0x975634,edge=0xc9844c,coffee=0x362427,brown=0x713927,cream=0xffedca;
const steel=0xb9bec3,pearl=0xfff7dd,black=0x24222a,blue=0x253769,poppy=0xb02d37,gold=0xdbae59;

function pendant({post,H},x,v){
  post(x,v,.118,.102,H-.097,H,coffee,8);
  post(x,v,.013,.013,2.45,H-.096,coffee,6);
  post(x,v,.082,.049,2.412,2.508,gold,8);
  post(x,v,.267,.072,2.198,2.441,0x3e7460);
  post(x,v,.27,.268,2.174,2.203,gold);
  post(x,v,.239,.244,2.148,2.175,pearl);
  post(x,v,.044,.107,2.066,2.15,0xffdfa6,8);
}

function meal({post,box},x,z,variant){
  post(x,z,.267,.285,.793,.819,steel,16);
  post(x,z,.256,.269,.821,.855,0xd8853f,16);
  post(x,z,.241,.235,.856,.866,0xb33628,16);
  post(x,z,.223,.233,.865,.873,0xf9c775,16);
  for(let j=0;j<10;j++){
    const a=j*2.4,r=.058*Math.sqrt(j),u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    post(u,v,.039,.04,.873,.882,j%3||variant?poppy:0x4b6936,7);
  }
  for(let i=0;i<4;i++)box(x,z,.478,.004,.882,.884,0x8b492a,false,i*Math.PI/4);
  for(const k of [-1,1]){
    const u=x+k*.422;
    post(u,z,.125,.152,.792,.816,pearl);
    post(u,z,.126,.133,.816,.823,cream);
    post(u,z+k*.242,.045,.06,.793,.963,0x85342a,8);
    post(u,z+k*.242,.059,.061,.963,.981,pearl,8);
    post(u+.025,z+k*.242,.008,.008,.981,1.034,poppy,5);
  }
}

function place(r,x,z,index,booth){
  const {box,post,solid}=r;
  const w=booth?1.78:1.373;
  box(x,z,w,.894,.712,.781,walnut);
  box(x,z,w-.02,.871,.78,.792,edge);
  box(x,z,w-.061,.837,.792,.793,0xb57b57);
  for(const k of [-1,1]){
    post(x+.426*k,z,.048,.045,.047,.712,coffee,7);
    post(x+.426*k,z,.196,.138,.008,.049,coffee,8);
    if(booth){
      const v=z+k*.718;
      box(x,v,1.88,.526,.052,.385,walnut);
      box(x,v,1.902,.531,.381,.481,brown);
      box(x,v-k*.263,1.88,.026,.398,.426,edge);
      box(x,v+k*.208,1.898,.142,.454,1.057,oak);
      box(x,v+k*.145,1.826,.078,.486,.971,walnut);
      box(x,v+k*.212,1.945,.174,1.053,1.093,edge);
      for(let j=-3;j<=3;j++)box(x+.254*j,v+k*.089,.211,.039,.532,.939,brown);
      for(const side of [-1,1])box(x+.931*side,v, .057,.547,.053,.49,oak);
    }else{
      for(const side of [-1,1]){
        const u=x+.351*side,v=z+k*.667;
        box(u,v,.452,.474,.416,.477,walnut);
        box(u,v,.429,.451,.476,.519,brown);
        for(const a of [-1,1]){
          box(u+.188*a,v-.192*k,.043,.048,.016,.423,coffee);
          box(u+.188*a,v+.192*k,.043,.048,.016,.937,coffee);
        }
        for(const h of [.621,.762,.905])box(u,v+.193*k,.414,.047,h-.048,h+.034,oak);
      }
    }
  }
  solid(x,z,booth?1.906:1.389,booth?1.994:1.824,0,booth?1.087:.934);
  const u=x+(x>0?.697:-.697);
  if(booth){
    box(u,z,.153,.171,.795,.977,steel);
    box(u,z,.125,.026,.951,1.022,pearl);
    for(const d of [-.132,.132]){
      post(u,z+d,.042,.041,.795,.896,d>0?cream:poppy,7);
      post(u,z+d,.043,.027,.896,.931,steel,7);
    }
  }
  if(index%3===0)meal(r,x,z,index%2);
  else{
    box(x,z,.224,.299,.795,.808,cream,false,.18);
    for(let j=-2;j<=2;j++)box(x+j*.063,z-.013*j,.013,.19,.808,.811,j===2?poppy:oak,false,.18);
  }
  pendant(r,x,z);
}

// Ink miniatures in walnut frames: college towers, striped jerseys and rows of team portraits.
function gallery({L,R,H,box,quad,sign},k){
  const x=k<0?L:R;
  box(x-k*.031,10.46,.058,20.87,.002,.919,walnut);
  box(x-k*.064,10.46,.127,20.87,.875,.945,oak);
  box(x-k*.044,10.46,.084,20.87,H-.121,H,walnut);
  const patch=(v,y,w,h,d,c)=>{
    const p=(i,j)=>[x-k*d,y+h*j*.5,v+w*i*.5];
    quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],c);
  };
  for(let j=0;j<17;j++){
    if(k<0&&j>5&&j<12)continue;
    const v=.844+j*1.196,y=1.972+.113*Math.cos(j*1.62),kind=(j+k+1)%4;
    const w=kind===0?.784:1.069,h=kind===0?1.06:.783;
    box(x-k*.052,v,.079,w,y-h/2,y+h/2,coffee);
    patch(v,y,w-.064,h-.062,.096,kind===0?gold:cream);
    patch(v,y,w-.142,h-.151,.103,kind===0?blue:kind===2?0x8d7965:0x7292a0);
    if(kind===0){
      patch(v,y,.352,.487,.109,pearl);
      patch(v,y+.159,.495,.151,.111,pearl);
      patch(v,y+.167,.467,.021,.117,poppy);
      patch(v,y-.116,.19,.069,.116,blue);
      patch(v,y-.052,.19,.027,.116,blue);
      for(const d of [-1,1])patch(v+.143*d,y-.021,.023,.199,.117,blue);
      sign(x-k*.122,v,y+.338,.473,.132,'YALE',cream,blue,k<0?'left':'right');
    }else if(kind===2){
      for(let j=0;j<7;j++)patch(v-.357+j*.119,y-.126,.093,.256,.114,walnut);
      patch(v,y+.101,.223,.426,.119,oak);
      for(const d of [-1,0,1]){
        patch(v+d*.084,y+.281,.045,.062,.122,cream);
        patch(v+d*.069,y+.132,.02,.145,.126,coffee);
      }
    }else{
      for(let m=0;m<2;m++)for(let i=0;i<6;i++){
        const a=v+(i-2.5)*.139+.025*m,b=y+.102-m*.21;
        patch(a,b,.097,.121,.11+.003*m,i%2&&kind===1?poppy:blue);
        patch(a,b+.093,.068,.066,.112+.004*m,0xe9bd8a);
      }
      patch(v,y-.243,.629,.024,.124,cream);
    }
  }
}

function figure({box,post},u,v,y){
  // Original ceramic bulldog on the pass shelf, facing the front dining room.
  box(u,v,.576,.338,y,y+.041,walnut);
  for(const d of [-1,1])for(const l of [-1,1]){
    post(u+.168*d,v+l*.101,.046,.053,y+.041,y+.204,cream,6);
  }
  box(u,v,.474,.246,y+.162,y+.315,cream);
  box(u+.158,v,.052,.282,y+.181,y+.339,blue);
  box(u+.214,v-.036,.214,.261,y+.214,y+.409,pearl);
  for(const d of [-1,1]){
    box(u+.214+d*.107,v-.063,.06,.101,y+.349,y+.427,oak);
    box(u+.214+d*.054,v-.171,.023,.021,y+.334,y+.363,black);
  }
  box(u+.214,v-.168,.146,.104,y+.235,y+.318,cream);
  box(u+.214,v-.23,.056,.035,y+.292,y+.324,coffee);
}

function service(r){
  const {box,post,solid,sign}=r;
  // Wraparound oak counter and a stainless pass between the two seated sections.
  box(-2.042,8.431,5.521,.896,.014,1.088,walnut);
  box(-2.042,8.431,5.594,.964,1.088,1.174,edge);
  box(.334,11.48,.781,5.527,.012,1.087,walnut);
  box(.334,11.48,.881,5.451,1.086,1.168,edge);
  solid(.334,11.48,.844,5.53,0,1.127);
  solid(-2.042,8.431,5.521,.925,0,1.137);
  for(let i=0;i<14;i++)box(-4.568+.386*i,7.964,.341,.034,.147,.914,oak);
  for(let i=0;i<13;i++)box(.745,9.12+i*.391,.041,.346,.144,.926,oak);
  for(let i=0;i<4;i++){
    box(-4.482+i*.971,8.474,.069,.081,1.167,2.341,oak);
    if(i<3)box(-3.997+i*.971,8.456,.881,.074,2.118,2.269,cream);
  }
  box(-3.032,8.432,3.145,.233,2.289,2.394,edge);
  figure(r,-2.979,8.439,2.396);
  box(-.236,8.353,.546,.437,1.175,1.226,black);
  box(-.236,8.394,.049,.065,1.217,1.509,steel);
  box(-.236,8.329,.53,.048,1.292,1.576,black);
  box(-.236,8.295,.464,.031,1.331,1.543,blue);
  for(let j=0;j<4;j++)box(-1.133,8.341,.562,.458,1.18+j*.073,1.249+j*.073,cream);
  for(let j=0;j<3;j++)post(-4.02+j*.768,8.326,.151,.139,1.178,1.232,pearl);
  box(-2.376,14.106,4.906,.168,.01,3.14,0xd9bc91,true);
  box(-4.429,11.448,.678,5.034,.003,2.328,steel,true);
  box(-2.958,13.463,2.217,.983,.01,1.894,0x716761,true);
  for(let i=0;i<2;i++){
    const y=.414+.686*i;
    box(-2.958,12.947,2.078,.092,y,y+.622,steel);
    box(-2.958,12.886,1.857,.05,y+.133,y+.441,coffee);
    box(-2.958,12.864,1.711,.047,y+.178,y+.33,0xe27e36);
    box(-2.958,12.819,1.799,.097,y+.483,y+.54,black);
  }
  box(-2.958,13.508,2.604,1.457,2.109,2.397,steel);
  box(-2.958,13.505,1.442,.782,2.397,3.181,0x807973);
  sign(-2.82,13.976,2.659,2.546,.451,'YORKSIDE PIZZA',cream,walnut);
  sign(.805,11.752,.676,2.457,.384,'TAKE OUT',pearl,0x385b46,'left');
}

export function yorkside(r){
  const {box,sign,D}=r;
  gallery(r,-1);gallery(r,1);
  for(let i=0;i<3;i++){
    const z=1.536+i*2.35;
    place(r,-3.697,z,i,true);
    place(r,-.73,z+.183,i+3,false);
  }
  service(r);
  for(let i=0;i<2;i++)for(const k of [-1,1])place(r,k*3.686,16.793+i*2.315,i+(k+1),true);
  box(0,D-.052,9.5,.088,.013,1.134,walnut);
  box(0,D-.096,9.54,.157,1.102,1.196,oak);
  sign(0,D-.109,2.113,3.487,.584,'YORKSIDE PIZZA',cream,0x87312e);
  sign(0,D-.112,1.565,1.297,.286,'EST 1969',walnut,cream);
}
