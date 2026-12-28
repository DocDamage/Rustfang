// Short horizon choices supplement the street graph. Every action goes
// through ordinary controller input and the normal damage/transform rules.
import { CAR } from '../core/fighter.js';
import { wrapAngle,yawOf } from '../core/maths.js';
import { ACT } from '../core/input/actions.js';
import { allied } from '../core/teams.js';
import { formLock } from '../modes/state.js';
import { castSegment,groundAt } from '../physics/queries.js';
import { waterAt } from '../physics/land.js';
import { queryArea,covers } from '../physics/colliders.js';
import { puddleDepth } from '../physics/atmosphere.js';
import { WEAPONS } from '../config/weapons.js';
import { steer } from './wheel.js';
import { walkTo } from './legs.js';
import { tap } from './hands.js';

const hits=[],floor={};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wet=(world,p)=>waterAt(world.colliders.land,p.x,p.z)>p.y+.32;
function probe(world,b,x,z){
  const y=groundAt(world.colliders,x,z,b.y,1.2,.35,floor).y;
  const p={x,z,y};
  p.flood=wet(world,p);
  p.cost=p.flood?11:Math.max(0,b.y-y-1)*2+puddleDepth(world.air,x,z)*1.7;
  return p;
}

function safe(world,f,p,radius){
  return !world.fighters.some(a=>a.alive&&(a===f||allied(world,f,a))&&dist(a.body,p)<radius);
}

function weakPoint(world,x,y,z){
  const n=queryArea(world.colliders,x-.32,z-.32,x+.32,z+.32,hits);
  for(let i=0;i<n;i++){
    const s=hits[i];
    if(s.indestructible||s.minY>y+.3||s.maxY<y-.3||!covers(s,x,z,.32))continue;
    const o=world.ruin?.byShape?.get(s);
    if(o&&!o.down)return {o,s,hp:o.health};
    const section=world.ruin?.sections?.byGroup.get(s.group);
    if(section&&!section.down)return {o:section,s,hp:section.strength};
    if(s.prop)return {o:s.prop,s,hp:1};
    const node=world.place.show?.nodes?.find(a=>a.active&&a.shapes.includes(s));
    if(node)return {o:node,s,hp:node.hp};
  }
}

// Shoot a destructible support alongside a rival, never the bot's own
// crossing. Scan only the small area around a visible, nearby opponent.
function cutoff(world,f,b,dx,dz){
  if((!world.ruin&&!world.place.show)||!f.arms.slots.some(s=>s.ammo))return;
  for(const other of world.fighters){
    if(other===f||!other.alive||allied(world,f,other))continue;
    const t=other.body,d=dist(b,t);
    if(d<11||d>38||!t.grounded)continue;
    const owner=weakPoint(world,t.x,t.y-.18,t.z);
    if(!owner||owner.s.prop||owner.s.maxY-owner.s.minY>5||owner.hp>50)continue;
    // Never remove the surface supporting us or a teammate, even on a long span.
    if(world.fighters.some(a=>a.alive&&(a===f||allied(world,f,a))&&
      covers(owner.s,a.body.x,a.body.z,1)))continue;
    const x=t.x+t.vx*.12,z=t.z+t.vz*.12,y=owner.s.maxY-.32;
    if(!covers(owner.s,x,z,0)||!safe(world,f,{x,z},9))continue;
    const along=(x-b.x)*dx+(z-b.z)*dz;
    if(along>0&&Math.abs((x-b.x)*dz-(z-b.z)*dx)<5)continue;
    const hit=castSegment(world.colliders,b.x,b.y+1.2,b.z,x,y,z);
    if(hit<.75)continue;
    return {x,y,z,kind:'cutoff',owner};
  }
}

function plan(brain,world,goal,morph){
  const f=brain.f,b=f.body,gap=dist(b,goal);
  if(gap<4)return;
  const dx=(goal.x-b.x)/gap,dz=(goal.z-b.z)/gap;
  const range=Math.min(17,gap),x=b.x+range*dx,z=b.z+range*dz;
  const mid=probe(world,b,x,z),near=probe(world,b,b.x+dx*range*.48,b.z+dz*range*.48);
  const ray=castSegment(world.colliders,b.x,b.y+1,b.z,x,b.y+1,z);
  const destroy=world.bout.rule!=='race'&&world.bout.mode?.rules.destructible!==false;
  if(destroy){
    const target=cutoff(world,f,b,dx,dz);
    if(target)return target;
  }
  if(ray<1){
    const d=range*ray+.08,px=b.x+dx*d,pz=b.z+dz*d;
    const owner=destroy&&weakPoint(world,px,b.y+1,pz);
    const speed=Math.hypot(b.vx,b.vz);
    if(owner&&owner.hp<=Math.max(40,speed*3)&&f.form===CAR&&
       (speed>13||d>10)&&Math.abs(wrapAngle(yawOf(dx,dz)-f.yaw))<.37){
      return {kind:'breach',x:px,z:pz,y:b.y+1,owner};
    }
    if(morph&&d<10&&(goal.y>b.y+2||b.wall.hit||b.afloat))
      return {...goal,kind:'climb'};
    return;
  }
  if(b.afloat&&morph&&(!mid.flood&&goal.y>b.y+1.8))return {...goal,kind:'climb'};
  if(b.mud>.6&&morph&&gap>10&&(f.form!==CAR||Math.hypot(b.vx,b.vz)<8))
    return {...goal,kind:'bog'};
  // A collapsing block has a dedicated route to shore. Never steer into
  // a flooded shortcut when the route planner is trying to escape it.
  if(world.sinking?.lost&&(near.flood||mid.flood))return;
  if(near.flood||mid.flood||mid.cost+near.cost>2){
    let best=mid.cost+near.cost-1.65,choice;
    for(const sign of [-1,1]){
      const offset=Math.min(5,range*.32)*sign;
      const a=probe(world,b,x+dz*offset,z-dx*offset);
      if(a.flood||(world.sinking&&!world.sinking.isSafe(a.x,a.z))||a.y<b.y-1.4||a.y>b.y+1.1)continue;
      const c=probe(world,b,(a.x+b.x)*.5,(a.z+b.z)*.5);
      if(a.cost+c.cost>=best||castSegment(world.colliders,b.x,b.y+.9,b.z,a.x,a.y+.9,a.z)<1)continue;
      choice={...a,kind:'detour'};best=a.cost+c.cost;
    }
    if(choice)return choice;
    if((near.flood||mid.flood)&&morph)return {...goal,kind:'cross'};
  }
}

