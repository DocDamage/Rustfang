import {volumeContact} from '../combat/armor-contact.js';
// The road is hot. The invitation to hit him is even worse.
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { SUPERS } from '../config/supers.js';
import { boom, faceTarget, hitAround, hold, nameIt } from './common.js';
import { sendFlyer } from './flyers.js';

const { boulevard: car, eightcount: bot } = SUPERS;
const ram = { ...car, kind: 'super', heavy: true, free: true };

export const boulevard = {
  start(f, world) {
    Object.assign(f.super, { wind: car.wind, time: car.time, hits: [], trail: [], next: 0,
      target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), car.seek) });
  },
  tick(f, dt, world, cmd) {
    const { super: s, body: b } = f;
    if (s.wind > 0) {
      s.wind -= dt;
      b.vx *= 0.75;
      b.vz *= 0.75;
      faceTarget(f, s.target, 5, dt);
      return;
    }
    s.time -= dt;
    f.yaw -= cmd.moveX * car.turn * dt;
    const sweep = Math.sin((1 - s.time / car.time) * Math.PI * 2) * car.swing;
    const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    b.vx = dx * car.speed;
    b.vz = dz * car.speed;
    f.car.looseGrip = Math.abs(sweep);
    if (hitAround(world, f, ram, b.x + dx * car.reach, b.y + 1, b.z + dz * car.reach, car.radius, s.hits)) {
      nameIt(f, car.name);
      boom(world, f, b.x, b.y + 1, b.z, car.blast, car.wall, 'boulevard');
    }
    if ((s.next -= dt) <= 0) {
      sendFlyer(world, f, 'lick', { x: b.x - dx * 2.5 + dz * sweep, y: b.y + 0.5, z: b.z - dz * 2.5 - dx * sweep,
        life: SUPERS.lick.life, hits: s.trail });
      s.next = car.drop;
    }
    if (s.time <= 0 || b.wall.hit) s.on = '';
  },
};

export const eightcount = {
  start(f) {
    cancelAttack(f);
    Object.assign(f.super, { wind: 0, step: 0, time: bot.wait, answer: null, target: null });
  },
  tick(f, dt, world) {
    const { super: s, body: b } = f;
    hold(f, dt);
    s.time -= dt;
    if (s.step === 0) {
      if (s.answer) Object.assign(s, { step: 1, time: bot.close, target: s.answer });
      else if (s.time <= 0) {
        f.openUntil = world.time + bot.miss;
        Object.assign(s, { step: -1, time: bot.miss });
      }
      return;
    }
    if (s.step < 0 || s.step > bot.count) {
      if (s.time <= 0) s.on = '';
      return;
    }
    const gap = faceTarget(f, s.target, 25, dt);
    const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    const pace = gap > bot.seek ? 0 : Math.min(bot.glide, Math.max(0, gap - bot.reach) / dt);
    b.vx = dx * pace;
    b.vz = dz * pace;
    if (s.time > 0) return;
    const [x, y, z] = [b.x + dx * bot.reach, b.y + 2, b.z + dz * bot.reach];
    const last = s.step === bot.count;
    const contact=volumeContact(world,s.target,x,y,z,bot.radius);
    if (contact!==null && s.target.canBeHit() && gapTo(s.target, x, y, z) <= bot.radius) {
      deliver(world, f, s.target, { free: true, kind: 'super', heavy: last, damage: last ? bot.last : bot.jab,
        knock: last ? bot.knock : [2, 0], stop: last ? bot.stop : 0.02 }, dx, dz, 1, contact);
      nameIt(f, bot.name);
      if (last) boom(world, f, x, y, z, bot.blast, bot.wall, 'eightcount');
    }
    s.step++;
    s.time = bot.beat;
  },
};
