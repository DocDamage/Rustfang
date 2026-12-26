// The first ticket buys a two-minute lesson. Each set has a fresh mark and a generous time limit.
import { DUMMY } from '../config/dummies.js';
import { slowTo } from '../core/slow.js';
import { BOT, CAR, shapeBody } from '../core/fighter.js';
import { bookOf } from '../combat/combo-book.js';
import { combosOf } from './move-data.js';
import { describe } from './button-icon.js';
import { fill, make, textSetter } from './dom.js';

export const LESSONS = [
  ['Take the wheel', 'throttle', 'Drive straight down the avenue.', 15],
  ['Flip', 'transform', 'Turn into a robot.', 12],
  ['Scale the wall', 'move', 'Run forward into the wall. Keep climbing.', 20],
  ['Leap', 'jump', 'Hold, then release to leap away.', 15],
  ['Break through', 'heavy', 'Charge a punch. Send the dummy through the shop.', 25],
  ['Give chase', 'dash', 'Dash as soon as the dummy flies.', 12],
  ['Bring it down', 'heavy', 'Hit the weakened tower. Back out as it falls!', 21],
];

export function createTraining(match, input, act) {
  const { world, player: f } = match;
  const label = make('b');
  const line = make('span');
  const skip = make('button', '', 'Skip');
  const root = fill(make('aside', 'lesson'), label, line, skip);
  const setLabel = textSetter(label);
  const setLine = textSetter(line);
  let stage = -1;
  let elapsed = 0;
  let left = 0;
  let done = 0;
  let trials = [];
  let record;
  let trial = 0;
  let cleared = 0;
  let tower;
  const action = (id) => describe(input, stage <= 1 && stage >= 0 ? 'car' : BOT, id).text;
  const complete = (i, wait = 1) => {
    if (i === stage && !done) done = wait;
  };

  function robot(x, z, yaw) {
    f.halt();
    f.attack.target = null;
    f.chase.target = null;
    f.chase.victim = null;
    f.form = BOT;
    f.flip.p = 1;
    shapeBody(f);
    match.toSpot({ x, z, yaw });
  }

  function spot() {
    const d = world.dummies[0];
    robot(-60, -110, -Math.PI / 2);
    Object.assign(d.home, { x: -63, z: -110, y: 0.15, yaw: Math.PI / 2 });
    Object.assign(d.body, { x: -63, z: -110, y: 0.15, vx: 0, vy: 0, vz: 0 });
    Object.assign(d, { armor: DUMMY.armor, state: 'stand', time: 0, stop: 0, yaw: Math.PI / 2 });
  }

  function enter(n) {
    done = elapsed = 0;
    stage = n;
    if (n >= LESSONS.length) return act.home();
    left = LESSONS[n][3];
    act.speak(LESSONS[n][2]);
    if (n === 2) robot(-46, -123, Math.PI / 2);
    if (n === 3 && !f.climb.active) robot(-38, -123, Math.PI / 2);
    if (n === 4) spot();
    if (n === 5) {
      if (!f.chase.victim || f.chase.victim.state !== 'air') {
        spot();
        launch(world.dummies[0]);
      }
      slowTo(world, 0.26, 1.7);
    }
    if (n === 6) {
      tower = world.ruin.towers.find((t) => t.middle.x === -23 && t.middle.z === -123);
      robot(tower.box.x0 - 2.5, tower.middle.z, Math.PI / 2);
      tower.strength = 1;
    }
  }

  function launch(d) {
    d.takeHit({ from: f, damage: 1, vx: -41, vy: 10, vz: 0, heavy: true, stop: 0, time: world.time });
    Object.assign(f.chase, { victim: d, at: world.time });
  }

  world.events.on('jump', (who) => { if (who === f) complete(3); });
  world.events.on('chase', ({ by }) => { if (by === f) complete(5); });
  world.events.on('towerFell', (t) => { if (t === tower) complete(6, 2); });
  world.events.on('hit', ({ attacker, target, heavy }) => {
    if (attacker !== f || !target.isDummy || world.bout) return;
    if (stage === 4 && heavy && !done) {
      launch(target);
      slowTo(world, 0.26, 1.8);
      complete(4, 0.12);
    } else if (stage < 0 && trials[trial]?.name === f.combo.name && record && !cleared) {
      if (!record.trials.includes(f.combo.name)) {
        record.trials.push(f.combo.name);
        act.profile.keep();
      }
      cleared = 1.4;
    }
  });
  const next = (dir) => {
    if (trials.length) trial = (trial + dir + trials.length) % trials.length;
    cleared = 0;
  };
  skip.onclick = () => stage >= 0 ? act.home() : next(1);
  return {
    root,
    get active() { return stage >= 0; },
    stop() {
      stage = -1;
      root.hidden = true;
      tower = null;
      trials = [];
    },
    start(intro) {
      if (intro) {
        f.halt();
        f.form = CAR;
        f.flip.p = 0;
        shapeBody(f);
        match.reset();
        skip.textContent = 'Skip';
        enter(0);
      } else {
        trials = combosOf(f.def.id, bookOf(f));
        record = act.profile.records[f.def.id];
        trial = Math.max(0, trials.findIndex((t) => !record.trials.includes(t.name)));
        cleared = 0;
        skip.textContent = 'Next';
      }
    },
    update(dt) {
      root.hidden = stage < 0 && !trials.length;
      if (root.hidden) return;
      if (stage < 0) {
        if (act.profile.records[f.def.id] !== record) {
          trials = combosOf(f.def.id, bookOf(f));
          record = act.profile.records[f.def.id];
          trial = cleared = 0;
        }
        if (cleared && (cleared = Math.max(0, cleared - dt)) === 0) next(1);
        if (input.keys.fresh.has('KeyN') || input.hornTapped) next(1);
        const t = trials[trial];
        const status = cleared ? 'LANDED!' : record.trials.includes(t.name) ? 'DONE' : 'TRIAL ' + (trial + 1);
        setLabel(status + '  /  ' + t.name);
        const car = ['CAR JUMP', 'RAM', 'DRIFT', 'carMove'].includes(t.steps[0]);
        const flip = car !== (f.form === CAR) ? action('transform') + ' to flip   /   ' : '';
        const steps = t.steps.map((s) => s === s.toUpperCase() ? s : action(s)).join(' + ');
        setLine(flip + steps + (input.device === 'pad' ? '   •   ' + action('horn') : '   •   N next'));
        return;
      }
      elapsed += dt;
      left -= dt;
      if (stage === 0 && Math.abs(f.body.z - world.place.spawn.z) > 9) complete(0);
      if (stage === 1 && f.form === BOT) complete(1);
      if (stage === 2 && f.climb.active && f.body.y > 2) complete(2, 0.25);
      if (stage === 4 && !done && elapsed > 5) {
        spot();
        elapsed = 0;
      }
      if (stage === 5 && !done && elapsed > 2.6) {
        spot();
        launch(world.dummies[0]);
        slowTo(world, 0.26, 1.7);
        elapsed = 0;
      }
      const [name, id, note] = LESSONS[stage];
      setLabel((stage + 1) + ' / 7   ' + name + '   •   ' + Math.ceil(left) + 's');
      const falling = stage === 6 && tower.phase !== 'stand';
      setLine(done ? 'Nailed it!' : falling ? 'Clear the street!' : action(id) + '   /   ' + note);
      if (left <= 0 || done && (done -= dt) <= 0) enter(stage + 1);
    },
  };
}
