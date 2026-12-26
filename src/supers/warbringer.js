import { cancelAttack } from '../combat/attack.js';
import { SUPERS } from '../config/supers.js';
import { fireRound, fireShell, spotTarget, train } from '../weapons/turret.js';
import { faceTarget, hitAround, hold, nameIt } from './common.js';
import { sendFlyer } from './flyers.js';

const { barrage: car, suppression: bot } = SUPERS;
const coax = { ...car, damage: car.round, knock: [1, 0] };

export const barrage = {
  start(f, world) {
    f.turret = f.yaw;
    Object.assign(f.super, { wind: car.wind, step: 0, time: car.first, next: 0,
      target: spotTarget(world, f, f.yaw, car.seek, 1) });
  },
  tick(f, dt, world, cmd) {
    const { super: s, body: b } = f;
    train(f, s.target, car.aim, dt, 0.18);
    if (s.wind > 0) {
      s.wind -= dt;
      b.vx *= 0.85;
      b.vz *= 0.85;
      return;
    }
    f.yaw -= cmd.moveX * car.turn * dt;
    b.vx = Math.sin(f.yaw) * car.pace;
    b.vz = Math.cos(f.yaw) * car.pace;
    s.time -= dt;
    if (s.step === car.shells) {
      if (s.time <= 0) s.on = '';
      return;
    }
    if (s.time <= 0) {
      fireShell(f, car, 1, s.target, world);
      s.time = ++s.step === car.shells ? car.rest : car.gap;
      nameIt(f, car.name);
    } else if ((s.next -= dt) <= 0) {
      fireRound(f, coax, world);
      s.next = 1 / car.rate;
    }
  },
};

function rocket(f, world, n) {
  const { body: b, super: s } = f;
  const t = s.target?.canBeHit() ? s.target.body : null;
  const side = n % 2 ? 1 : -1;
  const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const x = b.x + dz * side;
  const y = b.y + 4.2;
  const z = b.z - dx * side;
  const spread = side * Math.floor(n / 2) * bot.spread * 0.5;
  // Predict touchdown once. Changing direction after seeing the circle beats the rocket.
  const up = t && !t.grounded ? Math.max(0, t.y - b.y) : 0;
  const landing = up ? (t.vy + Math.sqrt(t.vy ** 2 + 2 * bot.gravity * up)) / bot.gravity : bot.lead;
  const lead = Math.min(bot.flight, landing);
  const mark = { x: (t ? t.x + t.vx * lead : b.x + dx * 12) + dz * spread, y: (up ? b.y : t?.y ?? b.y) + 0.4,
    z: (t ? t.z + t.vz * lead : b.z + dz * 12) - dx * spread };
  const time = bot.flight;
  sendFlyer(world, f, 'podRocket', { x, y, z, vx: (mark.x - x) / time,
    vy: (mark.y - y) / time + bot.gravity * time / 2, vz: (mark.z - z) / time, target: mark, life: time });
  world.events.emit('batteryMark', mark);
}

export const suppression = {
  start(f, world) {
    cancelAttack(f);
    Object.assign(f.super, { wind: bot.wind, step: 0, time: bot.strikeGap,
      target: spotTarget(world, f, f.yaw, bot.seek, 1.15) });
  },
  tick(f, dt, world) {
    const { super: s, body: b } = f;
    hold(f, dt);
    const gap = faceTarget(f, s.target, 6, dt);
    if (s.wind > 0) {
      s.wind -= dt;
      return;
    }
    s.time -= dt;
    if (s.step < bot.strikes) {
      const pace = Math.max(0, Math.min(bot.glide, (gap - bot.close) / dt));
      const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      b.vx = dx * pace;
      b.vz = dz * pace;
      if (s.time > 0) return;
      const x = b.x + dx * bot.reach;
      const z = b.z + dz * bot.reach;
      const last = ++s.step === bot.strikes;
      hitAround(world, f, { ...bot, knock: last ? bot.last : bot.knock, kind: 'super', free: true, heavy: true },
        x, b.y + 2, z, bot.radius);
      world.events.emit('siegeFire', { by: f, x, y: b.y + 2, z, yaw: f.yaw });
      s.time = last ? bot.first : bot.strikeGap;
    } else if (s.time <= 0) {
      if (s.step >= bot.strikes + bot.rockets) {
        s.on = '';
        return;
      }
      rocket(f, world, s.step - bot.strikes);
      s.time = ++s.step === bot.strikes + bot.rockets ? bot.after : bot.gap;
      nameIt(f, bot.name);
    }
  },
};
