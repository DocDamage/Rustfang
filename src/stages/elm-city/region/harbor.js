import {site,steel,stone,gold,blue,cream,brick,wood,red,glass,green} from './kit.js';
export function harbor(p){
  const apron=site(p,2460,4540,0,2.55);
  apron.frame(98,55,13,glass,34);apron.sign('TWEED • NEW HAVEN',0,28.2,12);
  for(const s of [-1,1]){
    apron.box(s*36,0,15,4,0,1.3,steel);
    for(let j=-2;j<=2;j++)apron.box(s*36+j*3,0,1.8,1,1.3,1,wood);
    for(let u=0;u<4;u++)apron.box(s*29,u*4+7,14,1,0,1,blue);
    const hangar=site(p,2460+s*92,4540);
    hangar.frame(64,58,18,stone,40);
    for(let j=-3;j<=3;j++)hangar.paint(j*8,0,.9,59,18.6,.38,cream);
    const jet=site(p,2460+s*92,4595);
    jet.box(0,0,5,28,1.7,4,cream);
    jet.box(0,15,4,3,2,2,glass);jet.box(0,-12,1,6,5,6,blue);
    for(const k of [-1,1]){
      jet.box(k*10,0,18,5,3,.7,cream,k*.32);
      jet.box(k*8,1,3,7,1,2.4,blue);
      jet.box(k*2,6,.5,1,0,2,steel);
      for(let i=-8;i<=10;i+=2)jet.paint(k*2.51,i,.12,1,4,.8,blue);
    }
  }
  const tower=site(p,2527,4480);
  tower.box(0,0,8,8,-2,26,stone);
  tower.box(0,0,16,16,24,2,steel);tower.box(0,0,14,14,26,5,glass);
  tower.box(0,0,16,16,31,1,cream);tower.box(0,0,.4,.4,32,8,steel);
  for(let j=-6;j<=6;j+=3)for(const k of [-1,1]){
    tower.paint(j,k*7,.3,.4,26,5,steel);tower.paint(k*7,j,.4,.3,26,5,steel);
  }
  // Low runway edge lamps and centreline marks follow the surveyed ground.
  for(let j=-20;j<=18;j++){
    const t=site(p,2256-j*1.8,5100+j*36,-.05);
    t.paint(0,0,.75,10,.09,.06,cream);
    for(const k of [-1,1]){
      const [x,z]=t.at(k*22,0);
      t.paint(k*22,0,.55,.55,p.colliders.land.heightAt(x,z)-t.y,.42,gold);
    }
  }
  for(let i=0;i<4;i++){
    const crane=site(p,774+i*56,2830,.05);
    for(const s of [-1,1])for(const k of [-1,1])crane.box(s*9,k*10,2,2,-3,29,gold);
    crane.box(0,0,23,24,25,3,steel);
    crane.box(0,9,4,72,28,3,gold);
    crane.box(0,13,5,5,21,5,glass);
    for(const k of [-1,1])crane.paint(k,34,.2,.2,12,16,steel);
    crane.box(0,34,5,3,11,1,steel);
    if(!i)crane.sign('PORT OF NEW HAVEN',0,12.3,26);
    for(let j=0;j<4;j++){
      const t=site(p,774+i*56,2870+18*j);
      for(const k of [-1,1])for(let n=0;n<=((i+j)%3);n++){
        const col=[blue,red,green,gold][(i+j+n)%4];
        t.box(k*12,0,5,13,n*3.7,3.7,col);
        for(let h=-6;h<=6;h++)t.paint(k*14.5,h,.16,.22,n*3.7+.2,3.2,steel);
      }
    }
  }
  // A moored freighter west of the CT shoreline. The gangway climbs from quay to cargo deck.
  const ship=site(p,676,2870,0,0);
  ship.box(0,0,32,116,-5,10,red);
  for(let j=0;j<6;j++)ship.box(0,60+j*4,31-j*5,4,-4,9,steel);
  ship.box(0,-39,28,24,5,13,cream);
  ship.box(0,-39,32,17,18,4,glass);ship.box(0,-39,34,18,22,.8,cream);
  ship.box(0,-40,.6,.6,23,12,steel);ship.box(0,-40,12,1,32,.5,steel);
  for(const k of [-1,1]){
    ship.box(k*9,-53,4,5,5,20,red);
    ship.box(k*9,-53,4.2,5.2,25,1,steel);
    for(let i=0;i<4;i++)if(i!==2)ship.box(k*10,-15+i*19,8,16,5,i%2?6:3,i%2?blue:gold);
  }
  const start=Math.min(4.9,p.colliders.land.heightAt(764,2893));
  ship.box(52,23,10,72,start,5-start,stone,-Math.PI/2,true,true);
  ship.sign('ELM CITY FREIGHT',0,-26,14);
  for(let i=0;i<7;i++){
    const truck=site(p,-375-i*12,1797+i*18,-.98);
    truck.box(0,0,8,3,.6,3,[brick,gold,blue,green][i%4]);
    truck.box(4.8,0,2,3,.6,2.3,cream);truck.paint(5.9,0,.3,2.8,1.8,1,glass);
    truck.paint(0,1.55,6,.2,1.7,1.4,steel);truck.box(0,2,6,1,1.5,.2,wood);
    for(let k=-3;k<=3;k++)truck.paint(k,2,.98,1.3,3,.18,k%2?red:cream);
    for(const s of [-1,1])for(const k of [-1,1])truck.box(k*3,s*1.4,1,.5,0,1,steel);
    truck.sign(['TACOS','LOBSTER','AREPAS','PIZZA','CHURROS','BBQ','ICE CREAM'][i],0,1.6,4.1);
  }
  for(let i=0;i<11;i++){
    const pier=site(p,-370+i*5,1850+i*3,1.03,3.6);
    pier.box(0,0,9,6,-.55,.55,wood);
    for(const k of [-1,1])pier.box(k*4,0,.55,.55,-9,10,stone);
    if(!i)pier.sign('LONG WHARF',0,0,3.5);
  }
}
