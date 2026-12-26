import { GRAND_PRIX, venue } from '../src/arena/venues.js';
import { breakNode } from '../src/arena/venues/structures.js';
import { groundAt } from '../src/physics/queries.js';
import { createRun, createReport } from './harness.mjs';

const { check, finish } = createReport('grand prix');
const race = () => venue(GRAND_PRIX, 'Time trial');
const plan = race();
const height = (x, z) => groundAt(plan.colliders, x, z, 100, 0, 1.5, {}).y;
check('practice points down the main straight', height(plan.spawn.x, plan.spawn.z) === 0
  && plan.spawn.x < -75 && plan.spawn.z === 200 && Math.sin(plan.spawn.yaw) > 0.99);
check('grid is on dirt', plan.starts.every(([x, z]) => height(x, z) < 0.1));
check('continuous oval', plan.show.course.every((p, i, all) => {
  const q = all[(i + 1) % all.length];
  return Math.hypot(p.x - q.x, p.z - q.z) < 15;
}));
const kinds = new Set(plan.parts.map((p) => p.piece.k));
for (const k of ['loop', 'quarter', 'tunnel', 'kicker', 'bank', 'strip', 'halfpipe', 'hill', 'hoop', 'pad']) {
  check(k + ' on course', kinds.has(k));
}
function loop(speed, throttle) {
  const run = createRun({ place: race(), x: -35, z: throttle ? -91 : -58, yaw: 0 });
  run.f.body.vz = speed;
  run.pedals(throttle, 0).wait(3.8);
  return run.seen.some((e) => e.name === 'stunt' && e.data.name === 'LOOP THE LOOP');
}
check('boost lane feeds loop', loop(35, 1));
check('slow entry fails safely', !loop(15, 0));
const run = createRun({ place: plan, x: -35, z: -91, yaw: 0 });
run.pedals(1, 0).wait(1.45);
const node = plan.show.nodes.find((n) => n.role === 'loop');
breakNode(run.world, node, run.f);
run.wait(2);
check('loop rider escapes', !plan.colliders.curves.includes(node.part.curves[0]) && Number.isFinite(run.f.body.y)
  && !node.shapes.some((s) => plan.colliders.list.includes(s)));
const lap = createRun({ place: race() });
lap.wait(0.1);
const r = lap.world.show.scores.get(lap.f);
lap.world.events.emit('crash', lap.f);
lap.world.events.emit('stunt', { by: lap.f, score: 200, name: 'failed' });
check('a crash spoils the chain', !r.points && !r.streak);
lap.wait(0.2);
Object.assign(lap.f.car, { drifting: true });
r.drift = 1.5;
lap.wait(0.1);
const once = r.points;
lap.wait(1);
check('drift scores once when straightened', once > 0 && r.points === once, once);
finish();
