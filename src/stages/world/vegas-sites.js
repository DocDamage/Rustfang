// The collision pieces and the neon mesh share a destruction owner, including raised decks.
import { addBlock } from '../../physics/colliders.js';
import { block, ramp, strip, pad } from '../layout-kit.js';
import { addPiece } from './plan.js';

export function lot(p,kind,x,z,w,l,h,tint=0,label='',y=0){
  const a=addPiece(p,block(x,z,w,l,h,'glass',0,y));
  a.vegas={kind,tint,label};
  return a;
}
function assembly(p,kind,x,z){
  const part={group:p.parts.length,piece:block(x,z,1,1,1,'glass'),vegas:{kind},
    blocks:[],curves:[],bars:[],ropes:[],zones:[]};
  p.parts.push(part);
  return (dx,dz,w,l,y0,y1,wedge=false,yaw=0)=>{
    const b={x:x+dx,z:z+dz,hx:w/2,hz:l/2,y0,y1,group:part.group,wedge,yaw};
    part.blocks.push(b);const shape=addBlock(p.colliders,b);
    if(wedge&&kind==='bridge')shape.easy=true;
  };
}
function skyline(p){
  const beacon=assembly(p,'pyramid',-193,2110);
  for(let i=0;i<15;i++)beacon(0,0,188-12.4*i,188-12.4*i,i*7,(i+1)*7);
  const paris=assembly(p,'paris',109,224);
  for(let i=0;i<8;i++)for(const s of [-1,1])for(const t of [-1,1]){
    const d=31-2.7*i;
    paris(s*d,t*d,9,9,i*7,(i+1)*7);
  }
  paris(0,0,46,46,44,49);paris(0,0,24,24,56,90);paris(0,0,11,11,90,165);
  const wheel=assembly(p,'wheel',416,-441);
  for(const s of [-1,1])wheel(s*21,0,7,12,0,46);
  wheel(0,0,20,20,42,91);
  for(let i=0;i<56;i++){
    const a=Math.PI*i/28;
    wheel(76*Math.cos(a),0,10,8,80+76*Math.sin(a),90+76*Math.sin(a));
  }
  const sphere=assembly(p,'sphere',695,-960);
  // Approximate the round profile in horizontal slices, retaining the undercut.
  for(let i=0;i<13;i++){
    const r=Math.sqrt(79**2-(i*9-36)**2);
    for(let j=-4;j<=4;j++)sphere(0,j*r/4.5,2*r*Math.sqrt(1-(j/4.5)**2),r/4.5,i*9,(i+1)*9);
  }
  const needle=assembly(p,'needle',-109,-3890);
  needle(0,0,33,33,0,236);needle(0,0,49,49,236,270);needle(0,0,6,6,270,350);
  const sign=assembly(p,'sign',-32,3500);
  sign(-6,0,.65,.7,0,11);sign(6,0,.65,.7,0,11);sign(0,0,19,1,6,14);
  const jets=assembly(p,'jets',-148,223);
  jets(0,0,2,25,-4,-1);
}
function fremont(p){
  for(let i=0;i<8;i++){
    const x=-52-56*i,z=-7200;
    const arch=assembly(p,'canopy',x,z);
    for(const s of [-1,1]){
      arch(0,s*18,1.1,1.1,0,21);
      arch(0,s*14,56,9,20,24);arch(0,s*5,56,10,24,27);
      const labels=['GOLD RUSH','ACES','NEON JACK','THE CAGE','RICO','ROYAL','RUBY','LUCKY 8'];
      const gap=i===4||i===5;
      lot(p,'front',x+(gap?(i===4?6:-6):0),z+s*47,gap?39:53,48,22+((i*7+s+3)%5)*8,i%5,labels[(i+(s+1)*2)%8]);
    }
  }
  for(const x of [-395,-174])addPiece(p,strip(x,-7200,9,14,90));
}
// Four open portals plus lanes between the banks. All four banks can break independently.
function gamingHall(p,x,z){
  const shell=assembly(p,'casino',x,z);
  for(const s of [-1,1])for(const t of [-1,1]){
    shell(s*46,t*24,2,32,0,12);shell(s*27,t*39,38,2,0,12);
    shell(s*35,t*28,2,2,0,12);
  }
  shell(0,0,94,80,12,14);
  for(const i of [-1,1])for(const j of [-1,1])lot(p,'slots',x+21*i,z+j*19,12,3,2.8,i+2);
  addPiece(p,ramp(x+63,z+24,15,32,14,-90));
  addPiece(p,ramp(x-63,z-24,15,32,14,90));
  addPiece(p,pad(x,z+60,24));
}
export function landmarks(p){
  skyline(p);
  fremont(p);
  gamingHall(p,177,-305);
  gamingHall(p,-173,-5520);
  const towers=[
    [-190,2730,72,154,147,2,'SUN KING'],[-262,2560,148,46,112,2,''],
    [-340,2110,49,183,84,1,'ANUBIS'],[-173,1786,123,136,57,4,'CITADEL'],
    [169,1430,173,86,106,3,'EMERALD'],[-271,1280,83,146,133,0,''],
    [240,887,92,152,93,4,'ROYALE'],[-152,940,83,142,181,1,'ONYX'],
    [-250,762,116,56,158,1,''],[-114,578,56,130,165,0,'VELVET'],
    [-341,229,61,193,113,2,'LAGO'],[258,231,85,171,107,4,'MON AMOUR'],
    [-196,-245,129,158,106,2,'AUGUSTUS'],[138,-536,97,69,81,0,'FLAMINGO'],
    [242,-799,126,160,138,2,'GONDOLA'],[-186,-882,104,182,102,4,'TREASURE'],
    [193,-1370,56,180,187,2,'AURUM'],[289,-1560,68,134,191,2,'ENCORE'],
    [-220,-2220,98,167,179,0,'RED GIANT'],[146,-2540,76,194,220,1,'AZURE'],
    [-157,-2795,118,159,99,4,'MIDWAY'],[211,-3310,82,129,98,3,'OASIS'],
    [-242,-3860,104,213,66,1,'SKYLINE'],[-236,-6880,128,95,88,0,'FREMONT'],
  ];
  for(const a of towers)lot(p,'resort',...a);
  for(let i=0;i<7;i++)lot(p,'spire',-70-i*18,1430-29*i,17,28,59+((i*41)%94),i%5);
}
export function flyover(p,z,label){
  for(const s of [-1,1]){
    const board=assembly(p,'gantry',-780,z+s*282);
    const a=p.parts.at(-1);a.vegas.label=label;a.vegas.approach=s;
    for(const t of [-1,1])board(t*21,0,.65,.65,0,10);
    board(0,0,43,.75,8,10);board(0,0,34,.55,7,12);
  }
  const span=assembly(p,'bridge',-780,z);
  span(0,0,42,88,8,10);
  for(const s of [-1,1]){
    span(0,s*99,42,110,0,10,true,s===1?Math.PI:0);
    for(const t of [-1,1])span(15*t,s*35,2,3,0,8);
  }
}
