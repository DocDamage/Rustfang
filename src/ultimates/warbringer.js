import { ULTIMATES } from '../config/ultimates.js';
import { castSegment } from '../physics/queries.js';
import { boom, faceTarget, hold, landed } from '../supers/common.js';
import { sendFlyer } from '../supers/flyers.js';
import { spotTarget } from '../weapons/turret.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { opzero: car, firingline: bot } = ULTIMATES;

function aim(f, dt) {
  hold(f, dt);
  faceTarget(f, f.super.target, 3, dt);
}

export const opzero = {
  start(f, world) {
    const t = spotTarget(world, f, f.yaw, car.seek, 1);
    const x = t ? t.body.x + t.body.vx * car.lead : f.body.x + Math.sin(f.yaw) * car.ahead;
    const z = t ? t.body.z + t.body.vz * car.lead : f.body.z + Math.cos(f.yaw) * car.ahead;
    f.turret = null;
    Object.assign(f.super, { target: t, x, y: t?.body.y ?? f.body.y, z, hits: [], step: 0, time: 0 });
  },
  wind: aim,
  run(f, cmd, dt, world) {
    const s = f.super;
    f.yaw -= cmd.moveX * car.steer * dt;
    const pace = f.def.topSpeed * car.pace * cmd.throttle;
    f.body.vx = Math.sin(f.yaw) * pace;
    f.body.vz = Math.cos(f.yaw) * pace;
    s.time -= dt;
    if (s.time > 0) return;
    if (s.step === car.waves.length) return endUltimate(f, world);
    const [count, radius] = car.waves[s.step];
    for (let i = 0; i < count; i++) {
      const yaw = s.step + i * Math.PI * 2 / count;
      const x = s.x + Math.sin(yaw) * radius;
      const z = s.z + Math.cos(yaw) * radius;
      const target = { x, y: s.y + 0.25, z };
      const life = car.first + i * car.within;
      sendFlyer(world, f, 'heavyRound', { x, y: target.y + car.drop, z, vy: -car.drop / life,
        life, target, hits: s.hits, look: Number(count === 1) });
      world.events.emit('batteryMark', target);
    }
    s.time = ++s.step < car.waves.length ? car.gap : car.first + 0.1;
  },
};

export const firingline = {
  start(f, world) {
    Object.assign(f.super, { target: spotTarget(world, f, f.yaw, bot.seek, 1), step: 0, time: bot.time, hits: [] });
  },
  wind: aim,
  run(f, cmd, dt, world) {
    const { body: b, super: s } = f;
    hold(f, dt);
    f.yaw -= cmd.moveX * bot.turn * dt;
    if ((s.time -= dt) <= 0) {
      f.openUntil = world.time + bot.open;
      return endUltimate(f, world);
    }
    if (bot.time - s.time < s.step * bot.beat) return;
    const last = ++s.step >= bot.most;
    const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    for (const t of world.targets) {
      if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > bot.high) continue;
      const [x, z] = [t.body.x - b.x, t.body.z - b.z];
      const gap = x * dx + z * dz;
      if (gap < bot.near || gap > bot.far || Math.abs(x * dz - z * dx) > gap * bot.cone + t.body.radius) continue;
      if (castSegment(world.colliders, b.x, b.y + 2, b.z, t.body.x, t.body.y + 1, t.body.z) < 0.98) continue;
      if (s.hits.filter((other) => other === t).length >= bot.most) continue;
      const result=land(world, f, t, bot.part, last ? bot.last : bot.knock, bot.stop, dx, dz);
      if(result==='missed')continue;
      s.hits.push(t);
      if (landed(result)) {
        countHit(f, shareOf(t, bot.part), bot.name);
      }
    }
    world.events.emit('siegeFire', { by: f, x: b.x + dx * 3, y: b.y + 2, z: b.z + dz * 3, yaw: f.yaw });
    if (s.step % bot.shell === 0) {
      const reach = bot.far * castSegment(world.colliders, b.x, b.y + 2, b.z, b.x + dx * bot.far, b.y + 2,
        b.z + dz * bot.far);
      boom(world, f, b.x + dx * reach, b.y + 2, b.z + dz * reach, bot.blast, bot.wall, 'firingline');
    }
  },
};
