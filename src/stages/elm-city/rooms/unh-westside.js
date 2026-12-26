// Design Collective's ground-floor cutaway. The quad-facing corridor links dining to
// the classroom block and turns into the common room wing at the east stair.
import { finishes,porcelain,graphite,alloy,oak,navy,warm } from './unh-finishes.js';

const rust=0xc15332,teal=0x297b96,flax=0xe6cd75,plum=0x713741,cream=0xf8ecd4;
const umber=0x845539,grey=0x918e83,blue=0x33516a,sky=0x9db7c8,sides=[-1,1];

function windowBand({box,H},a,b,v){
  const n=Math.ceil((b-a)/1.78),w=(b-a)/n;
  for(let j=0;j<n;j++){
    const x=a+w*(j+.5);
    box(x,v,w,.141,.279,H-.213,blue,true);
    box(x,v,w-.081,.18,1.119,H-.269,sky);
    box(x,v,w-.081,.187,1.123,1.753,j%3?0x7290a2:0x668496);
    box(x,v,w-.081,.179,.311,1.086,0x586f7e);
    box(x-w/2,v,.069,.224,.239,H-.191,alloy);
  }
  for(const h of [.275,1.079,2.976])box((a+b)/2,v,b-a,.242,h,h+.047,porcelain);
}

function tulip({box,post,solid,quad},u,v,rot,col,scale=1){
  const s=scale;
  const x=d=>u-d*Math.sin(rot),z=d=>v+d*Math.cos(rot);
  post(u,v,.074,.032,.079,.417,alloy,8);
  for(const a of [rot-.79,rot+.79])box(u,v,.566*s,.046,.03,.079,graphite,false,a);
  post(u,v,.248*s,.289*s,.379,.476,col,12);
  // A swept bucket shell, with a rounded lip tapering down to the seat at both ends.
  function curve(i,outer,top){
    const a=1.384*i/8,h=Math.cos(a),d=(.268+outer*.029+top*.055)*s;
    return [u-d*Math.sin(rot+a),.426+top*(.076+.38*s*h),v+d*Math.cos(rot+a)];
  }
  for(let i=-8;i<8;i++){
    for(const k of [0,1]){
      quad([curve(i,k,0),curve(i,k,1),curve(i+1,k,1),curve(i+1,k,0)],col);
    }
    quad([curve(i,0,1),curve(i,1,1),curve(i+1,1,1),curve(i+1,0,1)],col);
  }
  solid(x(.031),z(.031),.51*s,.559*s,0,.817,rot);
}

function table({post,solid},x,z,r=.51,h=.742){
  post(x,z,.292,.258,0,.053,graphite);
  post(x,z,.096,.039,.051,h,alloy);
  post(x,z,r,r,h,h+.043,porcelain,20);
  solid(x,z,r*1.82,r*1.82,0,h);
}

