import { GILDED } from '../gilded.js';
import { block, pad, ramp } from '../layout-kit.js';
import { addPiece, addSite, createWorldPlan, setCombatSites } from './plan.js';
import { gildedLand } from './landscape.js';
import { clearance, gardenWalks, highRise, infill, landmark, operaShell,
  plazaResidence, windTower } from './gilded-city.js';

const DISTRICTS=[
  {name:'Fountain Promenade',x:0,z:0},{name:'Central Skyline',x:-410,z:-410},
  {name:'Opera Quarter',x:-530,z:235},{name:'Souk Courtyard',x:430,z:-560},
  {name:'Grand Mall',x:660,z:25},{name:'Tower Canyon',x:0,z:630},
  {name:'Boulevard Loop',x:-700,z:690},
];
const roads=[
  {path:[[-850,-650],[-410,-650],[0,-650],[430,-650],[830,-650],[830,25],[830,690],
    [0,820],[-700,690],[-850,200],[-850,-650]],width:30},
  // The central square stays drivable. Boulevard traffic skirts its outer colonnades.
  {path:[[-145,0],[-145,-105],[-105,-145],[0,-145],[105,-145],[145,-105],[145,0],
    [145,105],[105,145],[0,145],[-105,145],[-145,105],[-145,0]],width:20},
  {path:[[-850,0],[-530,0],[-145,0]],width:24},
  {path:[[145,0],[405,0],[480,55],[505,153],[550,184],[765,184],[830,145]],width:24},
  {path:[[0,-940],[0,-650],[0,-145]],width:22},
  {path:[[0,145],[0,630],[0,820]],width:22},
  {path:[[-410,-650],[-410,-563],[-457,-527],[-465,-410],[-465,-304],[-530,0],
    [-645,92],[-674,235],[-674,390],[-700,690]],width:22},
  {path:[[430,-650],[430,-448],[513,-340],[660,-160],[740,-135],[830,-135]],width:24},
  {path:[[-850,-263],[-410,-263],[0,-310],[215,-365],[430,-340],[830,-340]],width:18},
  {path:[[-850,390],[-530,390],[0,390],[260,390],[367,455],[680,455],[830,390]],width:20},
  {path:[[-206,-940],[-206,613],[-148,711],[-148,792]],width:14},
  {path:[[-614,-930],[-614,-47],[-530,0]],width:12},
  {path:[[202,-935],[202,-364]],width:12},
  {path:[[610,-933],[610,-220]],width:12},
  {path:[[202,0],[202,785]],width:12},
  {path:[[405,0],[405,128],[358,189],[260,390]],width:12},
  {path:[[750,184],[750,481],[610,612],[610,724]],width:12},
  {path:[[-850,-871],[830,-871]],width:12},
  {path:[[-850,165],[-655,165]],width:12},
  {path:[[-410,0],[-410,478],[-310,578],[0,578]],width:12},
  {path:[[0,578],[610,578],[725,500]],width:12},
];
function b(p,x,z,w,l,h,style='glass',y=0,r=0){return addPiece(p,block(x,z,w,l,h,style,r,y));}
function towers(p,d,count=3){
  for(const sign of [-1,1])for(let i=-count;i<=count;i++){
    if(!i)continue;
    const x=d.x+i*55,z=d.z+sign*(i%2?88:77),h=35+(Math.abs(i*17+sign*7)%9)*9;
    if(clearance(p,x,z)<25)continue;
    highRise(p,x,z,37,41,h,Math.abs(i+sign*3)%5);addSite(p,x+21,z,'planter');
  }
}
function market(p,d){
  for(let i=-3;i<=3;i++)for(const s of [-1,1]){
    if(!i)continue;
    const x=d.x+i*37,z=d.z+s*55,h=8+(i%2+1)*3;
    b(p,x,z,27,34,h,'stone');b(p,x,z,23,25,3,'timber',h);
    if(Math.abs(i)!==2)windTower(p,x,z,h+3);
  }
  for(const s of [-1,1])b(p,d.x+s*140,d.z,24,40,14,'stone');
}
function mall(p,d){
  for(const s of [-1,1]){
    b(p,d.x+s*94,d.z-75,55,90,15,'stone');b(p,d.x+s*94,d.z+75,55,90,15,'glass');
    b(p,d.x+s*56,d.z,25,48,8,'stone');
    addPiece(p,ramp(d.x+s*56,d.z-43,22,38,8));
    addPiece(p,ramp(d.x+s*56,d.z+43,22,38,8,180));
  }
  b(p,d.x,d.z-132,68,12,16,'glass');
}
function opera(p,d){
  for(const s of [-1,1]){
    operaShell(p,d.x+s*72,d.z-36,s);
    addPiece(p,pad(d.x+s*32,d.z+54,24));
  }
  b(p,d.x,d.z-115,90,23,9,'stone');
}
export function gildedWorld(){
  const land=gildedLand(),p=createWorldPlan('Gilded Apocalypse','gilded','gilded',
    {minX:-1000,maxX:1000,minZ:-1000,maxZ:1000},land);
  p.districts=DISTRICTS;p.roads=roads;
  for(const item of GILDED.pieces){
    if(item.style==='glass'&&item.h>20)plazaResidence(p,item);
    else addPiece(p,item);
  }
  towers(p,DISTRICTS[1]);opera(p,DISTRICTS[2]);market(p,DISTRICTS[3]);mall(p,DISTRICTS[4]);
  towers(p,DISTRICTS[5]);towers(p,DISTRICTS[6],2);
  landmark(p,-410,-410);
  infill(p);gardenWalks(p);
  for(const d of DISTRICTS)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;addSite(p,d.x+Math.sin(a)*102,d.z+Math.cos(a)*102,i%3?'lamp':'bench');
  }
  setCombatSites(p,DISTRICTS.map(d=>[d.x,d.z]));return p;
}
