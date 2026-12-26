// The five stick choices share the same wind-up, interruption and recovery rules as the original six stunt cars.
import { TOUR_MOVES } from '../config/tour-moves.js';
import { TOUR } from '../config/tour.js';
import { spendTurbo } from '../core/turbo.js';
import { clear, drive, mark, point } from '../signature/drive.js';
import { brake, blow, rattle, strikeRound } from './common.js';
import { ice, pay, echo } from './tour-resources.js';

function fire(f, spec, world, d, side = 0, size = 1.4) {
  const p = point(f, d, side);
  if (clear(f, world, p) < 0.999) return true;
  if (world.tick % 3 === 0) mark(f, world, p, size);
  return strikeRound(f, { ...blow(spec), shot: true, heavy: false }, ...p, size, world) > 0;
}

function payload(f, spec, world) {
  const { id } = f.def;
  if (id === 'frostbite' || id === 'backdraft') {
    ice(f, world, 3, id === 'frostbite' ? 6 : 4);
    f.tactic.met = true;
  } else if (id === 'earthmover') {
    const item = world.props.items.find((i) => ['lying', 'loose'].includes(i.state) && i.spec.size < 3
      && Math.hypot(i.x - f.body.x, i.z - f.body.z, i.y - f.body.y) < 6 && clear(f, world, [i.x, i.y + 1, i.z]) === 1);
    if (item) {
      world.props.send(item, 'thrown', Math.sin(f.yaw) * 24, 5, Math.cos(f.yaw) * 24, f);
      f.tactic.met = true;
    }
  } else if (['undertow', 'railreaper', 'skyhook'].includes(id)) {
    const rear = id === 'railreaper';
    const p = point(f, rear ? -3 : 2);
    if (clear(f, world, p) === 1) {
      strikeRound(f, blow(spec), ...p, spec.reach - 1, world);
      mark(f, world, p, spec.reach);
    }
  }
}

const action = {
  go(f, spec, world) {
    const { way } = spec;
    const { id } = f.def;
    const s = f.tactic;
    const pressure = { neutral: 5, air: 20, side: 15, back: 20 }[way] ?? 0;
    s.dry = !pay(f, way === 'back' || way === 'side', pressure);
    if (s.dry) return;
    if (way === 'back') payload(f, spec, world);
    if (way === 'air') {
      const b = f.body;
      if (b.vy > 17 || f.tour.vault || !spendTurbo(f, TOUR[id].vault)) return;
      f.tour.vault = true;
      b.vy = id === 'skyhook' ? 19 : 14;
      b.grounded = false;
      if (id === 'lowblow') drive(f, 10, s.way * 15);
      s.met = true;
      mark(f, world, point(f, 0), 2);
    }
    if (way === 'ahead') {
      if (!spendTurbo(f, 10)) s.dry = true;
      if (id === 'graveworm' || id === 'earthmover') rattle(world, f.body.x, f.body.z, 5);
    }
    if (id === 'prismwrit' && way === 'side') echo(f, world);
  },
  run(f, spec, dt, world, cmd) {
    const s = f.tactic;
    if (s.dry) return true;
    const { id } = f.def;
    const u = 1 - s.time / spec.time;
    const { way } = spec;
    if (way === 'neutral') {
      brake(f, 0.98);
      return fire(f, spec, world, 1 + u * spec.reach, (u - 0.5) * 0.55, id === 'undertow' ? 2.3 : 1.25);
    }
    if (way === 'back') {
      if (id === 'earthmover' && !s.met) {
        drive(f, 10);
        strikeRound(f, blow(spec), ...point(f, 2.4), 2.1, world);
      } else if (spec.reach > 10) {
        return fire(f, spec, world, 1.8 + u * spec.reach, id === 'lowblow' ? Math.sin(u * 6.28) : 0);
      }
    }
    if (way === 'ahead') {
      f.yaw -= cmd.moveX * dt * (id === 'railreaper' ? 1.4 : 0.62);
      drive(f, Math.max(28, f.def.topSpeed * 0.88), id === 'prismwrit' ? u * 11 : 0);
      const p = point(f, 2.3);
      if (clear(f, world, p) < 1) return true;
      strikeRound(f, blow(spec), ...p, id === 'frostbite' ? 3 : 2.25, world);
      if (world.tick % 5 === 0) mark(f, world, p, 1.6);
    }
    if (way === 'side') {
      const worm = id === 'graveworm';
      f.yaw += s.way * dt * (worm ? 0.5 : id === 'skyhook' ? 6 : 3.1);
      drive(f, worm ? 32 : 6, worm ? 0 : s.way * 13);
      const p = point(f, 0, s.way * 2.4);
      if (spec.damage && clear(f, world, p) === 1) strikeRound(f, blow(spec), ...p, 2.45, world);
      if (world.tick % 4 === 0) mark(f, world, p, 2);
      if (worm) s.met = true;
    }
  },
};

export const TOUR_TACTICS = Object.fromEntries(Object.values(TOUR_MOVES)
  .flatMap((set) => Object.values(set).map(({ id }) => [id, action])));