function dining(r){
  const {box,sign,floor,wall,plank,lamp,strip}=r;
  floor(-64.71,9.74,-27.11,25.94,0xc1b49b);
  wall(-64.71,9.74,-64.71,25.94);
  wall(-64.71,25.94,-15.23,25.94);
  wall(-64.71,9.74,-27.11,9.74);
  windowBand(r,-64.5,-49.86,9.866);
  windowBand(r,-64.5,-60.69,25.824);
  // Long servery with upper menu panels, warming rail, islands and wire pendants.
  wall(-60,20.63,-38.5,20.63,oak);
  wall(-60,20.63,-60,25.92);
  wall(-38.5,20.63,-38.5,25.92);
  plank(-49.24,18.94,21.34,.94,0xba7a4c,0,1.068);
  box(-49.24,19.03,21.33,1.65,2.818,3.69,umber,true);
  for(let i=0;i<6;i++){
    const x=-58.08+3.52*i;
    const label=['SALAD','DESSERT','FOOD ON DEMAND','PICK UP','DRINKS','ORDER'][i];
    sign(x,18.193,3.137,3.21,.391,label,warm,umber);
    box(x,18.431,3.473,.056,.109,1.012,i%2?oak:0xc18a5d);
    box(x,18.387,3.469,.034,.889,.947,alloy);
    for(const dir of [-1,1]){
      const u=x+dir*.671;
      box(u,20.442,1.16,.202,1.607,2.455,graphite);
      box(u,20.331,1.044,.027,1.665,2.393,i%2?navy:teal);
      for(let j=0;j<4;j++){
        const y=1.734+j*.133;
        box(u-.127,20.303,.562,.025,y,y+.047,cream);
        box(u+.344,20.303,.164,.025,y,y+.047,flax);
      }
    }
    for(const j of [-1,1]){
      lamp(x+j*.879,18.36,.216,2.263);
      box(x+j*.645,19,.854,.442,1.111,1.166,alloy);
      box(x+j*.645,19,.767,.346,1.167,1.185,j<0?umber:rust);
      box(x+j*1.35,18.7,.046,.041,1.114,1.556,alloy);
    }
    box(x,18.741,3.495,.31,1.556,1.609,alloy);
    strip(x,16.41,1.16,.156);
  }
  for(let i=0;i<5;i++){
    const u=-62.44+i*2.994;
    table(r,u,12.274,.504);
    for(let j=0;j<4;j++){
      const t=j*Math.PI/2;
      tulip(r,u-.863*Math.sin(t),12.274+.863*Math.cos(t),t,[teal,flax,rust,teal][(i+j)%4],.915);
    }
    strip(u,12.27,1.021,.23);
  }
  for(const x of [-44.8,-39.6]){
    plank(x,11.25,4.13,.938,oak,0,1.03);
    strip(x,11.25,3.85,.114);
    for(const dir of [-1,0,1]){
      const u=x+dir*1.23;
      box(u,11.427,.147,.174,1.065,1.421,alloy);
      box(u,11.457,.623,.117,1.19,1.665,graphite);
      box(u,11.525,.563,.021,1.216,1.636,navy);
      sign(u,11.551,1.552,.462,.097,'FOD',warm,navy,'front');
      for(let j=0;j<3;j++)box(u+(j-1)*.164,11.558,.136,.034,1.246,1.443,[teal,rust,flax][j]);
    }
  }
  box(-64.553,15.556,.093,9.781,.082,1.041,umber);
  box(-64.408,15.562,.22,9.776,.299,.889,blue);
  box(-64.125,15.559,.537,9.776,.211,.454,teal,true);
  for(let j=0;j<6;j++){
    const u=-62.8+j*.944;
    box(u,10.262,.905,.541,.144,.478,teal,true);
    box(u,10.047,.903,.096,.278,.922,blue);
  }
  sign(-64.577,15.48,2.143,4.667,.489,'FOOD ON DEMAND',warm,rust,'left');
  for(const z of [17.364,21.524,24.28]){
    table(r,-62.21,z);
    for(const k of sides)tulip(r,-62.21,z+.914*k,k===1?0:Math.PI,teal);
    lamp(-62.21,z);
  }
  // Return beside the servery, where the plan narrows to the glazed dining approach.
  wall(-38.47,17.65,-38.47,20.63);
  wall(-38.47,17.65,-15.23,17.65);
  wall(-15.23,17.65,-15.23,25.94);
  wall(-27.11,9.74,-27.11,10.26);
  windowBand(r,-37.75,-28.19,9.871);
  for(let i=0;i<4;i++){
    const u=-35.81+2.239*i;
    strip(u,13.96,.174,1.81);
    box(u,16.97,2.05,1.062,0,.44,teal,true);
    box(u,17.43,2.05,.214,.426,.982,teal);
  }
}

function classroom({box,sign,strip,wall},x,n){
  wall(x,6.46,x,17.65);
  wall(x+8.38,6.46,x+8.38,17.65);
  wall(x,6.46,x+4.79,6.46,0xb68764);
  box(x+6.553,6.46,3.6,.16,2.67,3.69,umber,true);
  box(x+3.782,17.439,6.93,.18,.852,3.233,graphite);
  box(x+3.782,17.329,6.76,.041,.935,3.113,porcelain);
  sign(x+2.5,6.358,2.32,3.1,.478,'CLASSROOM  '+n,warm,graphite);
  for(let i=0;i<4;i++){
    const z=8.39+i*1.761;
    box(x+2.735,z,4.809,.523,.694,.752,oak,true);
    for(let j=0;j<6;j++){
      const u=x+.755+j*.795;
      box(u,z,.066,.444,0,.695,graphite);
      box(u,z-.573,.51,.492,.358,.431,teal,true);
      box(u,z-.761,.487,.111,.427,.891,teal);
      box(u,z-.573,.059,.339,0,.37,alloy);
    }
    strip(x+3.9,z,3.11,.189);
  }
}

