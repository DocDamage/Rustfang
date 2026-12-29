import {allied} from '../core/teams.js';
// The guns everybody has: instant, endless, and too hot to hold down for long.
import { GUNS } from '../config/weapons.js';
import { deliver } from '../combat/hits.js';
import { castSegment } from '../physics/queries.js';
import { shootMines } from './field-mines.js';
import { aimFrom, gunCone, muzzleOf } from './aim.js';

const muzzle = { x: 0, y: 0, z: 0 };
const aim = { x: 0, y: 0, z: 1, target: null };
const spec = { damage: 0, knock: [0, 0], stop: 0, shot: true, light: true, kind: 'bullet' };

export const gunOf = (f) => f.driver?.gun ?? GUNS[f.tune.gun];

export function coolGuns(f, dt) {
  const a = f.arms;
  a.heat = Math.max(0, a.heat - dt / gunOf(f).cool);
  if (a.hot && a.heat <= 0) a.hot = false;
}

/** How much of its damage a round still does this far out. */
const bite = (gun, gap) => (gap <= gun.full ? 1 : Math.max(0, 1 - (gap - gun.full) / (gun.range - gun.full)));

function ignite(f, t, gun, world) {
  if (t.isDummy || t.arms.burn > gun.burn) return;
  if (t.arms.burn <= 0) world.events.emit('ablaze', t);
  Object.assign(t.arms, { burn: gun.burn, burnBy: f });
}

/** One round. The first of a few that leave together is the one that gets heard. */
function round(f, gun, first, world, visual) {
  let { target } = aim;
  const wobble = gun.spread + (f.aimError ?? 0) * gun.shake;
  const dx = aim.x + world.rng.range(-wobble, wobble);
  const dy = aim.y + world.rng.range(-wobble, wobble) * 0.6;
  const dz = aim.z + world.rng.range(-wobble, wobble);
  let gap = gun.range;
  let hit = false;
  if (target) {
    gap = Math.hypot(target.body.x - muzzle.x, target.body.z - muzzle.z);
    const miss = Math.hypot(dx - aim.x, dy - aim.y, dz - aim.z) * gap;
    hit = miss < target.body.radius + 0.25;
  }
  const ray=hit&&world.armorRays?.get(target);
  if(ray){
    const t=ray(muzzle,dx,dy,dz,gun.range);
    hit=Number.isFinite(t);
    if(hit)gap=t;
    else{
      // The lock-on hull was hollow along this ray. Continue the same
      // round, without a second aim assist or another random spread roll.
      const norm=dx*dx+dz*dz;
      let nearest=gun.range,next=null;
      for(const other of world.targets){
        if(other===target||other===f||allied(world,other,f)||!other.canBeHit())continue;
        const b=other.body,rx=b.x-muzzle.x,rz=b.z-muzzle.z;
        const along=(rx*dx+rz*dz)/norm;
        if(!(along>gap&&along<nearest)||Math.abs(rx*dz-rz*dx)>b.radius*Math.sqrt(norm))continue;
        const h=muzzle.y+dy*along-b.y;
        if(h<0||h>b.height)continue;
        const distance=world.armorRays.get(other)?.(muzzle,dx,dy,dz,nearest)??along;
        if(distance<nearest){nearest=distance;next=other;}
      }
      if(next){target=next;hit=true;gap=nearest;}
    }
  }
  const reach = hit ? gap : gun.range;
  const [x, y, z] = [muzzle.x + dx * reach, muzzle.y + dy * reach, muzzle.z + dz * reach];
  const t = hit&&!ray ? 1 : castSegment(world.colliders, muzzle.x, muzzle.y, muzzle.z, x, y, z);
  if(t<1)hit=false;
  const shot = { by: f, gun: f.driver?.type ?? f.tune.gun, first, x0: muzzle.x, y0: muzzle.y, z0: muzzle.z,
    x: muzzle.x + dx * reach * t,
    y: Math.max(0, muzzle.y + dy * reach * t), z: muzzle.z + dz * reach * t, wall: t < 1, target: hit ? target : null };
  if (hit) {
    spec.damage = gun.damage * bite(gun, gap);
    const answer = deliver(world, f, target, spec, dx, dz, 1, shot);
    if (answer === 'parried' || answer === 'blocked') shot.target = null;
    else if (gun.burn && answer !== 'dodged') ignite(f, target, gun, world);
  }
  shootMines(world, f, muzzle, shot);
  if(visual)shot.driverGun=visual;
  world.events.emit('bullet', shot);
}

/** `trigger` is whether the guns are being held. */
export function tickGuns(f, cmd, trigger, dt, world) {
  const a = f.arms;
  if (!trigger || a.hot) {
    coolGuns(f, dt);
    return;
  }
  const gun = gunOf(f);
  a.heat = Math.min(1, a.heat + dt / gun.hot);
  if (a.heat >= 1) {
    a.hot = true;
    world.events.emit('overheat', f);
    return;
  }
  if (world.time < a.next) return;
  a.next = world.time + 1 / gun.rate;
  a.firedAt = world.time;
  a.side = -a.side;
  muzzleOf(f, a.side, muzzle);
  aimFrom(f, cmd, world, muzzle, gun.range, gunCone(f, gun), aim);
  const visual=f.driver&&{
    slot:f.driver.index,variant:!!f.variant,placement:f.placement,at:a.firedAt,side:a.side,
    x0:muzzle.x,y0:muzzle.y,z0:muzzle.z,dx:aim.x,dy:aim.y,dz:aim.z,range:Math.max(4,gun.range),
  };
  for (let i = 0; i < gun.rounds; i++) round(f, gun, i === 0, world, visual);
}
