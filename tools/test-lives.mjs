// Lives, coming back after a wreck, and armor that grows back. Run: node tools/test-lives.mjs
import { BOUT } from '../src/config/bout.js';
import { MEND } from '../src/config/mend.js';
import { BOT, CAR, shapeBody } from '../src/core/fighter.js';
import { createCommand } from '../src/core/input/actions.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { createReport } from './harness.mjs';

const { check, finish } = createReport('lives');

function start(seed = 3) {
  const world = createWorld(seed);
  addFighter(world, 'hellblock');
  startBout(world, cityPlan(), rivalsOf('hellblock'), 1);
  const still = world.fighters.map(() => createCommand());
  const step = (seconds) => { for (let i = 0; i < seconds * 60; i++) stepWorld(world, still); };
  step(BOUT.countdown + 0.1);
  return { world, step };
}

{
  const { world, step } = start();
  const [f, by] = world.fighters;
  const back = [];
  world.events.on('back', (who) => back.push({ who, at: world.time, y: who.body.y }));
  Object.assign(f, { rage: 40, kills: 2 });
  const { body } = f;
  const down = world.time;
  f.wreck(by);
  check('a wreck costs one life and counts for whoever did it', !f.alive && f.lives === BOUT.lives - 1
    && by.kills === 1);
  check('and nobody is out yet', world.bout.left === 6 && world.bout.order.length === 0);
  step(BOUT.back + 0.2);
  check('they come back after a few seconds', back.length === 1 && Math.abs(back[0].at - down - BOUT.back) < 0.1);
  check('from above, whole, with what they had earned', back[0]?.y > 20 && f.armor === f.def.armor && f.rage === 40
    && f.kills === 2 && f.body === body);
  const near = Math.min(...world.fighters.slice(1).map((t) => Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z)));
  check('away from everybody else', near > 40, `${near.toFixed(0)} m`);
  step(1.4);
  check('and land on the street', f.alive && f.body.grounded && f.body.y > -1 && f.body.y < 1.2, f.body.y.toFixed(2));
  check('safe for a moment', world.time < f.hurt.safe && f.guard({ from: by, vx: 0, vy: 0, vz: 1 }) === 'missed');
}
{
  const { world, step } = start(4);
  let outs = 0;
  world.events.on('out', () => { outs += 1; });
  const [winner, ...rest] = world.fighters;
  for (const f of rest) {
    f.lives = 1;
    f.wreck(winner);
    step(0.1);
  }
  check('the last one with lives left wins', world.bout.winner === winner && outs === 5 && winner.kills === 5);
  step(BOUT.back + 1);
  check('nobody comes back without one', rest.every((f) => !f.alive));
}
{
  const { world, step } = start(5);
  const [winner, last, ...rest] = world.fighters;
  for (const f of rest) f.lives = 1;
  for (const f of rest) f.wreck(winner);
  last.lives = 1;
  winner.wreck(last); // waiting for the next life when the match is decided
  step(0.1);
  last.wreck(winner);
  step(1);
  check('a winner who was waiting is there for the ending', world.bout.winner === winner && winner.alive);
}
{
  // From every seed there is somewhere to come back to, and it is never on a block that is going under.
  let bad = 0;
  for (let seed = 10; seed < 22; seed++) {
    const { world, step } = start(seed);
    world.sinking.skip(100000);
    step(12);
    for (const f of world.fighters) if (f.alive) f.wreck();
    step(BOUT.back + 1.6);
    const { sinking } = world;
    for (const f of world.fighters) {
      if (f.lives > 0 && (!f.alive || !sinking.isSafe(f.body.x, f.body.z))) bad += 1;
    }
  }
  check('with one block left, that is where they come back', bad === 0, `${bad}`);
}
for (const [form, rate] of [[CAR, MEND.car], [BOT, MEND.robot]]) {
  const { world, step } = start(6);
  const [f, by] = world.fighters;
  for (const p of world.crowd.people) p.dare = Infinity; // nobody in the street joins in
  f.form = form;
  f.flip.p = form === BOT ? 1 : 0;
  shapeBody(f);
  f.suffer(200, by);
  step(MEND.after - 0.3);
  const waited = f.armor;
  step(0.3 + 5);
  const got = f.armor - waited;
  check(`armor grows back as a ${form}, after a wait`, Math.abs(waited - (f.def.armor - 200)) < 0.1
    && Math.abs(got - rate * 5) < 1, `${got.toFixed(1)} in 5 s`);
  f.suffer(10, by);
  const hurt = f.armor;
  step(2);
  check('  and being hurt stops it', f.armor === hurt && !f.mending);
}
finish();
