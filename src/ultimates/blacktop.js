import {mountedContact} from '../combat/mounted-contact.js';
// Four straight passes. The lane is fixed before he leaves the line, even if the target moves.
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { boom, faceTarget, hold, landed } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { lastlap: car, lastcount: bot } = ULTIMATES;

function mark(f) {
  const { super: s, body: b } = f;
  const angle = Math.atan2(s.x - b.x, s.z - b.z);
  const offset = s.step % 2 ? car.veer : -car.veer;
  const gap = Math.hypot(s.x - b.x, s.z - b.z);
  f.yaw = angle + Math.atan2(offset, gap || 1);
  Object.assign(s, { time: car.show, running: false, hits: [], length: Math.min(car.speed * car.most,
    gap + car.long) });
}

function impact(f, t, spec, last, world, contact) {
  const answer = land(world, f, t, spec.part, last ? spec.last : spec.knock, spec.stop, Math.sin(f.yaw),
    Math.cos(f.yaw), contact);
  if (landed(answer)) countHit(f, shareOf(t, spec.part), spec.name);
}

export const lastlap = {
  start(f, world) {
    const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    const t = seekTarget(world, f, dx, dz, car.seek);
    Object.assign(f.super, { target: t, step: 0, x: t?.body.x ?? f.body.x + dx * car.ahead, y: t?.body.y ?? f.body.y,
      z: t?.body.z ?? f.body.z + dz * car.ahead });
    mark(f);
  },
  wind(f) { f.body.vx = f.body.vz = 0; },
  run(f, cmd, dt, world) {
    const { super: s, body: b } = f;
    s.time -= dt;
    if (!s.running) {
      b.vx = b.vz = 0;
      if (s.time > 0) return;
      Object.assign(s, { running: true, time: s.length / car.speed });
    }
    const last = s.step === car.lanes - 1;
    b.vx = Math.sin(f.yaw) * car.speed;
    b.vz = Math.cos(f.yaw) * car.speed;
    for (const t of world.targets) {
      if (t === f || s.hits.includes(t) || !t.canBeHit() || gapTo(t, b.x, b.y + 1, b.z) > car.wide) continue;
      const contact=mountedContact(world,f,t,b.x,b.y+1,b.z,car.wide);
      if(contact===null)continue;
      s.hits.push(t);
      impact(f, t, car, last, world, contact);
    }
    if (!b.wall.hit && s.time > 0) return;
    if (b.wall.hit) boom(world, f, b.x, b.y + 1, b.z, car.blast, car.wall, 'lastlap');
    b.vx = b.vz = 0;
    if (++s.step >= car.lanes) return endUltimate(f, world);
    mark(f);
  },
};

export const lastcount = {
  start(f) {
    Object.assign(f.super, { time: bot.wait, step: 0, stuck: 0, target: null, answer: null });
  },
  wind: holdRobot,
  run(f, cmd, dt, world) {
    hold(f, dt);
    const s = f.super;
    s.time -= dt;
    if (!s.stuck && s.answer) {
      Object.assign(s, { target: s.answer, stuck: 2, time: bot.answer });
    }
    if (s.stuck) {
      const gap = faceTarget(f, s.target, 24, dt);
      const pace = Math.min(bot.step, Math.max(0, gap - bot.apart) / dt);
      f.body.vx = Math.sin(f.yaw) * pace;
      f.body.vz = Math.cos(f.yaw) * pace;
      if (s.stuck === 2 && s.time <= bot.answer * 0.45) {
        s.stuck = 1;
        const t = s.target;
        const contact=mountedContact(world,f,t,f.body.x,f.body.y+2,f.body.z,bot.reach);
        if (contact!==null && t.canBeHit() && gapTo(t, f.body.x, f.body.y + 2, f.body.z) <= bot.reach) {
          impact(f, t, bot, s.step + 1 === bot.rounds, world, contact);
          boom(world, f, t.body.x, t.body.y + 1, t.body.z, bot.blast, bot.wall, 'lastcount');
        }
      }
    }
    if (s.time > 0) return;
    if (++s.step >= bot.rounds) return endUltimate(f, world);
    Object.assign(s, { time: bot.wait, stuck: 0, answer: null });
  },
};

function holdRobot(f, dt) { hold(f, dt); }
