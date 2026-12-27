import {site,replace,steel,stone,gold,green,blue,cream,brick,wood,red,glass} from './kit.js';
export function halls(p){
  replace(p,1215789,1215539,1215775);
  // OSM 72103844 and 42735092 define the long axes. Internal circulation is authored for combat.
  const shop=site(p,-433,1420,-.594,2.81);
  shop.frame(156,106,12,blue,24);shop.sign('IKEA',0,54,10.7);
  for(const k of [-1,1]){
    shop.paint(0,k*53.55,156,.22,8,1.5,gold);
    for(let i=0;i<5;i++){
      const rack=site(p,...shop.at(k*(20+12*i),-23),-.594,2.81);
      for(const j of [-1,1])for(let v=-17;v<=17;v+=8.5)rack.box(j*2,v,.35,.5,0,9,blue);
      for(let h=0;h<=6;h+=3){
        rack.box(0,0,4.6,35,h,.36,red);
        for(let v=-14;v<=14;v+=7)rack.box(0,v,4,6,h+.36,2,wood);
      }
    }
    for(let i=0;i<4;i++){
      const u=k*(22+i*14);
      shop.box(u,24+(i%2?6:-6),.6,30,0,4,cream);
      for(let j=0;j<3;j++){
        const v=12+j*10;
        shop.box(u-k*5,v,6,2,0,.8,i%2?red:green);
        shop.box(u-k*5,v-1,6,.5,.8,1,i%2?red:green);
        shop.box(u-k*5,v+3,4,2,0,.5,wood);
      }
    }
  }
  const station=site(p,-992,1233,-.594,3.8);
  station.frame(27,91,15,brick,13,13);station.sign('UNION STATION',0,46.2,12);
  for(const k of [-1,1]){
    for(let v=-40;v<=40;v+=8){
      station.box(k*10,v,1.3,1.3,0,15,cream);
      station.paint(k*13.91,v,.25,5,10,4,glass);
      if(Math.abs(v)>6)station.box(k*7,v,1.8,5,0,1,wood);
    }
  }
  for(const k of [-1,1]){
    station.box(k*10,46,2.8,3,0,17,stone);
    station.box(k*10,46,3.4,3.6,17,1,cream);
    for(let j=0;j<5;j++)station.box(k*10,46,3.4-j*.6,3.6-j*.6,18+j*.55,.55,green);
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    station.paint(2.1*Math.cos(a),46.2,.66,.35,17+Math.sin(a)*2.1,.66,cream);
  }
  station.paint(0,46.4,.2,.3,17,1.8,cream);
  station.paint(.6,46.4,1.4,.3,17,.2,cream);
  const garage=site(p,-921,1143,-.594,3.6);
  garage.frame(50,63,12,stone,21);
  for(let i=-2;i<=2;i++){
    const train=site(p,...station.at(37,i*25),-.594,3.55);
    train.box(0,0,4,23,1,4,stone);
    train.box(0,0,4.1,23,.5,.6,red);
    for(const k of [-1,1])for(let j=-9;j<=9;j+=3)train.paint(k*2.1,j,.2,2.4,2.6,1.6,glass);
    train.box(-9,0,8,25,-1,1.5,stone);
    train.box(-9,0,.65,.65,0,7,steel);train.box(-9,0,8,25,7,.4,green);
  }
  const hall=site(p,-550,-844,-.32,16);
  hall.frame(65,84,19,brick,19);hall.sign('YALE PEABODY',0,43,15);
  for(const k of [-1,1])for(let j=-3;j<=3;j++){
    hall.box(k*25,j*10,7,6,-2,4,steel);
    hall.box(k*25,j*10,4,4,2,2,[gold,red,glass][Math.abs(j)%3]);
  }
  for(const k of [-1,1]){
    hall.box(k*17,42,8,6,-4,27,brick);
    for(let i=0;i<6;i++)hall.box(k*17,42,9-i*1.4,7-i,23+i*.85,.85,green);
    for(let j=-1;j<=1;j++)hall.paint(k*17+j*2,45.1,1,.35,12,8,glass);
    for(let j=0;j<6;j++)hall.box(k*(12-j),43,2,3,8+j,1,cream);
  }
  // Articulated fossil silhouette with swept tail, rib cage and long neck.
  hall.box(0,0,7,66,-3,4,stone);
  for(let i=-29;i<=29;i++){
    const h=8+Math.max(0,i-8)*.39-Math.max(0,-i-5)*.24;
    hall.paint(Math.sin(i*.16),i,1.15,1.4,h,1,cream);
    if(i>=-8&&i<=8&&i%2===0)for(const k of [-1,1])for(let j=0;j<9;j++){
      const a=j*.32;
      hall.paint(Math.sin(i*.16)+k*3*Math.sin(a),i,.55,.48,h-2.3+2.4*Math.cos(a),.85,cream);
    }
  }
  for(const k of [-1,1])for(const j of [-1,1])hall.box(k*2,j*6,.9,1,1,7,cream);
  hall.box(-1,30,2.2,3,15.6,1.6,cream);
  const rink=site(p,-894,681,-.34,5);
  rink.box(0,0,76,110,-2,2.15,stone);
  rink.box(0,0,35,68,.15,.1,0xc5e1e6);
  rink.paint(0,0,35,.6,.25,.05,red);
  for(const k of [-1,1]){
    for(let i=0;i<9;i++)rink.box(k*(20+i*2),0,2,86,0,1+i*1.1,i%2?blue:red);
    for(const j of [-1,1])rink.box(k*34,j*49,4,4,-3,23,brick);
    rink.box(k*42,0,8,110,0,20,steel,k>0?0:Math.PI,true,true);
    rink.box(k*37,k*51,12,8,19,1,stone);
    rink.paint(0,k*15,35,.6,.25,.06,blue);
    for(let j=-4;j<=4;j++)rink.paint(k*22,j*10,12,.2,20,.08,cream);
  }
  rink.box(0,0,76,110,18,2,steel);rink.sign('NEW HAVEN COLISEUM',0,55.3,18.9);
  rink.box(0,0,10,10,12,6,steel);
  for(const k of [-1,1])rink.paint(0,k*5.1,9,.25,13,4,gold);
}
