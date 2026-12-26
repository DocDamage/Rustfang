import { TIMBERFALL } from '../timberfall.js';
import { block, ramp, pad, piece } from '../layout-kit.js';
import { addPiece, addSite, createWorldPlan, openGround, setCombatSites } from './plan.js';
import { roadDistance, timberLand } from './landscape.js';
import { addBlock } from '../../physics/colliders.js';
import { ironWorks, steelCrossing, timberRoofs } from './timber-yard.js';
import { createRng } from '../../core/rng.js';

const DISTRICTS=[
  {name:'Ironwood Mill',x:0,z:0},{name:'Rainshadow',x:-750,z:-220},
  {name:'Blackpine Woods',x:-650,z:-850},{name:'Stormwatch Ridge',x:480,z:-870},
  {name:'Cascade Quarry',x:820,z:-220},{name:'Canyon Crossing',x:20,z:440},
  {name:'Breakwater',x:-420,z:700},{name:'Ferry Terminal',x:650,z:700},
];
const roads=[
  {path:[[-1120,-220],[-750,-220],[-350,-140],[-143,0],[143,0],[430,-100],[820,-220],[1160,-200]],width:19},
  {path:[[-750,-220],[-650,-850],[-260,-1060],[480,-870],[820,-220]],width:15},
  {path:[[0,-1100],[0,-590],[0,138],[20,260],[20,440],[20,700]],width:20},
  {path:[[-1120,670],[-420,700],[20,700],[650,700],[1120,670]],width:20},
  {path:[[-750,-220],[-750,100],[-680,173],[-680,298],[-420,700]],width:15},
  {path:[[820,-220],[850,100],[750,311],[750,449],[650,700]],width:16},
];

const add=(p,x,z,w,l,h,style='mill',r=0)=>addPiece(p,block(x,z,w,l,h,style,r));
function town(p,d){
  for(let r=-2;r<=2;r++)for(let c=-3;c<=3;c++){
    if(r===0||c===0)continue;
    const x=d.x+c*38,z=d.z+r*44+(r>0&&c===3?8:0),h=6+((r*r+c*c)%3)*3;
    const w=21+(Math.abs(c-r)%3-1)*3,l=25+2*(Math.abs(c+r)%2);
    const part=add(p,x,z,w,l,h,(r+c)%3?'timber':'mill');
    part.shop=-Math.sign(r);
    addSite(p,x+14,z,'bin');
  }
  add(p,d.x-93,d.z+20,30,14,9,'mill').shop=-1;
  add(p,d.x+93,d.z-20,30,14,8,'timber').shop=1;
}
function harbor(p,d){
  const front=d.x<0?[-133,-80,6,58,116]:[-116,-63,-15,65,116];
  for(let i=0;i<5;i++){
    const x=d.x+(i-2)*58;
    add(p,d.x+front[i],d.z-57,40,26,11+(i%3)*3,'mill');
    add(p,x,d.z+42,28,12,4,'deck');
    addPiece(p,ramp(x,d.z+24,15,24,4));
    addSite(p,x+19,d.z,'crates');
  }
  for(let i=-2;i<=2;i++)add(p,d.x+i*44,d.z+75,19,8,3,'timber');
}
function quarry(p,d){
  for(let i=0;i<4;i++){
    const x=d.x+[-135,-87,7,56][i];
    add(p,x,d.z-88,42,32,7+i*4,'stone');
    addPiece(p,ramp(x,d.z-53,21,37,7+i*4));
    add(p,d.x+[-95,-37,43,101][i],d.z+82,40,30,10+i*2,'mill');
    addSite(p,d.x-98+i*58,d.z+35,'chunk');
  }
  for(const s of [-1,1])addPiece(p,piece('hill',d.x+s*125,d.z+(s>0?32:-12),22,48,6,'',90));
}
function ridge(p,d){
  for(const s of [-1,1]){
    add(p,d.x+s*70,d.z-(d.x<0&&s>0?78:55),32,32,13,'mill');add(p,d.x+s*90,d.z+70,22,22,10,'timber');
    addPiece(p,pad(d.x+s*40,d.z,21));
  }
  add(p,d.x,d.z-103,13,13,38,'mill').lookout=true;
  addPiece(p,piece('bars',d.x+(d.x<0?22:0),d.z+42,28,0,14,'',90));
}
function seedForest(p){
  // Broad groves with uneven edges, occasional forest gaps and isolated specimens by the mill.
  const land=p.colliders.land,rng=createRng(73678);
  for(let row=0;row<153;row++)for(let col=0;col<174;col++){
    const x=col*14-1211+rng.range(-5,5),z=row*14-1200+rng.range(-5,5);
    if(z>land.harbor(x)-7||land.waterAt(x,z)>-Infinity||roadDistance(x,z,roads)<14)continue;
    const d=Math.min(...DISTRICTS.map(d=>Math.hypot(x-d.x,z-d.z)));
    const cover=.62+.17*Math.sin(x*.061+z*.015)+.15*Math.cos(z*.037-x*.011)+.15*Math.sin((x+z)*.025);
    if(rng.next()>cover*Math.min(1,Math.max(.06,(d-75)/78))||!openGroundForTree(p,x,z,d))continue;
    const y=land.heightAt(x,z),h=rng.range(14,36)*(d<115?.72:1),w=h*rng.range(.145,.215);
    const age=rng.next();
    const shape=addBlock(p.colliders,{x,z,y0:y,y1:y+h*.77,hx:.38,hz:.38});
    p.trees.push({x,z,y,h,w,kind:'fir',age,shape});
  }
}
function openGroundForTree(p,x,z,d){
  if(d>175)return true;
  if(Math.abs(x)<134&&Math.abs(z)<122)return false;
  return openGround(p,x,z,4);
}
export function timberWorld(){
  const land=timberLand(DISTRICTS,roads);
  const p=createWorldPlan('Timberfall','timberfall','timber',{minX:-1250,maxX:1250,minZ:-1250,maxZ:1250},land);
  p.districts=DISTRICTS;p.roads=roads;
  // The standalone arena's loading platforms move into side bays to keep through roads drivable.
  for(const item of TIMBERFALL.pieces){
    if(item.style==='deck')addPiece(p,item,Math.sign(item.x)*4,Math.sign(item.x)*54);
    else if(item.x===0&&item.z===0)addPiece(p,item,47,21);
    else if(item.k==='hill')addPiece(p,item,10,-7*Math.sign(item.z));
    else if(item.x===105)addPiece(p,item,0,Math.sign(item.z)*4);
    else addPiece(p,item);
  }
  town(p,DISTRICTS[1]);ridge(p,DISTRICTS[2]);ridge(p,DISTRICTS[3]);quarry(p,DISTRICTS[4]);
  harbor(p,DISTRICTS[6]);harbor(p,DISTRICTS[7]);
  p.timberWorks=[];
  for(const {x,z} of land.bridges)steelCrossing(p,x,z);
  for(let i=-2;i<=2;i++)add(p,i*50+(i<=0?-8:8),505,26,16,9,'timber');
  timberRoofs(p);ironWorks(p);seedForest(p);
  for(const d of DISTRICTS)for(let i=0;i<10;i++){
    const a=i*Math.PI/5;addSite(p,d.x+Math.sin(a)*123,d.z+Math.cos(a)*123,i%2?'crates':'lamp');
  }
  setCombatSites(p,DISTRICTS.map(d=>[d.x,d.z]));return p;
}