export function westside(r){
  const f=finishes(r),{floor,wall,portal,strip,plank}=f,{box,H,sign}=r;
  const m={...r,...f};
  floor(-27.11,1.041,-5.37,17.65,0xb8b5a6);
  floor(-5.37,0,18.45,17.65,0xb8b5a6);
  portal();
  wall(-27.11,1.041,-5.37,1.041);
  wall(-5.37,0,-5.37,1.041);
  wall(-27.11,1.041,-27.11,9.74);
  wall(18.45,0,18.45,17.65);
  wall(-15.23,17.65,18.45,17.65);
  wall(4.64,6.46,18.45,6.46);
  wall(-19.86,6.46,-12.12,6.46);
  wall(-19.86,6.46,-19.86,17.65);
  box(0,.087,r.throat*2,.149,r.clear,H,alloy);
  wall(-5.37,.09,-r.throat,.09);
  wall(r.throat,.09,7.78,.09);
  windowBand(r,-25.65,-5.53,1.149);
  windowBand(r,-5.24,-2.307,.228);
  windowBand(r,2.31,5.37,.228);
  classroom(m,-12.12,1);
  classroom(m,-3.74,2);
  for(let i=0;i<11;i++)strip(-25.029+i*4.09,3.842,2.94,.136);
  for(let i=0;i<3;i++)strip(-23.36,8.11+i*3.796,1.931,.172);
  plank(-16.157,5.992,6.308,.739,oak,0,1.022);
  sign(-16.117,6.364,2.29,4.28,.48,'WESTSIDE HALL',porcelain,navy);
  for(let i=0;i<6;i++){
    const x=-12.382+1.178*i;
    box(x,1.689,1.1,.733,0,.487,i===1?flax:teal,true);
    box(x,1.36,1.103,.195,.47,1.064,i===1?flax:teal);
  }
  dining(m);
}

function lantern({quad,post,H,illuminate},x,v){
  post(x,v,.014,.014,2.77,H,alloy,6);
  function point(i,j){
    const a=Math.PI*(i/11+j*.047),h=Math.PI*(j/12-.5);
    const d=(.441+.051*Math.cos(i*1.57+j)) * Math.cos(h);
    return [x+d*Math.cos(a),2.714+.469*Math.sin(h),v+d*Math.sin(a)];
  }
  for(let i=0;i<22;i++)for(let j=0;j<12;j++){
    quad([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],(i+j)%5?warm:0xe2c9a6);
  }
  illuminate?.(x,v);
}

export function common(r){
  const f=finishes(r),{floor,wall,plank,strip,slab}=f,{box,H,sign,L,R,D}=r;
  floor(L,0,R,D,grey);
  wall(L,0,L,D);
  wall(R,0,R,D);
  wall(L,D,R,D);
  box(.953,D/2,8.106,D,H-.128,H-.019,0xb68863);
  slab(1.29,22.72,6.987,42.257,.011,0x77736d);
  for(let j=0;j<12;j++){
    const v=1.806+j*3.594;
    strip(-4.141,v,.121,3.374);
    strip(-1.328,v,.213,.479,H-.201);
    strip(2.699,v,.213,.479,H-.201);
    box(1,v,7.85,.031,H-.141,H-.121,umber);
    box(R-.125,v,.144,3.56,.533,3.21,blue);
    box(R-.209,v,.062,3.408,1.136,3.11,sky);
    box(R-.24,v,.075,3.406,.668,1.091,0x7290a2);
    box(R-.253,v-1.744,.107,.078,.508,3.221,porcelain);
    box(R-.287,v,.213,3.586,.504,.566,porcelain);
  }
  for(const v of [4.941,22.528,38.864]){
    plank(-.036,v,4.241,1.963,oak,0,1.009);
    for(let i=0;i<5;i++)for(const k of sides){
      const u=-1.626+i*.778;
      r.post(u,v+k*1.386,.033,.033,0,.717,graphite);
      r.post(u,v+k*1.386,.227,.227,.699,.788,plum);
    }
    for(let j=0;j<3;j++)f.lamp(j*1.379-.761,v,.209,2.437);
  }
  for(const v of [14.82,30.466]){
    lantern(r,.761,v);
    table(r,.761,v,.704,.524);
    for(const j of [-1,0,1,2]){
      const t=j*1.247-1.576;
      tulip(r,.761-Math.sin(t)*1.403,v+Math.cos(t)*1.403,t,rust,1.44);
    }
    box(4.099,v,.93,3.926,.083,.426,graphite,true);
    for(const j of [-1,0,1]){
      box(4.064,v+j*1.241,.889,1.197,.422,.543,blue);
      box(4.532,v+j*1.241,.212,1.199,.34,1.059,blue);
    }
    for(const k of sides){
      box(-5.516,v+k*4.487,.186,1.415,0,2.508,umber);
      box(-5.418,v+k*4.487,.046,1.285,.151,2.409,oak);
    }
  }
  sign(-2.825,D-.166,2.21,4.563,.493,'WESTSIDE HALL',cream,rust);
}
