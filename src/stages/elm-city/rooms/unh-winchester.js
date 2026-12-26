// Winchester floor 1. The stepped link to the gallery is flush for wheels. Furniture is
// arranged in the lobby using the university's Winchester photograph for finishes.
import { finishes,porcelain,navy,graphite,oak,alloy,warm } from './unh-finishes.js';

const maple=0xc18d51,cream=0xefe4d2,upholstery=0x2c536f,base=0x673724;

function lounge({box,post,sign,slab}){
  // A pair of wood-framed sofas against the return with a book table.
  for(const x of [-3.7,-6.52]){
    box(x,1.98,2.26,.67,0,.408,base,true);
    box(x,1.718,2.25,.18,.23,.93,oak);
    for(const t of [-1,1]){
      box(x+t*.532,2.064,1.043,.574,.355,.499,upholstery);
      box(x+t*.532,1.845,1.043,.234,.497,.977,upholstery);
      box(x+t*1.094,2.065,.102,.689,.11,.67,maple);
    }
  }
  box(-5.13,2.692,1.5,.586,.362,.437,maple,true);
  for(const x of [-5.822,-4.44])for(const v of [2.46,2.929])box(x,v,.072,.072,0,.37,maple);
  for(let i=0;i<6;i++){
    const y=.438+i*.015;
    box(-5.372,2.728,.289,.416,y,y+.014,i%2?cream:navy,false,.037*i);
  }
  // L-shaped desk and mail slots. The plan puts the office to the vestibule's rear.
  box(-2.57,6.75,.79,1.234,0,1.046,maple,true);
  box(-2.57,6.75,.84,1.277,1.045,1.131,base);
  box(-3.63,6.389,1.498,.61,0,1.045,maple,true);
  box(-3.63,6.389,1.53,.69,1.044,1.131,base);
  box(-3.67,6.436,.39,.186,1.131,1.174,graphite);
  box(-3.67,6.438,.089,.052,1.17,1.295,graphite);
  box(-3.67,6.425,.526,.051,1.29,1.597,graphite);
  box(-4.98,7.266,2.436,.211,.775,2.146,base);
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
    const x=-6.018+i*.348,y=.798+j*.265;
    box(x,7.152,.329,.05,y,y+.251,0x8e7362);
    box(x-.092,7.119,.088,.012,y+.144,y+.193,cream);
  }
  sign(-5.032,7.289,2.37,2.82,.234,'WINCHESTER HALL',warm,navy);
  post(-2.214,2.068,.123,.123,0,.057,graphite);
  post(-2.214,2.068,.024,.019,.05,1.574,alloy);
  post(-2.214,2.068,.236,.152,1.374,1.679,warm);
  slab(-5.3,3.96,5.143,3.733,.01,0x94735d);
  slab(-5.3,3.96,5,3.59,.014,0x5e4950);
  for(let i=-6;i<=6;i++)slab(-5.3+i*.364,3.96,.029,3.54,.017,0xad8662);
}

function gallery({box,strip,sign}){
  for(const k of [-1,1]){
    const v=10.89+k*1.494;
    for(const x of k<0?[1.9,7.68,13.85,20.27,26.14,32.09,38.27,44.35]:
      [-1.42,7.79,16.74,23.85,30.21,38.26,46.87]){
      box(x,v,1.252,.116,0,2.316,base);
      box(x,v-k*.065,1.087,.034,.015,2.218,oak);
      box(x,v-k*.099,.93,.033,.04,.191,alloy);
      box(x+.364,v-k*.116,.154,.032,.934,.978,alloy);
    }
    box(52.804,10.89+k*.594,.146,1.162,.06,2.366,graphite);
    box(52.704,10.89+k*.594,.078,1.068,.146,2.276,navy);
    box(52.642,10.89+k*.587,.065,.917,.98,1.045,alloy);
  }
  for(let i=-2;i<=9;i++){
    const x=i*5.134+1;
    strip(x,10.89,1.12,.442);
    if(i%2===0)continue;
    box(x,12.399,1.653,.086,.89,1.946,base);
    box(x,12.344,1.534,.042,.956,1.875,0xb38964);
    for(let j=-2;j<3;j++)box(x+j*.273,12.311,.232,.017,1.157,1.57+Math.sin(j)*.12,j%2?porcelain:navy);
  }
  sign(52.826,10.89,2.562,.67,.25,'EXIT',0xffc9aa,0xa4281d,'right');
}

export function winchester(r){
  const f=finishes(r),{floor,wall,strip,portal}=f;
  const {box,sign}=r;
  const partitions=[
    [-1.452,0,-1.452,1.612],[1.452,0,1.452,1.914],
    [1.452,1.914,2.641,1.914],[2.641,1.914,2.641,5.892],[-1.452,1.612,-8.18,1.612],
    [-8.18,1.612,-8.18,1.968],[-8.18,6.54,-8.18,7.417],[-8.18,7.417,-1.96,7.417],
    [-1.96,7.417,-1.96,5.892],[-1.96,5.892,2.641,5.892],[-11.19,1.612,-8.18,1.612],
    [-11.19,1.612,-11.19,12.5],[-8.18,7.417,-8.18,9.28],[-8.18,9.28,52.94,9.28],
    [-11.19,12.5,52.94,12.5],[52.94,9.28,52.94,12.5],
  ];
  for(const p of partitions)wall(...p,cream,base);
  floor(-1.452,0,1.452,1.612,0xb59773);
  floor(1.452,1.914,2.641,5.892,0xac7241);
  floor(-8.18,1.612,1.452,5.892,0xac7241);
  floor(-8.18,5.892,-1.96,7.417,0xac7241);
  floor(-11.19,1.612,-8.18,9.28,0x896657);
  floor(-11.19,9.28,52.94,12.5,0x896657);
  portal();
  for(const x of [-9.75,-6.36,-3.25,0])strip(x,3.65,.444,1.21);
  for(const x of [-9.75,-5.38])strip(x,6.718,1.18,.411);
  for(const v of [1.698,5.809])box(-1.663,v,.147,.178,0,2.516,base,true);
  box(-1.663,3.765,.148,4.248,2.44,2.862,base,true);
  box(-.713,5.758,1.64,.193,.08,2.269,oak);
  box(-.713,5.647,1.39,.079,.965,2.125,0x486272);
  sign(-.713,5.596,1.67,1.12,.246,'RESIDENCE LIFE',warm,navy);
  lounge({...r,...f});
  gallery({...r,...f});
}
