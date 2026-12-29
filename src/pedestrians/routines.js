import { hand, tool, L, R } from '../render/crowd/pose.js';

// Each beat describes the end of a reach, its moving axis and the angle of the grip.
// The return doubles as a rest for the prop while the other hand answers.
const tasks=[
  ['phone','Frame a selfie',.26,1.62,.48,'pan',-.11],
  ['cup','Raise a toast',.31,1.45,.42,'nod',0],
  ['apple','Polish an apple',.12,1.26,.27,'circle',.15],
  ['camera','Scout a shot',.17,1.42,.4,'pan',0],
  ['flower','Offer a flower',.19,1.17,.51,'extend',.48],
  ['bouquet','Present flowers',.34,1.05,.43,'extend',.37],
  ['foamhand','Cheer the team',.43,1.73,.19,'wave',0],
  ['mic','Sing a chorus',.1,1.42,.28,'nod',-.46],
  ['fan','Cool off',.32,1.41,.29,'fan',-.25],
  ['water','Inspect the label',.2,1.25,.36,'turn',-.17],
  ['bottle','Clink bottles',.19,1.28,.47,'extend',.29],
  ['popcorn','Shake the popcorn',.25,1.12,.39,'shake',0],
  ['paperbag','Swing the groceries',.41,.86,.18,'swing',0],
  ['shopping','Show a purchase',.46,1.24,.31,'lift',0],
  ['briefcase','Hurry to work',.43,.84,.12,'swing',0],
  ['lunchpail','Lift the lunch pail',.4,1.06,.36,'lift',0],
  ['torch','Sweep a flashlight',.32,1.3,.4,'pan',1.24],
  ['dumbbell','Curl a weight',.28,1.42,.23,'lift',.2],
  ['shaker','Keep time',.38,1.38,.3,'shake',.54],
  ['tambourine','Play tambourine',.37,1.31,.29,'wave',.25],
  ['hotdog','Check the toppings',.16,1.26,.32,'turn',-.21],
  ['shutbook','Hold a book close',.1,1.15,.24,'nod',.19],
  ['clipboard','Review a checklist',.18,1.23,.39,'scan',-.62],
  ['leaflet','Hand out a flyer',.32,1.14,.5,'extend',-.27],
  ['pad','Study the notes',.12,1.18,.36,'scan',-.68],
  ['cards','Fan out cards',.18,1.23,.34,'fan',-.36],
  ['radio','Call dispatch',.22,1.46,.24,'nod',-.24],
  ['flag','Wave a pennant',.49,1.46,.26,'wave',.1],
  ['spraycan','Mix the paint',.32,1.1,.29,'shake',.28],
  ['magicwand','Trace a spell',.34,1.3,.42,'circle',.94],
  ['sandwich','Offer a bite',.2,1.27,.46,'extend',-.09],
  ['mug','Warm up with tea',.13,1.36,.29,'nod',-.19],
];
const responses=['Wave hello','Check wrist','Hail a ride','Look back','Point ahead','Bounce','Bow','Signal stop'];
export const activityList=tasks.flatMap((task,i)=>responses.map((label,j)=>({
  key:'a'+(100+i*8+j),name:task[1]+' · '+label,category:task[1],task,response:j,
})));

const mix=(a,b,k)=>a+(b-a)*k;
const pulse=(phase,start,length)=>Math.sin(Math.PI*Math.min(1,Math.max(0,(phase-start)/length)))**2;
export function routine(p,{task,response},t) {
  const [prop,,x,y,z,motion,angle]=task;
  const phase=(t/6)%1;
  const swing=phase*Math.PI*2;
  const s=Math.sin(swing*4), c=Math.cos(swing*4), fast=Math.sin(swing*11);
  const k=1-(1-pulse(phase,0,.65))**3, r=1-(1-pulse(phase,.55,.45))**2;
  let dx=0,dy=0,dz=0,rx=angle,ry=0,rz=0;
  p.look=-.23*k;
  p.twist=-.08*k;
  p.sway=.018*Math.sin(swing);
  p.nod=.025*s;
  switch (motion) {
    case 'pan': dx=.13*s;ry=-.3*s;p.look+=ry*k;break;
    case 'nod': dy=.032*s;p.nod+=.08*c*k;break;
    case 'circle': dx=.087*s;dy=.072*c;rz=.3*s;break;
    case 'extend': dz=.066*s;p.lean=.085*k;break;
    case 'wave': dx=.12*s;rz=.49*s;p.sway+=.043*s*k;break;
    case 'fan': rx+=.52*fast;dz=.055*fast;break;
    case 'turn': ry=.92*s;dx=.036*c;p.nod=.2*k;break;
    case 'shake': dy=.087*fast;rx+=.39*fast;break;
    case 'swing': dz=.17*s;dy=.055*s*s;p.twist=.13*s*k;break;
    case 'lift': dy=-.17*(1+c);dz=.08*c;break;
    case 'scan': dx=.055*s;p.look+=.14*s*k;p.nod=.28*k;break;
  }
  const low=['swing','lift'].includes(motion);
  hand(p,R,-mix(low?.4:.31,x+dx,k),mix(low?.81:1,y+dy,k),mix(low?.11:.29,z+dz,k),.23*k);
  tool(p,prop,R,mix(angle,rx,k),ry*k,rz*k,0,0,.016);
  let a=.31,b=.83,d=.15;
  p.look+=.27*r;
  switch (response) {
    case 0: a=.44+.106*fast;b=1.56;d=.25;p.tilt=.072*r;break;
    case 1: a=.07;b=1.22;d=.32;p.nod+=.38*r;p.look-=.22*r;break;
    case 2: a=.46;b=1.85;d=.16;p.look+=.29*r;p.nod-=.17*r;break;
    case 3: a=.32;b=.98;d=.05;p.look+=.61*r;p.twist+=.33*r;break;
    case 4: a=.4;b=1.37;d=.49;p.twist+=.19*r;break;
    case 5: a=.4;b=1.26+.16*s;d=.24;p.sway+=.055*s*r;p.nod+=.15*fast*r;break;
    case 6: a=.076;b=1.32;d=.22;p.lean+=.19*r;p.nod+=.28*r;break;
    case 7: a=.22;b=1.48;d=.46+.062*s;p.lean-=.074*r;break;
  }
  hand(p,L,mix(.31,a,r),mix(.83,b,r),mix(.13,d,r),.41*r);
  return p;
}
