import {gardens} from './grift-gardens.js';
import {orlandoReady,orlandoBounds} from './grift-orlando.js';
import {installPassengers} from './grift-passengers.js';
import {expand,expansionStarts} from './grift-expansion.js';
import {townEdge} from './grift-town.js';
import {resortGround,stuntGates} from './grift-ground.js';
import {installRides} from './grift-motion.js';
import {plazas} from './grift-plazas.js';
import {createWorldPlan,setCombatSites} from './plan.js';
import {unit,palm,booth,lodge,arch,canopy,red,ink,milk,cyan,gold,pink,blue,sky,wood,tau,candy} from './grift-kit.js';
import {wheel,spinner,circuit,orbit,wild,splash} from './grift-rides.js';

const coreStarts=[
  ['Griftworld',0,-310,red,'GRIFTWORLD'],
  ['Grift • Backlot',-310,-310,pink,'SEQUEL STUDIOS'],
  ['Grift • Orbit',310,-310,blue,'TOMORROW ON CREDIT'],
  ['Grift • Jungle',-310,310,wood,'WILD DIVIDEND'],
  ['Grift • Midway',310,310,red,'PANIC PIER'],
  ['Grift • Splash',-310,0,cyan,'SPLASH TAX'],
  ['Grift • Frost',310,0,blue,'FROSTBITE FALLS'],
  ['Grift • Hotels',0,310,pink,'FINE PRINT PLAZA'],
];
export const parkStarts=[...coreStarts,...expansionStarts];
function circus(p){
  const b=unit(p,0,-365,'big top');
  canopy(b,17,48,30);
  for(let i=0;i<6;i++)b.hit(0,0,62-i*10,62-i*10,16+i*4,4);
  for(let i=0;i<24;i++){
    const a=i*tau/24,u=43*Math.cos(a),v=43*Math.sin(a);
    b.box(u,v,1,1,0,17,gold);
    if(i%6!==0)b.box(u,v,1,11.5,0,15,i%2?milk:red,-a);
    b.pipe([u,16,v],[0,46,0],.14,ink);
  }
  b.box(0,0,2,2,0,47,gold);
  for(let i=0;i<16;i++)if(i%4){
    const t=i*tau/16,d=unit(p,29*Math.sin(t),-365+29*Math.cos(t),'bleachers',t);
    for(let j=0;j<5;j++)d.box(0,j*1.6,10,1.6,0,1+j,candy[j]);
  }
  wheel(p,-81,-358);spinner(p,79,-348);
  for(const k of [-1,1]){
    const t=unit(p,k*87,-294,'sideshow');
    t.box(0,0,2,2,0,22,milk);
    canopy(t,9,19,13,k>0?cyan:blue,16);
    for(let j=0;j<8;j++)t.box(17*Math.cos(j*tau/8),17*Math.sin(j*tau/8),.6,.6,0,9,red);
  }
}
function backlot(p){
  for(const k of [-1,1]){
    const b=unit(p,-310+75*k,-371,'sound stage');
    b.frame(68,85,24,blue,22,20);
    b.banner(k>0?'STAGE 13':'STAGE 404',21,43,33,6);
    for(const j of [-1,1])for(let i=0;i<6;i++){
      b.box(24*j,-33+12*i,8,4,0,4,ink);
      b.pipe([24*j,4,-33+12*i],[21*j,7,-33+12*i],1.2,ink,8,2.4);
      b.ball(21*j,7,-33+12*i,1.8,gold);
    }
  }
  const t=unit(p,-310,-374,'studio tank');
  for(const j of [-1,1])for(const k of [-1,1]){
    t.box(9*j,9*k,1,1,0,35,ink);
    t.pipe([9*j,1,9*k],[-9*j,33,9*k],.39,ink);
    t.pipe([9*j,1,9*k],[9*j,33,-9*k],.39,ink);
  }
  t.box(0,0,18,18,35,21,red);
  t.pipe([0,35,0],[0,56,0],14,red,20);
  t.pipe([0,56,0],[0,63,0],16,milk,20,.2);
  t.banner('PLOT HOLE',46,14,21,6);
  for(let i=0;i<6;i++)lodge(p,-310+(i<3?-1:1)*89,-302+i%3*26,i,i<3?tau/4:-tau/4,2+i%3,
    ['REBOOT','REMAKE','REPEAT','NO REFUNDS','CASTING','THE END'][i]);
}
function hotels(p){
  for(let i=-4;i<=4;i++)lodge(p,i*24,244,i+5,0,16-2*Math.abs(i),i===0?'DEFAULT DELUXE':'');
  for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)if(Math.abs(i)>1)
    lodge(p,i*24,306+j*68,i+4,j*Math.PI,2+j,['BAGGAGE','LOANS','SLEEP','SNACKS','GOLD'][Math.abs(i)]);
  for(const k of [-1,1]){
    const t=unit(p,33*k,312,'fountain');
    t.box(0,0,3,3,0,8,milk);
    for(let i=0;i<4;i++)t.pipe([0,i*2,0],[0,i*2+1,0],10-i*2,cyan,16,11-i*2);
    t.ball(0,10,0,3,gold);
  }
}
function promenade(p){
  for(let i=0;i<36;i++){
    const t=i*tau/36,x=107*Math.sin(t),z=107*Math.cos(t);
    if(i%9===0)continue;
    if(i%3)booth(p,x,z,i,t);
    else palm(p,x,z,i);
  }
  for(let i=0;i<4;i++){
    const t=i*tau/4,b=unit(p,84*Math.sin(t),84*Math.cos(t),'jetty',t);
    b.box(0,0,14,45,-.4,.75,wood);
    for(const k of [-1,1])for(let j=-3;j<=3;j++)b.box(k*7,6*j,1,1,-6,8,milk);
  }
  for(const k of [-1,1])for(let i=-18;i<=18;i++){
    const v=i*25;
    if([155,465].some(r=>Math.abs(Math.abs(v)-r)<17))continue;
    palm(p,k*482,v,i+18);palm(p,v,k*482,i+18);
  }
}
export function griftworld(name='Griftworld'){
  const land=resortGround();
  const p=createWorldPlan(name,'griftworld','circus',orlandoReady()?orlandoBounds:{minX:-townEdge,
    maxX:townEdge,minZ:-townEdge,maxZ:townEdge},land);
  p.resort=true;p.coast=[];p.streamTerrain=true;p.viewDistance=410;
  circus(p);backlot(p);orbit(p,310,-363);spinner(p,240,-294,true);spinner(p,380,-294);
  wild(p,-310,260);splash(p,-310,0,false);splash(p,310,0,true);hotels(p);promenade(p);
  circuit(p);circuit(p,true);wheel(p,310,277);spinner(p,251,326);spinner(p,369,326,true);
  for(const [label,x,z,c,title] of coreStarts){
    arch(p,x,z+113,title,c,!x&&z<0);
    for(const k of [-1,1]){
      for(let i=0;i<6;i++)booth(p,x+k*(43+i*13),z+109,i,k<0?-.22:.22);
      for(let i=0;i<6;i++){
        palm(p,x+k*124,z-107+i*39,i);
        const b=unit(p,x+k*135,z-86+i*37,'lantern');
        b.box(0,0,.45,.45,0,8,ink);
        b.ball(0,8,0,1.3,milk);b.paint(0,0,2,.16,4,2.5,c);
      }
    }
    p.districts.push({name:label,x,z:z+37});
  }
  plazas(p,coreStarts);
  expand(p);
  stuntGates(p);
  installRides(p);
  installPassengers(p);
  gardens(p);
  const ordered=[...p.districts].sort((a,b)=>Number(b.name===name)-Number(a.name===name));
  setCombatSites(p,ordered.map(d=>[d.x,d.z]));
  return p;
}
