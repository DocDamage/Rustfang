// Counts flips, rolls, spins, loops and air time, and pays out on landing.
import { STUNT } from '../config/arena.js';
import { TURBO } from '../config/turbo.js';

const FULL = Math.PI * 2;
const NAMES = ['', 'DOUBLE ', 'TRIPLE ', 'QUADRUPLE '];

export const createStunt = () => ({ air: 0, flip: 0, roll: 0, spin: 0, looped: false, over: false });

function clear(s) {
  s.air = 0;
  s.flip = 0;
  s.roll = 0;
  s.spin = 0;
}

function pay(f, name, score, world) {
  f.turbo.value = Math.min(TURBO.max, f.turbo.value + Math.min(STUNT.turbo, score / 40));
  world.events.emit('stunt', { by: f, name, score: Math.round(score / 10) * 10 });
}

const many = (turns, name) => (turns > 0 ? `${NAMES[turns - 1] ?? `${turns}X `}${name}` : '');

/** Whole turns, forgiving the last few degrees that the landing help takes care of. */
const whole = (angle) => Math.floor((Math.abs(angle) + 0.7) / FULL);

function land(f, world) {
  const s = f.stunt;
  const flips = whole(s.flip);
  const rolls = whole(s.roll);
  const halves = Math.floor((Math.abs(s.spin) + 0.5) / Math.PI);
  const spins = halves >= 2 ? `${halves * 180} SPIN` : '';
  const parts = [many(flips, s.flip > 0 ? 'FRONT FLIP' : 'BACKFLIP'), many(rolls, 'BARREL ROLL'),
  spins].filter(Boolean);
  const turns = flips + rolls + (spins ? halves * 0.4 : 0);
  const air = s.air >= STUNT.bigAir;
  if (turns > 0 || air) {
    const name = parts.length ? parts.join(' + ') : s.air > STUNT.bigAir * 1.8 ? 'MASSIVE AIR' : 'BIG AIR';
    pay(f, name, (s.air * STUNT.perSecond + turns * STUNT.perTurn) * (1 + 0.5 * Math.max(0, parts.length - 1)), world);
  }
  clear(s);
}

/** Loops and tunnel ceilings pay as they happen. */
function watchRide(f, world) {
  const { ride } = f.body;
  const s = f.stunt;
  if (!ride.on) {
    s.looped = false;
    s.over = false;
    return;
  }
  if (ride.curve.kind === 'loop') {
    if (!s.looped && ride.turn > 5.2) {
      s.looped = true;
      pay(f, 'LOOP THE LOOP', STUNT.loop, world);
    }
  } else if (ride.ny < -0.85) {
    s.over = true;
  } else if (s.over && ride.ny > 0) {
    s.over = false;
    pay(f, 'OVER THE TOP', STUNT.upsideDown, world);
  }
}

export function tickStunt(f, dt, world) {
  const s = f.stunt;
  watchRide(f, world);
  if (f.climb.active || f.swing.kind || f.gear.on) {
    clear(s);
    return;
  }
  if (f.body.grounded) {
    if (s.air > 0) land(f, world);
    return;
  }
  s.air += dt;
  s.flip += f.car.spinX * dt;
  s.roll += f.car.spinZ * dt;
  s.spin += f.car.spinY * dt;
}