function flip(brain,world,car){
  const {f,hands}=brain;
  if((f.form===CAR)===car||world.time<brain.flipAfter||f.climb.active||brain.string)return;
  tap(hands,'transform');
  brain.flipAfter=world.time+1.1;
  if(!car)brain.footSince=world.time;
}

function fire(brain,world,p){
  const {f,hands}=brain,b=f.body;
  const yaw=yawOf(p.x-b.x,p.z-b.z),d=dist(b,p);
  const slot=f.arms.slots.findIndex(s=>s.ammo&&['power','fire','homing'].includes(s.id));
  if(slot<0||!safe(world,f,p,WEAPONS[f.arms.slots[slot].id].blast+3))return false;
  const elevation=Math.atan2(p.y-b.y-(f.form===CAR?.95:2.3),d);
  if(f.form===CAR&&(Math.abs(wrapAngle(yaw-f.yaw))>.13||Math.abs(elevation)>.12))return false;
  hands.cmd.aimYaw=yaw;hands.cmd.aimPitch=elevation;
  if(world.time>=brain.fireAfter){
    if(slot!==f.arms.pick)tap(hands,'slot'+(slot+1));
    tap(hands,'fire');brain.fireAfter=world.time+.65;
  }
  return true;
}

export function tacticalTravel(brain,world,goal){
  const {f,hands}=brain,b=f.body;
  if(!goal||f.driver||f.state!=='ok'||b.ride.on||f.super.on||f.tie.kind||f.swing.kind)return false;
  const morph=world.bout.rule==='hybrid'&&!formLock(world,f);
  const t=brain.terrain??={next:0};
  if(world.time>=t.next||t.place!==world.place||t.revision!==world.ruin?.shape||
    Math.hypot(goal.x-t.x,goal.z-t.z)>7){
    t.next=world.time+.19;t.x=goal.x;t.z=goal.z;t.place=world.place;t.revision=world.ruin?.shape;
    t.choice=plan(brain,world,goal,morph);
  }
  const p=t.choice;
  if(!p||p.owner?.o.down||p.owner?.o.active===false)return false;
  const yaw=yawOf(p.x-b.x,p.z-b.z);
  if(p.kind==='climb'||p.kind==='bog'){
    if(!morph)return false;
    if(f.form===CAR)flip(brain,world,false);
    else walkTo(brain,world,goal);
  }else if(p.kind==='cutoff'){
    if(!fire(brain,world,p))return false;
    hands.cmd.moveY=.6;
  }else if(f.form!==CAR){
    if(p.kind==='cross'&&morph)flip(brain,world,true);
    walkTo(brain,world,p);
  }else{
    const off=steer(brain,yaw,1,world.time);
    hands.cmd.aimYaw=f.yaw;
    if(p.kind==='breach'){
      if((p.owner.s.prop||!fire(brain,world,p))&&off<.12&&b.roadWet<.5)hands.cmd.held|=ACT.boost;
    }
  }
  brain.intent=p.kind;
  return true;
}

export function weatherPace(brain,world){
  const {f,hands}=brain,b=f.body,cmd=hands.cmd;
  if(f.form!==CAR||!b.grounded||b.afloat||b.ride.on)return;
  const risk=Math.max(b.roadWet||0,world.air.fog*.8,b.mud||0);
  if(risk<.28)return;
  const bend=Math.abs(cmd.moveX);
  const safeSpeed=(54-24*risk)*(1-.54*bend);
  if(bend>.28||risk>.72){
    cmd.held&=~(ACT.boost|ACT.handbrake);
    hands.taps&=~(ACT.boost|ACT.handbrake);
    hands.until.boost=hands.until.handbrake=0;
  }
  if(Math.hypot(b.vx,b.vz)>safeSpeed){
    cmd.throttle=0;cmd.brake=Math.max(cmd.brake,.4+.45*risk);
    if(!brain.intent)brain.intent='wet-brake';
  }
}
