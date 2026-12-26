import { TOUR_PARTS } from '../config/signature/tour.js';
import { both, point, mark, drive, clear } from './drive.js';
import { strikeAround, brake } from './common.js';
import { credit, echo, pay } from '../car-moves/tour-resources.js';

const moved = ['step', 'feint', 'hop', 'shift'];
const guards = ['brace', 'counter', 'cool', 'deflect', 'turn', 'plant'];
const near = (f, p) => Math.hypot(p[0] - f.body.x, p[1] - f.body.y, p[2] - f.body.z) < 7;

function clearPath(f, world, job) {
  for (const t of world.fighters) {
    if (t.tour.patch && near(f, t.tour.patch.p)) t.tour.patch = null;
  }
  const item = world.props.items.find((i) => i.spec.size <= 2 && ['lying', 'loose'].includes(i.state)
    && near(f, [i.x, i.y, i.z]));
  if (!item) return;
  const p = point(f, 3.5);
  if (job === 'stack' && clear(f, world, p) === 1) {
    world.props.send(item, 'loose', (p[0] - item.x) * 2, 4, (p[2] - item.z) * 2);
  } else world.props.send(item, 'loose', Math.cos(f.yaw) * 18, 6, -Math.sin(f.yaw) * 18);
}

const use = {
  met(f, hit, { job }, world) {
    if (f.sign.phase !== 'go' || !guards.includes(job) || f.sign.caught || hit.pierce) return '';
    if (hit.vx * Math.sin(f.yaw) + hit.vz * Math.cos(f.yaw) > 0 || (job === 'deflect' && !hit.shot)) return '';
    f.sign.caught = f.sign.met = true;
    if (job === 'counter' && hit.from?.def) {
      credit(world, f);
      f.sign.answer = true;
    }
    return 'blocked';
  },
  go(f, spec, world) {
    const { job } = spec;
    const s = f.sign;
    s.caught = s.answer = false;
    s.dry = !pay(f, ['debt', 'turn', 'shift', 'echo'].includes(job), job === 'vent' ? 20 : 10);
    if (s.dry) return;
    if (['echo', 'shift'].includes(job)) echo(f, world);
    if (job === 'plant') f.tour.anchor = world.time + 1.5;
    if (job === 'cool') {
      for (const fire of world.fires) if (near(f, [fire.x, fire.y, fire.z])) fire.life = 0;
    }
    if (['stack', 'shove', 'clear'].includes(job)) clearPath(f, world, job);
    if (job === 'scan' || job === 'hop') {
      const p = point(f, 6);
      if (clear(f, world, p) === 1) {
        mark(f, world, p, 2, 'warning');
        f.body.grounded = false;
        f.body.vy = 11;
        drive(f, spec.pace);
      }
    }
    if (['reach', 'echo', 'debt', 'cross', 'shove', 'vent'].includes(job)) {
      for (let i = 1; i <= spec.range; i += 2) {
        const p = point(f, i);
        if (clear(f, world, p) < 1) break;
        mark(f, world, p, 2);
        strikeAround(f, spec, p, job === 'reach' ? 1.5 : 3, world, spec.name);
      }
    } else s.met = !guards.includes(job);
  },
  run(f, spec, dt, world) {
    if (f.sign.dry) return true;
    if (f.sign.answer) {
      strikeAround(f, spec, point(f, 2), 3, world, spec.name);
      return true;
    }
    const sign = f.sign.way || 1;
    if (spec.job === 'turn') f.yaw += sign * dt * 6;
    if (moved.includes(spec.job)) drive(f, 4, spec.pace * sign);
    else if (f.body.grounded) brake(f, spec.job === 'plant' ? 0.15 : 0.86);
  },
};

export const TOUR_ACTS = Object.fromEntries(Object.values(TOUR_PARTS)
  .flatMap((kit) => Object.values(kit).map(({ id }) => [id, both(use)])));
