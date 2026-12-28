import {sweepTarget} from './swept-target.js';
// Everything in flight or lying in wait: missiles, bombs, mines and fuel, all from one fixed pool.
import { ARMS, WEAPONS } from '../config/weapons.js';
import { hidden } from '../combat/smoke.js';
import { bottomAt } from '../physics/land.js';
import { castSegment } from '../physics/queries.js';
import { chestOf } from './aim.js';
import { explode } from './blast.js';
import { bounceBomb } from './ricochet.js';
import { restMine, tripMines } from './mine.js';
import { spill } from './napalm.js';

export const createShots = () => Array.from({ length: ARMS.shots }, () => ({
  life: 0, id: '', gear: null, by: null, target: null, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
  age: 0, bounces: 0, stuck: false, turn: 0,
}));

/** Sends one shot off from `from` along the unit direction `aim`. */
export function launch(world, f, id, from, aim) {
  const gear = WEAPONS[id];
  const s = world.shots.find((shot) => shot.life <= 0);
  if (!s) return null;
  const carry = Math.max(0, f.body.vx * aim.x + f.body.vz * aim.z) * 0.6;
  const speed = gear.speed + carry;
  Object.assign(s, { life: gear.life, id, gear, by: f, target: aim.target, x: from.x, y: from.y, z: from.z,
    px: from.x, py: from.y, pz: from.z, vx: aim.x * speed, vy: aim.y * speed + (gear.lift ?? 0), vz: aim.z * speed,
    age: 0, bounces: 0, stuck: false, turn: gear.turn ?? 0 });
  world.events.emit('launch', s);
  return s;
}

/** Bends the flight toward the target's chest without changing speed. */
function follow(s, dt, world) {
  const { target: t } = s;
  if (!s.turn || !t || !t.canBeHit() || s.age < 0.08 || hidden(world, t, s.x, s.z)) return;
  const speed = Math.hypot(s.vx, s.vy, s.vz);
  const gap = Math.hypot(t.body.x - s.x, chestOf(t) - s.y, t.body.z - s.z) || 1;
  const ahead = Math.min(0.5, gap / speed) * 0.7;
  const dx = t.body.x + t.body.vx * ahead - s.x;
  const dy = chestOf(t) - s.y;
  const dz = t.body.z + t.body.vz * ahead - s.z;
  const far = Math.hypot(dx, dy, dz) || 1;
  const dot = (dx * s.vx + dy * s.vy + dz * s.vz) / (far * speed);
  if (dot < -0.2) return; // flown past: it does not come back round
  const angle = Math.acos(Math.min(1, dot));
  const k = angle < 1e-3 ? 1 : Math.min(1, (s.turn * dt) / angle);
  const x = s.vx / speed + (dx / far - s.vx / speed) * k;
  const y = s.vy / speed + (dy / far - s.vy / speed) * k;
  const z = s.vz / speed + (dz / far - s.vz / speed) * k;
  const size = Math.hypot(x, y, z) || 1;
  s.vx = (x / size) * speed;
  s.vy = (y / size) * speed;
  s.vz = (z / size) * speed;
}

/** Turned around by a shield, straight back at whoever sent it. */
function sendBack(s, f, world) {
  const from = s.by;
  const speed = Math.hypot(s.vx, s.vy, s.vz) * ARMS.reflected;
  const gap = Math.hypot(from.body.x - s.x, chestOf(from) - s.y, from.body.z - s.z) || 1;
  s.vx = ((from.body.x - s.x) / gap) * speed;
  s.vy = ((chestOf(from) - s.y) / gap) * speed;
  s.vz = ((from.body.z - s.z) / gap) * speed;
  Object.assign(s, { by: f, target: from, life: s.gear.life, age: 0 });
  world.events.emit('reflect', { by: f, x: s.x, y: s.y, z: s.z });
}

/** Napalm spills; everything else blows up. */
function goOff(s, target, world) {
  if (s.id === 'napalm') spill(s, target, world);
  else explode(s, target, world);
}

const ask = { from: null, shot: true, pierce: false, heavy: false, vx: 0, vy: 0, vz: 0 };

function meetTargets(s, world, x,y,z,wall,dt) {
  const candidates=[];
  for (const t of world.targets) {
    if(t===s.by||!t.canBeHit())continue;
    const ray=world.armorRays?.get(t);
    // Project into the current target frame. New shots spawn after
    // movement and must not collide with a fighter's earlier position.
    const b=t.body,prev=s.age>dt&&t.prev?t.prev:b;
    const u=b.x-prev.x,v=b.y-prev.y,w=b.z-prev.z;
    const from={x:s.x+u,y:s.y+v,z:s.z+w};
    const time=ray?ray(from,x-u,y-v,z-w,wall):sweepTarget(from,x-u,y-v,z-w,b,s.gear.radius??0);
    if(time<wall||time===1&&wall===1)candidates.push({t,time});
  }
  candidates.sort((a,b)=>a.time-b.time);
  for(const {t,time} of candidates){
    const place=()=>{
      s.x+=x*time;s.y+=y*time;s.z+=z*time;
    };
    if (t.guard) {
      Object.assign(ask, { from: s.by, vx: s.vx, vy: s.vy, vz: s.vz });
      const answer = t.guard(ask);
      if (answer === 'dodged' || answer === 'missed') continue;
      if (answer === 'parried') {
        place();sendBack(s, t, world);
        return true;
      }
      if (answer === 'blocked') {
        place();goOff(s, null, world);
        return true;
      }
    }
    place();goOff(s, t, world);
    return true;
  }
  return false;
}

function fly(s, dt, world) {
  follow(s, dt, world);
  if (s.gear.gravity) s.vy -= s.gear.gravity * dt;
  const nx = s.x + s.vx * dt;
  const ny = s.y + s.vy * dt;
  const nz = s.z + s.vz * dt;
  const low = bottomAt(world.colliders, nx, nz, ny) + 0.25;
  const ground = ny < low ? (s.y <= low ? 0 : (s.y-low)/(s.y-ny)) : 1;
  const t = Math.min(ground,castSegment(world.colliders, s.x, s.y, s.z, nx, ny, nz));
  if(s.id!=='mine'&&meetTargets(s,world,nx-s.x,ny-s.y,nz-s.z,t,dt))return;
  if (t < 1) {
    if (s.id === 'ricochet' && bounceBomb(s, dt, world)) return;
    s.x += (nx - s.x) * t * 0.95;
    s.y = Math.max(low + 0.05, s.y + (ny - s.y) * t * 0.95);
    s.z += (nz - s.z) * t * 0.95;
    if (s.id === 'mine') restMine(s);
    else goOff(s, null, world);
    return;
  }
  s.x = nx;
  s.y = ny;
  s.z = nz;
}

export function tickShots(dt, world) {
  for (const s of world.shots) {
    if (s.life <= 0) continue;
    s.life -= dt;
    s.age += dt;
    s.px = s.x;
    s.py = s.y;
    s.pz = s.z;
    if (s.life <= 0) {
      goOff(s, null, world);
      continue;
    }
    if (!s.stuck) fly(s, dt, world);
  }
  tripMines(world);
}
