import {site,street,replace,steel,stone,gold,green,blue,cream,brick,wood,red} from './kit.js';
const tau=Math.PI*2;
export function heights(p){
  const m=site(p,854,-2066);
  for(let i=0;i<5;i++)m.box(0,0,13-i*1.6,13-i*1.6,i*.6,.6,stone);
  m.box(0,0,5,5,3,8,stone);
  for(const s of [-1,1])for(const t of [-1,1])m.box(s*2,t*2,1,1,11,17,cream);
  m.box(0,0,3.4,3.4,11,17,stone);
  m.box(0,0,6,6,28,1,cream);m.box(0,0,1.5,1.5,29,4,green);
  for(const s of [-1,1])for(let i=0;i<6;i++)m.paint(s*(.8+i*.36),0,.44,1,31+i*.38,2.4,green);
  m.sign('EAST ROCK',0,2.7,6);
  const cave=site(p,-3980,-2684,.4);
  for(const s of [-1,1])for(let i=0;i<5;i++)
    cave.box(s*(6+i*.6),i*4-9,6,6,-5,12+i%3,stone,i*.45);
  cave.box(0,0,17,12,6,3,stone,.12);cave.sign('WEST ROCK RIDGE',0,6.8,7);
  replace(p,1186843);
  street(p,-3906,-2240,3,-.21);
  replace(p,1215961);
  const x=-3823,z=-517,y=5.42,r=-.64;
  const field=site(p,x,z,r,y);
  field.paint(0,0,61,113,0,.08,green);
  for(let v=-50;v<=50;v+=5)field.paint(0,v,49,.17,.09,.05,cream);
  for(const s of [-1,1]){
    field.paint(s*24.5,0,.22,100,.08,.06,cream);
    field.paint(0,s*54,49,8,.08,.05,blue);
    field.box(0,s*59,.36,.36,0,4,gold);
    field.box(0,s*59,7,.32,4,.3,gold);
    for(const k of [-1,1])field.box(k*3.4,s*59,.26,.26,4,6,gold);
  }
  for(let i=0;i<48;i++){
    if(i%12===0)continue;
    const a=i*tau/48,s=Math.sin(a),c=Math.cos(a);
    const [u,v]=field.at(72*s,95*c);
    const seat=site(p,u,v,r+a,y);
    for(let j=0;j<15;j++){
      const d=(j-7)*3.35,w=(49+j*3.35+23*s*s)*tau/48+.35;
      seat.box(0,d,w,3.5,-1,2+j*.94,j%4?stone:blue);
      seat.paint(0,d,w,1,1+j*.94,.26,j%3?blue:cream);
    }
  }
  const board=site(p,...field.at(0,-98),r,y);
  for(const k of [-1,1])board.box(k*12,0,1,1,0,23,steel);
  board.box(0,0,32,2,17,9,blue);board.sign('YALE BOWL',0,1.2,22);
}
export function hamden(p){
  for(const side of [-1,1])for(const i of [-1.5,-.5,.5,1.5])
    street(p,1030+i*122,-8200+side*67,5,side===1?Math.PI:0,true);
  const lake=site(p,100,-4050,0,30);
  for(let j=0;j<33;j++){
    lake.box(0,-j*5,11,4.96,-.42,.5,wood);
    for(const k of [-1,1])lake.box(k*5,-j*5,.6,.6,-8,13,brick);
  }
  lake.box(0,-80,13,166,5,.55,red);lake.sign('LAKE WHITNEY',0,4.2,4.4);
  for(const k of [-1,1]){
    const lodge=site(p,100+k*27,-4050);
    lodge.frame(24,27,9,brick,9);
    for(let j=0;j<5;j++)lodge.box(0,0,26-j*5,29,9.6+j*.8,.8,green);
  }
  const tower=site(p,2350,-13585);
  for(const k of [-1,1]){
    tower.box(k*9,0,2,21,-1,16,stone);
    for(const j of [-1,1])tower.box(j*6,k*10,6,2,-1,16,stone);
    tower.box(0,k*10,6,2,6,9,stone);
    for(let i=-9;i<=9;i+=3){
      tower.box(i,k*10,1.6,2,15,1.7,stone);
      tower.box(k*9,i,2,1.6,15,1.7,stone);
    }
  }
  tower.box(0,0,18,20,14,1,stone);tower.sign('SLEEPING GIANT',0,11.2,9);
  tower.box(-5,-32,7,44,0,15,gold,0,true,true);
  tower.box(-5,-10,7,2,14,1,stone);
}
