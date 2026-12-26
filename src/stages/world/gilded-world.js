import { GILDED } from '../gilded.js';
import { block, pad, ramp, piece } from '../layout-kit.js';
import { addPiece, addSite, createWorldPlan, setCombatSites } from './plan.js';
import { gildedLand, roadDistance } from './landscape.js';
import { addBlock } from '../../physics/colliders.js';

const DISTRICTS=[
  {name:'Fountain Promenade',x:0,z:0},{name:'Central Skyline',x:-410,z:-410},
  {name:'Opera Quarter',x:-530,z:235},{name:'Souk Courtyard',x:430,z:-560},
  {name:'Grand Mall',x:660,z:25},{name:'Tower Canyon',x:0,z:630},
  {name:'Boulevard Loop',x:-700,z:690},
];
const roads=[
  {path:[[-850,-650],[-410,-650],[0,-650],[430,-650],[830,-650],[830,25],[830,690],
    [0,820],[-700,690],[-850,200],[-850,-650]],width:30},
  {path:[[-850,0],[-530,0],[0,0],[660,25],[830,25]],width:24},
  {path:[[0,-940],[0,-650],[0,0],[0,630],[0,820]],width:22},
  {path:[[-410,-650],[-410,-410],[-530,235],[-700,690]],width:22},
  {path:[[430,-650],[430,-560],[660,25],[830,690]],width:24},
  {path:[[-850,-340],[-410,-340],[0,-340],[430,-340],[830,-340]],width:18},
  {path:[[-850,390],[-530,390],[0,390],[510,390],[830,390]],width:20},
];
function b(p,x,z,w,l,h,style='glass',y=0,r=0){return addPiece(p,block(x,z,w,l,h,style,r,y));}
function towers(p,d,count=3) {
  for(let i=-count;i<=count;i++){
    if(!i)continue;
    const x=d.x+i*54;
    for(const s of [-1,1]){
      const z=d.z+s*73,h=25+(Math.abs(i*13+s*7)%8)*11;
      b(p,x,z,35,39,8,'stone');
      b(p,x,z,24,28,h,'glass',8);
      b(p,x,z,15,18,14,'glass',8+h);
      addSite(p,x+21,z,'planter');
    }
  }
}
function market(p,d){
  for(let i=-3;i<=3;i++)for(const s of [-1,1]){
    if(!i)continue;
    b(p,d.x+i*37,d.z+s*55,27,34,8+(i%2+1)*3,'stone');
    b(p,d.x+i*37,d.z+s*55,23,25,3,'timber',8+(i%2+1)*3);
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
    b(p,d.x+s*72,d.z-36,45,60,17,'stone',0,s*18);
    b(p,d.x+s*72,d.z-36,33,45,12,'glass',17,s*18);
    addPiece(p,pad(d.x+s*32,d.z+54,24));
  }
  b(p,d.x,d.z-115,90,23,9,'stone');
}
function connectedCity(p,land){
  // Mixed-use blocks along the city-wide avenues; varied setbacks keep separate driveable streets.
  let n=0;
  for(let z=-840;z<=840;z+=112)for(let x=-840;x<=840;x+=112){
    if(DISTRICTS.some(d=>Math.hypot(x-d.x,z-d.z)<205)||roadDistance(x,z,roads)<43)continue;
    if([[-25,-25],[-25,25],[25,-25],[25,25],[0,0]].some(([dx,dz])=>
      land.waterAt(x+dx,z+dz)>-Infinity))continue;
    const seed=Math.abs(Math.imul(x+812,z+907)),h=22+seed%75;
    const w=30+seed%14,l=30+Math.floor(seed/17)%18,style=n++%3?'glass':'stone';
    b(p,x,z,w+8,l+8,7,'stone');
    b(p,x,z,w,l,h,style,7);
    if(h>52)b(p,x,z,w*.7,l*.7,10+seed%12,'glass',7+h);
    if(n%4===0){
      b(p,x-35,z,14,26,9,'stone');
      addSite(p,x+30,z,'planter');
    }
  }
}
export function gildedWorld(){
  const land=gildedLand(),p=createWorldPlan('Gilded Apocalypse','gilded','gilded',
    {minX:-1000,maxX:1000,minZ:-1000,maxZ:1000},land);
  p.districts=DISTRICTS;p.roads=roads;
  GILDED.pieces.forEach(item=>addPiece(p,item));
  towers(p,DISTRICTS[1]);opera(p,DISTRICTS[2]);market(p,DISTRICTS[3]);mall(p,DISTRICTS[4]);
  towers(p,DISTRICTS[5]);towers(p,DISTRICTS[6],2);
  connectedCity(p,land);
  // Original tiered skyline landmark; physical setbacks at every level, no uncollidable fake skyscraper.
  const cx=-410,cz=-410;
  let y=0;
  for(let i=0;i<10;i++){
    const width=62-i*5,height=32-i*1.8;
    b(p,cx,cz,width,width,height,i?'glass':'stone',y);y+=height;
  }
  b(p,cx,cz,4,4,38,'glass',y);
  // Palm-lined boulevards, individually solid trunks.
  for(const d of DISTRICTS)for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=d.x+Math.sin(a)*160,z=d.z+Math.cos(a)*160;
    if(land.waterAt(x,z)>-Infinity||roadDistance(x,z,roads)<17)continue;
    const y=land.heightAt(x,z);p.trees.push({x,z,y,h:12+i%3,w:4,kind:'palm'});
    addBlock(p.colliders,{x,z,y0:y,y1:y+10,hx:.42,hz:.42});
    addSite(p,x+5,z,'planter');
  }
  for(const d of DISTRICTS)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;addSite(p,d.x+Math.sin(a)*102,d.z+Math.cos(a)*102,i%3?'lamp':'bench');
  }
  setCombatSites(p,DISTRICTS.map(d=>[d.x,d.z]));return p;
}
