import { TIMBERFALL } from '../timberfall.js';
import { block, ramp, pad, piece } from '../layout-kit.js';
import { addPiece, addSite, createWorldPlan, setCombatSites } from './plan.js';
import { roadDistance, timberLand } from './landscape.js';
import { addBlock } from '../../physics/colliders.js';

const DISTRICTS=[
  {name:'Ironwood Mill',x:0,z:0},{name:'Rainshadow',x:-750,z:-220},
  {name:'Blackpine Woods',x:-650,z:-850},{name:'Stormwatch Ridge',x:480,z:-870},
  {name:'Cascade Quarry',x:820,z:-220},{name:'Canyon Crossing',x:20,z:440},
  {name:'Breakwater',x:-420,z:700},{name:'Ferry Terminal',x:650,z:700},
];
const roads=[
  {path:[[-1120,-220],[-750,-220],[-350,-140],[0,0],[430,-100],[820,-220],[1160,-200]],width:19},
  {path:[[-750,-220],[-650,-850],[-260,-1060],[480,-870],[820,-220]],width:15},
  {path:[[0,-1100],[0,-590],[0,0],[20,440],[20,700]],width:20},
  {path:[[-1120,670],[-420,700],[20,700],[650,700],[1120,670]],width:20},
  {path:[[-750,-220],[-750,100],[-680,185],[-680,285],[-420,700]],width:15},
  {path:[[820,-220],[850,100],[750,328],[750,432],[650,700]],width:16},
];

const add=(p,x,z,w,l,h,style='mill',r=0)=>addPiece(p,block(x,z,w,l,h,style,r));
function town(p,d){
  for(let r=-2;r<=2;r++)for(let c=-3;c<=3;c++){
    if(r===0||c===0)continue;
    const x=d.x+c*38,z=d.z+r*44,h=6+((r*r+c*c)%3)*3;
    add(p,x,z,21,27,h,(r+c)%3?'timber':'mill');
    addSite(p,x+14,z,'bin');
  }
  add(p,d.x-100,d.z+22,38,18,9,'mill');add(p,d.x+100,d.z-25,34,22,8,'timber');
}
function harbor(p,d){
  for(let i=0;i<5;i++){
    const x=d.x+(i-2)*58;
    add(p,x,d.z-57,40,26,11+(i%3)*3,'mill');
    add(p,x,d.z+38,28,12,4,'deck');
    addPiece(p,ramp(x,d.z+20,15,24,4));
    addSite(p,x+19,d.z,'crates');
  }
  for(let i=-2;i<=2;i++)add(p,d.x+i*44,d.z+75,19,8,3,'timber');
}
function quarry(p,d){
  for(let i=0;i<4;i++){
    add(p,d.x-98+i*58,d.z-88,42,32,7+i*4,'stone');
    addPiece(p,ramp(d.x-98+i*58,d.z-53,21,37,7+i*4));
    add(p,d.x-98+i*58,d.z+82,40,30,10+i*2,'mill');
    addSite(p,d.x-98+i*58,d.z+35,'chunk');
  }
  for(const s of [-1,1])addPiece(p,piece('hill',d.x+s*125,d.z,22,48,6,'',90));
}
function ridge(p,d){
  for(const s of [-1,1]){
    add(p,d.x+s*70,d.z-55,32,32,13,'mill');add(p,d.x+s*90,d.z+70,22,22,10,'timber');
    addPiece(p,pad(d.x+s*40,d.z,21));
  }
  add(p,d.x,d.z-103,13,13,38,'mill');
  addPiece(p,piece('bars',d.x,d.z+42,28,0,14,'',90));
}
function bridge(p,x,z){
  // The roadway is continuous terrain; trussed parapets and abutments share its elevation.
  for(const sign of [-1,1]){
    const side=x+sign*10;
    addPiece(p,block(side,z,1.1,80,1.25,'deck'));
    for(let i=-2;i<=2;i++)addPiece(p,block(side,z+i*18,1.7,1.6,1.8,'mill'));
  }
}
export function timberWorld(){
  const land=timberLand(DISTRICTS,roads);
  const p=createWorldPlan('Timberfall','timberfall','timber',{minX:-1250,maxX:1250,minZ:-1250,maxZ:1250},land);
  p.districts=DISTRICTS;p.roads=roads;
  TIMBERFALL.pieces.forEach(item=>addPiece(p,item));
  town(p,DISTRICTS[1]);ridge(p,DISTRICTS[2]);ridge(p,DISTRICTS[3]);quarry(p,DISTRICTS[4]);
  harbor(p,DISTRICTS[6]);harbor(p,DISTRICTS[7]);
  for(const {x,z} of land.bridges)bridge(p,x,z);
  for(let i=-2;i<=2;i++)add(p,i*50,505,26,16,9,'timber');
  // Forest stands are individual deterministic silhouettes with solid trunks, not repeated terrain tiles.
  let seed=4321;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<3100;i++){
    const x=random()*2400-1200,z=random()*2320-1200;
    if(land.waterAt(x,z)>-Infinity||roadDistance(x,z,roads)<22||
      DISTRICTS.some(d=>Math.hypot(x-d.x,z-d.z)<185))continue;
    const y=land.heightAt(x,z),h=10+random()*19,w=2+random()*3;
    p.trees.push({x,z,y,h,w,kind:'fir'});
    addBlock(p.colliders,{x,z,y0:y,y1:y+Math.min(7,h),hx:.45,hz:.45});
  }
  for(const d of DISTRICTS)for(let i=0;i<10;i++){
    const a=i*Math.PI/5;addSite(p,d.x+Math.sin(a)*123,d.z+Math.cos(a)*123,i%2?'crates':'lamp');
  }
  setCombatSites(p,DISTRICTS.map(d=>[d.x,d.z]));return p;
}
