// Authored circuits, built from Rustfang's native stunt-arena pieces and collision system.
import { createStreets, isOpen, openNear, middleOf, SIZE, straight, spread, indexOf } from '../ai/streets.js';
import { widePath } from '../ai/wide-route.js';
import { groundAt } from '../physics/queries.js';
import { floorOf, waterAt } from '../physics/land.js';

const P = (k, x, z, r, w, l, h) => ({ k, x, y: 0, z, r, w, l, h });
const loop = [[-75,-78], [0,-96], [75,-78], [96,0], [75,78], [0,96], [-75,78], [-96,0]];
const quarry = [[-95,-90], [-30,-100], [72,-90], [104,-20], [75,74], [14,102], [-75,90],
  [-105,12], [-58,-22], [0,15], [52,0], [18,-44]];
const switchback = [[-100,-95], [0,-95], [95,-95], [100,-28], [35,-18], [35,48],
  [92,90], [0,106], [-96,82], [-96,0], [-40,-15], [-40,-62]];

export const CIRCUITS = [
  { name: 'Foundry Loop', gates: loop, note: 'Fast industrial oval with a segmented inner barrier.',
    layout: { name: 'Foundry Loop', spawn: [-112,-80,90], pieces: [
      ...[-45,0,45].map(x => P('block',x,0,0,24,44,7)),
      P('strip',0,-96,90,18,16), P('strip',0,96,270,18,16),
      P('block',0,-60,90,8,42,3), P('block',0,60,90,8,42,3),
      P('block',-119,0,0,8,59,4), P('block',119,0,0,8,59,4),
    ] } },
  { name: 'Quarry Run', gates: quarry, note: 'A rough off-road course with jump crests, hairpins and boost strips.',
    layout: { name: 'Quarry Run', spawn: [-115,-105,90], pieces: [
      P('hill',22,-100,90,30,24,3), P('hill',99,15,0,28,28,4),
      P('hill',-96,49,0,28,22,3), P('hill',-22,101,90,27,28,2),
      P('strip',-45,-102,90,16,12), P('kicker',59,28,0,18,10,2),
      P('block',57,-44,0,21,17,8), P('block',-45,45,0,24,21,7),
      P('block',-20,-48,0,14,18,6), P('block',15,65,0,20,10,4),
    ] } },
  { name: 'Slag Switchback', gates: switchback,
    note: 'Tight switchbacks, industrial islands and two technical straights.',
    layout: { name: 'Slag Switchback', spawn: [-120,-99,90], pieces: [
      P('block',0,-55,90,12,72,6), P('block',68,16,0,12,39,8),
      P('block',-69,28,0,15,45,6), P('block',0,51,90,12,35,7),
      P('strip',0,-95,90,18,14), P('strip',0,106,270,18,14),
      P('block',0,0,0,15,18,10),
    ] } },
];
export const VERTICAL_FOUNDRY = {name:'Vertical Foundry',spawn:[0,-90,0],pieces:[
  P('block',-43,0,0,28,35,12),P('block',43,0,0,28,35,20),P('block',0,44,0,30,32,26),
  P('wedge',-43,-35,0,16,34,12),P('wedge',43,-42,0,16,48,20),
  P('pad',0,12,0,12,8,31),P('bars',0,0,0,18,20,12),P('block',0,-39,0,25,25,7),
]};
export const circuitOf = name => CIRCUITS.find(c => c.name === name);
export const circuitNames = () => ['Auto circuit', 'Selected arena', ...CIRCUITS.map(c => c.name)];
const ground = { y: 0, slopeX: 0, slopeZ: 0 };
export function roadHeight(world, x, z) {
  const y = floorOf(world.colliders.land,x,z);
  return groundAt(world.colliders,x,z,y+3,0,0.5,ground).y;
}
function snap(streets, world, x, z) {
  if (streets.wide) {
    for (let r=0;r<=32;r+=4) for (let i=0;i<12;i++) {
      const px=x+Math.sin(i*Math.PI/6)*r,pz=z+Math.cos(i*Math.PI/6)*r;
      if (isOpen(streets,px,pz)) return {x:px,z:pz,y:roadHeight(world,px,pz)};
    }
  } else {
    const i=openNear(streets,x,z,12);
    if (i>=0) {
      const px=middleOf(i%SIZE,streets.cell),pz=middleOf(Math.floor(i/SIZE),streets.cell);
      return {x:px,z:pz,y:roadHeight(world,px,pz)};
    }
  }
  return null;
}
/** Builds an ordered, connected route on the current map when not using an authored circuit. */
export function connectedRoute(world, count, fallback, options = {}) {
  const streets=createStreets(world);
  const anchor=world.fighters[0].body;
  const center=snap(streets,world,anchor.x,anchor.z);
  if (!center) return fallback;
  const radius=(streets.wide?85:Math.min(75,world.colliders.limit*0.52))*(options.radius??1);
  const gates=[];
  for (let i=0;i<count;i++) {
    const a=i*2*Math.PI/count+(options.angle??0);
    for (let k=0;k<10;k++) {
      const d=radius*(1-k*0.07);
      const p=snap(streets,world,center.x+Math.sin(a)*d,center.z+Math.cos(a)*d);
      if (!p || gates.some(v=>Math.hypot(p.x-v.x,p.z-v.z)<16)) continue;
      const prev=gates.at(-1)??center;
      if (streets.wide && !straight(streets,prev.x,prev.z,p.x,p.z)) {
        const path=widePath(streets,prev.x,prev.z,p.x,p.z);
        if (!path.length || Math.hypot(path.at(-1)[0]-p.x,path.at(-1)[1]-p.z)>7) continue;
      }
      if (!streets.wide) {
        const far=new Int16Array(SIZE*SIZE);
        spread(streets,indexOf(prev.x,prev.z,streets.cell),far);
        if(far[indexOf(p.x,p.z,streets.cell)]===32767)continue;
      }
      if (world.colliders.land && floorOf(world.colliders.land,p.x,p.z)<waterAt(world.colliders.land,p.x,
        p.z)-1) continue;
      gates.push(p); break;
    }
  }
  if (gates.length<3) return fallback;
  return gates;
}
export function raceCourse(world, rules, fallback) {
  const circuit=circuitOf(world.place.name);
  const gates=circuit ? circuit.gates.map(([x,z])=>({x,z,y:roadHeight(world,x,z)}))
    : connectedRoute(world,rules.route??8,fallback);
  return gates.map((p,i)=>{
    const prev=gates[(i+gates.length-1)%gates.length];
    const next=gates[(i+1)%gates.length];
    const yaw=Math.atan2(next.x-prev.x,next.z-prev.z);
    return {...p,yaw,width: circuit ? 11 : 9, index:i};
  });
}
export function raceGrid(world, m) {
  const gate=m.points[0], next=m.points[1];
  const yaw=Math.atan2(next.x-gate.x,next.z-gate.z);
  const streets=createStreets(world);
  world.fighters.forEach((f,i)=>{
    const lane=i%2?3:-3, back=10+Math.floor(i/2)*7;
    const x=gate.x-Math.sin(yaw)*back+Math.cos(yaw)*lane;
    const z=gate.z-Math.cos(yaw)*back-Math.sin(yaw)*lane;
    const p=snap(streets,world,x,z);
    if (!p) return;
    Object.assign(f.body,p,{vx:0,vy:0,vz:0,yaw,grounded:true});
    Object.assign(f.prev,p,{yaw});f.yaw=yaw;
  });
}
