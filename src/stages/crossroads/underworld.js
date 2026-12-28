import {site,steel,glass,brick,cream,stone,red,gold,wood,blue} from '../elm-city/region/kit.js';
export const rooms=[
 ['Abandoned Subway',-800,650],['Yale Society Vault',-400,650],['Downtown Garages',0,650],
 ['New Haven Sewers',400,650],['Harbor Glassway',800,650],
 ['Trolley Graveyard',-800,1050],['Buried New Haven',-400,1050],['Cold War Command',0,1050],
 ['Underground Fight Club',400,1050],['Prototype Lab',800,1050]
];
const dark=0x222935,cyan=0x67fff5;
function tunnel(p,x,z,r,n){
 for(let i=0;i<n;i++){
  const b=site(p,x+i*45*Math.sin(r),z+i*45*Math.cos(r),r);
  b.box(0,0,34,45,12,2,dark);
  b.paint(0,0,32,45,.01,.05,steel);
  for(const s of [-1,1]){
   b.box(16*s,0,2,45,0,12,stone);
   b.paint(s*14.8,0,.5,45,4,.5,gold);
   for(let j=-18;j<=18;j+=9){
    b.paint(14.5*s,j,1,.6,0,12,dark);b.paint(8*s,j,1,5,11.6,.4,cyan);
    b.paint(6*s,j,.25,9,.06,.1,cream);
   }
  }
  for(const c of b.a.collision)c.indestructible=true;
 }
}
function chamber(p,name,x,z,i){
 const b=site(p,x,z),tint=[gold,0x932759,blue,0x5e9971,glass,red,brick,stone,red,cyan][i];
 b.paint(0,0,130,130,.01,.08,dark);
 b.box(0,0,132,132,19,2,steel);
 for(const k of [-1,1]){
  for(const j of [-1,1]){
   b.box(65*k,40*j,2,50,0,19,steel);
   b.box(40*k,65*j,50,2,0,19,steel);
   for(let n=19;n<65;n+=9){
    b.paint(n*k,j*63,2,2,0,19,tint);
    b.paint(k*63,n*j,2,2,0,19,tint);
   }
  }
  if(x-(p.transit.offset??0)===800*k)b.box(k*65,0,2,30,0,19,steel);
  if((k===1&&z===1050)||(k===-1&&z===650&&x!==(p.transit.offset??0)))b.box(0,k*65,30,2,0,19,steel);
  for(let n=-54;n<=54;n+=12){
   b.paint(n,k*31,.8,59,18,.6,steel);b.paint(n,k*31,.6,39,17.8,.2,cream);
  }
 }
 for(const c of b.a.collision)c.indestructible=true;
 b.sign(name.toUpperCase(),0,-14,8);
 b.paint(0,-14.3,12,.5,6.9,2.2,tint);
 for(const s of [-1,1]){
  b.paint(s*5,-14,.2,.2,9,10,steel);
  const a=site(p,x,z+s*34);
  if(i===0||i===5){
   for(const j of [-1,1])a.paint(0,j*2,120,.3,.17,.2,stone);
   for(let u=-58;u<=58;u+=3)a.paint(u,0,.45,6,.09,.12,wood);
   a.box(0,s*10,92,11,0,1.3,stone);
   for(const j of [-1,1]){
    const car=site(p,x+24*j,z+s*34,i===5?.4*j:0);
    car.box(0,0,25,5,.45,4,i===5?red:cream);
    car.paint(0,0,26,5.3,4.45,.6,steel);
    for(let n=-10;n<=10;n+=4)car.paint(n,0,3,5.1,2,1.8,glass);
    for(const k of [-1,1])car.paint(9*k,0,4,4,0,1,dark);
   }
   if(i===5){
    p.transit.relics.push({x:x+20*s,z:z+s*19,found:false});
    for(let n=0;n<12;n++)a.box(-38+5*Math.cos(n*.524),5*Math.sin(n*.524),2,2,1,2,gold,n*.524);
   }
  }else if(i===1||i===6){
   for(let n=-48;n<=48;n+=16){
    if(!n)continue;
    const h=i===1?14:4+Math.abs(n%23)*.6;
    a.box(n,0,3,4,0,h,i===1?wood:brick);
    a.box(n,0,6,6,h,1.5,cream);
    if(i===1)a.paint(n,0,3.2,4.2,6,4,gold);
    else a.box(n+4,4,5,4,0,3,stone,.38);
   }
   if(i===1){
    const door=site(p,x,z+26*s);
    door.box(0,0,30,2,0,13,wood);
    for(let n=-12;n<=12;n+=3)door.paint(n,0,.25,2.2,0,13,gold);
    a.box(0,15*s,9,7,0,2,stone);
    a.paint(0,15*s,3,3,2,4,0xc25bff,.785);
   }
  }else if(i===2){
   a.box(10,0,66,28,7,1,stone);
   a.box(-39,0,16,32,0,8,steel,Math.PI/2,true,true);
   for(let n=-18;n<=42;n+=10){
    a.box(n,s*12,1,1,0,8,gold);
    for(const h of [.1,8])a.paint(n,0,.25,22,h,.05,cream);
   }
  }else if(i===3||i===4){
   const valve=site(p,x,z+40*s);
   valve.box(0,0,90,1,0,12,i===4?0x429fc6:0x486354);
   for(let n=-45;n<=45;n+=9){
    valve.paint(n,0,.7,1.5,0,12,steel);
    valve.paint(n,0,5,1.2,8,.4,cyan);
   }
   if(i===3)for(let j=0;j<3;j++)a.box(0,0,110,2,2+j*3,2,stone);
   let f=p.transit.floods.find(f=>f.x===x);
   if(!f)p.transit.floods.push(f={x,z,level:-1,gates:[]});
   f.gates.push(valve.a);
  }else if(i===7){
   const gate=site(p,x,z+52*s);
   gate.box(0,0,32,3,0,13,steel);
   for(let n=-14;n<=14;n+=4)gate.paint(n,0,2,3.3,1,11,gold);
   for(let n=-40;n<=40;n+=10){
    a.box(n,0,8,4,0,2,stone);a.box(n,0,7,1,2,3,dark);
    a.paint(n,0,6,1.2,2.5,2,cyan);
   }
  }else if(i===8){
   for(let j=0;j<5;j++){
    a.box(0,j*s*5,110,5,0,2+j*2,red);
    for(let n=-51;n<=51;n+=3){
     const y=2+j*2;
     a.paint(n,j*s*5,1.5,1,y,1.8,[blue,cream,gold,steel][(n+51+j)%4]);
     a.paint(n,j*s*5,.9,.9,y+1.8,.9,stone);
    }
   }
   a.paint(0,-s*8,100,.5,.1,.1,gold);
  }else{
   for(const n of [-36,0,36]){
    a.box(n,0,22,12,0,1,steel);
    a.box(n,0,10,5,1,2,blue);a.paint(n,0,5,4,3,2,glass);
    for(const k of [-1,1]){
     a.box(n+8*k,0,2,2,1,13,steel);a.paint(n+8*k,0,2.2,2.2,4,8,cyan);
     for(const j of [-1,1])a.box(n+3*k,2.6*j,2,1,1,2,dark);
    }
    a.box(n,0,18,2,13,1,gold);
   }
  }
 }
}
export function underworld(p){
 for(const [i,[name,x,z]] of rooms.entries()){
  const u=x+(p.transit.offset??0);chamber(p,name,u,z,i);
  if(x<800)tunnel(p,u+87.5,z,Math.PI/2,6);
  if(z===650)tunnel(p,u,z+87.5,0,6);
 }
 tunnel(p,p.transit.offset??0,292.5,0,7);
 site(p,p.transit.offset??0,270).sign('LOWER CITY  ↓',0,0,8);
}
