import {volumeContact} from '../combat/armor-contact.js';
// A travelling collision pass and a timed kata. Each beat has a separate contact list.
// The shared ultimate rules own warning time, Rage payment and damage per target.
import { TOUR } from '../config/tour.js';
import { TOUR_SUPERS, TOUR_ULTS } from '../config/tour-moves.js';
import { gapTo, deliver } from '../combat/hits.js';
import { endUltimate, land } from '../ultimates/share.js';
import { drive, point, mark, clear } from '../signature/drive.js';
import { hold, nameIt } from './common.js';
import { echo, ice } from '../car-moves/tour-resources.js';

function start(f, world) {
  const s = f.super;
  const { id } = f.def;
  const spec = TOUR_SUPERS[s.on] ?? TOUR_ULTS[s.on];
  const ultimate = !!TOUR_ULTS[s.on];
  const car = f.form === 'car';
  const [, , speed, swings, curve] = TOUR[id].tempo;
  const beats = car ? id === 'lowblow' || (ultimate && ['prismwrit', 'iron-tithe'].includes(id)) ? 3 : 1
    : ultimate ? swings + 1 : swings;
  const period = car ? (ultimate ? 1.55 : 1.05) / beats
    : id === 'lowblow' ? 0.39 : id === 'railreaper' ? 0.33 : 0.26;
  const wind = ultimate ? 0 : id === 'prismwrit' || id === 'lowblow' ? 0.43 : 0.21;
  Object.assign(s, { time: -wind, step: -1, hits: [], target: null, ultimate, beats, period, curve, speed });
  if (id === 'prismwrit') echo(f, world);
  if (id === 'backdraft' && !ultimate) f.tour.pressure -= 25;
  if (id === 'railreaper' && !car && !ultimate) {
    f.evade.parryAt = world.time;
    f.evade.parryUntil = world.time + wind;
  }
  nameIt(f, spec.name);
  mark(f, world, point(f, car ? 8 : 3), car ? 3 : 5, 'warning');
}

function beat(f, world) {
  const s = f.super;
  const { id } = f.def;
  s.hits = [];
  if (id === 'prismwrit') echo(f, world);
  if (f.form === 'car') {
    if (['frostbite', 'backdraft'].includes(id)) ice(f, world, 4, 4);
    if (id === 'lowblow' && f.body.grounded) {
      f.body.vy = 6;
      f.body.grounded = false;
    }
    if (['graveworm', 'earthmover'].includes(id)) {
      world.props.shake((x, z) => Math.hypot(x - f.body.x, z - f.body.z) < 9, 2);
    }
  }
  world.events.emit('billStrike', { by: f });
}

function swing(f, world, p, radius) {
  const s = f.super;
  const final = s.step === s.beats - 1;
  const knock = final ? [s.ultimate ? 36 : 23, 11] : [2, 1];
  const [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || s.hits.includes(t) || gapTo(t, ...p) > radius) continue;
    const contact=volumeContact(world,t,...p,radius);
    if(contact===null)continue;
    if (clear(f, world, [t.body.x, t.body.y + 1, t.body.z]) < 0.98) continue;
    s.hits.push(t);
    f.tour.ramAfter = world.time + 1.9;
    t.rammedAt = world.time;
    if (s.ultimate) land(world, f, t, 1 / s.beats, knock, 0.055, x, z, contact);
    else deliver(world, f, t, { damage: TOUR_SUPERS[s.on].damage / s.beats, heavy: final, free: true,
      knock, stop: 0.05, kind: 'super' }, x, z, 1, contact);
    if (!s.on) return;
  }
}

function run(f, cmd, dt, world) {
  const s = f.super;
  const { id } = f.def;
  const car = f.form === 'car';
  s.time += dt;
  if (s.time < 0) return hold(f, dt);
  if (s.time >= s.beats * s.period) {
    if (car) {
      f.body.vx *= 0.25;
      f.body.vz *= 0.25;
    }
    f.tour.ramAfter = world.time + 0.45;
    if (s.ultimate) endUltimate(f, world);
    else {
      s.doneAt = world.time;
      s.on = '';
    }
    return;
  }
  const step = Math.floor(s.time / s.period);
  const u = s.time / s.period - step;
  if (step !== s.step) {
    s.step = step;
    beat(f, world);
  }
  if (car) {
    f.yaw += (s.curve * (step % 2 ? -1 : 1) - cmd.moveX * 0.62) * dt;
    drive(f, s.speed, id === 'lowblow' ? (step % 2 ? 8 : -8) : 0);

    if (s.ultimate && world.tick % 10 === 0 && ['frostbite', 'backdraft'].includes(id)) ice(f, world, -1, 4);
  } else {
    hold(f, dt);
    drive(f, id === 'railreaper' ? 9 : u < 0.44 ? 5 : 1);
    if (u < 0.35 || u > 0.75) return;
  }
  const mast = id === 'skyhook';
  const p = point(f, mast ? 5 : car ? 2.4 : 3, car ? 0 : (step % 2 ? -1 : 1) * (u - 0.55) * 6);
  const r = (mast ? 4 : car ? 3 : 3.5) + (s.ultimate ? 1.5 : 0);
  if (world.tick % 4 === 0) mark(f, world, p, r);
  swing(f, world, p, r);
}

export const TOUR_SUPER_MOVES = Object.fromEntries(Object.keys(TOUR_SUPERS).map((key) =>
  [key, { form: key.endsWith('_run') ? 'car' : 'robot', start, tick: (f, dt, w, cmd) => run(f, cmd, dt, w) }]));

export const TOUR_ULTIMATE_MOVES = Object.fromEntries(Object.keys(TOUR_ULTS).map((key) =>
  [key, { form: key.endsWith('_road') ? 'car' : 'robot', start, wind: (f, dt) => hold(f, dt), run }]));
