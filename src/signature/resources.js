// Drifts, stops and blocks are remembered even between forms. All of them end with this life.
import { flatSpeed } from '../core/fighter.js';
import { ACT, isHeld } from '../core/input/actions.js';

export function condition(f, id, now) {
  const s = f.sign;
  if (id === 'purge' && s.grime < 1) return 'Drive or take a hit';
  if (id === 'tanto' && s.drift < 0.45) return 'Hold a clean drift';
  if (id === 'gyro' && !s.gyro) return 'Brake to a stop';
  if (id === 'updraft' && s.lift < 0.28) return 'Land to refill lift';
  if (id === 'kiln' && s.heat < 1) return 'Block or fight up close';
  if (id === 'phase' && now - Math.max(f.marks.dash, f.car.driftAt) > 0.72) return 'Dash or drift first';
  return '';
}

export function gain(f, cmd, dt, world) {
  const s = f.sign;
  switch (f.def.id) {
    case 'guttermaw':
      s.grime = Math.min(1, s.grime + flatSpeed(f) * dt / 70);
      break;
    case 'skidrift':
      if (world.time - f.marks.crash < 0.2 || (!f.car.drifting && cmd.brake > 0.65 && !isHeld(cmd, ACT.signature))) {
        s.drift = 0;
      } else if (f.car.drifting && flatSpeed(f) > 6) s.drift = Math.min(1, s.drift + dt);
      break;
    case 'blacktop':
      if (world.time - f.marks.crash < 0.12) s.seenSpeed = 0;
      if (!s.on && cmd.brake && s.seenSpeed > 9 && flatSpeed(f) < 1.4) {
        s.gyro = true;
        s.seenSpeed = 0;
      }
      if (!cmd.brake) s.seenSpeed = flatSpeed(f);
      break;
    case 'skyreaver':
      if (f.body.grounded && !s.on) s.lift = Math.min(1.15, s.lift + dt * 0.46);
      break;
    case 'greasetrap':
      if (s.hot > world.time) {
        f.body.vx *= 0.87;
        f.body.vz *= 0.87;
      }
      break;
  }
}

export function watchCharge(world) {
  function warm(f) {
    if (f?.def?.id !== 'greasetrap' || world.time < f.sign.hot) return;
    const s = f.sign;
    s.heat += 1;
    if (s.heat > 5) {
      s.heat = 0;
      s.free = Math.max(s.free, world.time + 1.6);
      s.hot = world.time + 1.6;
    }
  }
  world.events.on('blocked', ({ by }) => warm(by));
  world.events.on('hit', ({ attacker, shot }) => { if (!shot) warm(attacker); });
  world.events.on('hurt', (f) => {
    if (f.def.id === 'guttermaw') f.sign.grime = 1;
  });
}
