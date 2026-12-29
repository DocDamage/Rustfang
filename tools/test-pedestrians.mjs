// Files, jobs, travel and fight routines for the full city roster.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { BRAWL } from '../src/config/brawl.js';
import { CROWD } from '../src/config/crowd.js';
import { FOLK, ROLES, TRADES, firstOf, roleOf } from '../src/config/folk.js';
import { ACTS, MUSICIANS } from '../src/config/musicians.js';
import { cityPlan } from '../src/core/places.js';
import { placeFighter } from '../src/core/sim.js';
import { crowdOf } from '../src/crowd/crowd.js';
import { actDown, actFlail, actWalk, actWork } from '../src/render/crowd/acting.js';
import { SIGNATURES, actBout, movesOf, plotOf } from '../src/render/crowd/fights/bout.js';
import { actFight, playMove } from '../src/render/crowd/fights/index.js';
import { BASIC, FANCY } from '../src/render/crowd/fights/shared.js';
import { createPose } from '../src/render/crowd/pose.js';
import { HELD, POLES } from '../src/render/crowd/prop-models.js';
import { GEAR_1 } from '../src/render/crowd/prop-models-acts-1.js';
import { GEAR_2 } from '../src/render/crowd/prop-models-acts-2.js';
import { DAYS } from '../src/render/crowd/prop-models-days.js';
import { DUTY, HOME } from '../src/render/crowd/prop-models-duty.js';
import { LARGE } from '../src/render/crowd/prop-models-large.js';
import { NIGHT } from '../src/render/crowd/prop-models-night.js';
import { createReport, createRun } from './harness.mjs';

const { check, finish } = createReport('pedestrians');
const PROPS = { ...HELD, ...POLES, ...LARGE, ...NIGHT, ...DAYS, ...DUTY, ...HOME, ...GEAR_1, ...GEAR_2 };
const folder = new URL('../assets/pedestrians/', import.meta.url);
const pose = createPose();

/** What is wrong with the pose as it stands, or nothing. */
function faults() {
  const wrong = [];
  for (const [key, value] of Object.entries(pose)) {
    if (typeof value === 'number' && !Number.isFinite(value)) wrong.push(key);
  }
  for (const { x, y, z } of [...pose.hands, ...pose.feet]) if (!Number.isFinite(x + y + z)) wrong.push('limb');
  for (const { name, x, y, z, rx, ry, rz, size } of pose.tools.slice(0, pose.count)) {
    if (!PROPS[name]) wrong.push(`no ${name}`);
    if (!Number.isFinite(x + y + z + rx + ry + rz + size)) wrong.push(name);
    if (Math.hypot(x, y, z) > 4) wrong.push(`${name} out of reach`);
  }
  return wrong;
}

{
  const files = readdirSync(folder).filter((file) => file.endsWith('.rfp'));
  const sheets = readdirSync(new URL('../docs/images/pedestrians/turnarounds/', import.meta.url))
    .filter(n => /^RF.*\.png$/i.test(n)).map(n => n.slice(0, 6).toLowerCase());
  check('every sheet and musician is in the roster with a model', FOLK.length === sheets.length + MUSICIANS.length
    && new Set(FOLK).size === FOLK.length && sheets.every(name => FOLK.includes(name))
    && MUSICIANS.every(({ id }) => FOLK.includes(id)) && FOLK.every((name) => files.includes(`${name}.rfp`)),
    `${files.length}`);
  const bad = FOLK.filter((name) => {
    const data = readFileSync(new URL(`${name}.rfp`, folder));
    const size = data.readUInt32LE(4);
    const info = JSON.parse(data.toString('utf8', 8, 8 + size));
    const packed = data.readUInt32LE(8 + size);
    const points = gunzipSync(data.subarray(12 + size, 12 + size + packed));
    const paint = data.subarray(12 + size + packed);
    return data.toString('latin1', 0, 4) !== 'RFP1' || points.length !== info.points * 16
      || info.joints.flat().length !== 33 || paint.toString('latin1', 8, 12) !== 'WEBP';
  });
  check('every one of them can be read', bad.length === 0, bad.slice(0, 5).join(' '));
}

{
  const wrong = new Set();
  const works = new Set();
  ROLES.forEach(({ name }, role) => {
    const who = firstOf(role);
    const seen = [];
    for (let t = 0; t < 24; t += 0.17) {
      actWork(pose, who, t);
      for (const fault of faults()) wrong.add(`${name} at work: ${fault}`);
      seen.push(JSON.stringify([pose.hands, pose.feet, pose.armL, pose.armR, pose.drop,
        pose.nod, pose.look, pose.tools.slice(0,
        pose.count)]));
      actWalk(pose, who, t * 6, 1.4, t + 300);
      for (const fault of faults()) wrong.add(`${name} walking: ${fault}`);
      actWalk(pose, who, t * 14, 5.6, t, true);
      for (const fault of faults()) wrong.add(`${name} running: ${fault}`);
    }
    if (new Set(seen).size < 20) wrong.add(`${name} stands still at work`);
    works.add(seen.join());
  });
  check('all 380 roles and every musician work, walk and run', TRADES === 380 && wrong.size === 0,
    [...wrong].slice(0, 6).join(', '));
  check('no two of them work alike', works.size === ROLES.length, `${works.size}`);
  actFlail(pose, 3.3);
  check('people in the air drop what they had', pose.count === 0 && faults().length === 0);
  actDown(pose);
  check('and so do people on the ground', pose.count === 0 && faults().length === 0);
}

{
  check('everybody has basic moves and better ones', BASIC.length >= 8 && FANCY.length >= 8,
    `${BASIC.length} and ${FANCY.length}`);
  const lacking = ROLES.filter(({ name }) => SIGNATURES[name]?.length !== 3).map(({ name }) => name);
  check('every trade has a three-move routine', lacking.length === 0, lacking.join(', '));
  const all = [...BASIC, ...FANCY, ...new Set(ROLES.flatMap(({ name }) => SIGNATURES[name] ?? []))];
  check('and no two moves share a name', new Set(all.map(({ name }) => name)).size === all.length);
  const wrong = new Set();
  ROLES.forEach(({ name }, role) => {
    for (const move of movesOf(firstOf(role))) {
      for (let u = 0; u <= 1; u += 0.04) {
        for (const other of [false, true]) {
          playMove(pose, firstOf(role), move.name, u, other);
          for (const fault of faults()) wrong.add(`${name}, ${move.name}: ${fault}`);
        }
      }
    }
  });
  check('all of them can be played, on either end', wrong.size === 0, [...wrong].slice(0, 6).join(', '));
}

{
  const own = new Set();
  let late = 0;
  let astray = 0;
  let leap = 0;
  for (let seed = 0; seed < FOLK.length; seed++) {
    const [one, other] = [seed, (seed * 13 + 5) % FOLK.length];
    const plot = plotOf(one, other, seed * 991);
    const { at, move } = plot.at(-1);
    if (at + move.time > BRAWL.time - 1.5) late += 1;
    for (const beat of plot) {
      const list = beat.move && SIGNATURES[roleOf(beat.turn ? other : one).name];
      if (list?.includes(beat.move)) own.add(beat.move.name);
    }
    for (const mine of [0, 1]) {
      let was = null;
      for (let t = 0; t < BRAWL.time; t += 1 / 60) {
        actBout(pose, plot, mine, t, t);
        if (was) leap = Math.max(leap, Math.hypot(pose.ahead - was.ahead, pose.aside - was.aside,
          pose.rise - was.rise));
        was = { ahead: pose.ahead, aside: pose.aside, rise: pose.rise };
      }
      if (Math.hypot(pose.ahead, pose.aside) > 0.05 || Math.abs(Math.sin(pose.turn / 2)) > 0.05) astray += 1;
    }
  }
  check('fights are over in time', late === 0, `${late}`);
  check('and leave both of them where they stood', astray === 0, `${astray}`);
  check('nobody jumps from one place to another', leap < 0.35, `${leap.toFixed(2)} m in a frame`);
  check('the moves of a trade get used', own.size > 425,
    `${own.size} of ${new Set(Object.values(SIGNATURES).flat()).size}`);
}

{
  const cast = crowdOf(7);
  check('nobody is in town twice', new Set(cast).size === cast.length && cast.length === CROWD.count + CROWD.spare);
  check('and no two are out in the same role', new Set(cast.map((who) => roleOf(who).name)).size === cast.length);
  const inTown = (seed) => ACTS.filter(({ members }) => members.every(({ id }) => (
    crowdOf(seed).slice(0, CROWD.count).some((who) => FOLK[who] === id))));
  check('two acts are out, with everybody in them', [7, 8, 9].every((seed) => inTown(seed).length === 2));
  check('another day brings other people', crowdOf(8).some((who) => !cast.includes(who)));
  const met = new Set(Array.from({ length: 90 }, (_, day) => crowdOf(day).slice(0, CROWD.count)).flat());
  check('and in time all of them', met.size === FOLK.length, `${met.size} in 90 days`);
}

{
  const run = createRun({ place: cityPlan(), id: 'hellblock', seed: 7, x: -140, z: -140, yaw: 0 });
  const { world } = run;
  world.dummies.length = 0;
  world.targets.length = 0;
  placeFighter(world, world.fighters[0], -140, 0, -140, 0);
  const worked = new Set();
  let bouts = 0;
  let apart = 0;
  for (let i = 0; i < 90; i++) {
    run.wait(1);
    const { people } = world.crowd;
    for (const p of people) {
      if (p.work) worked.add(roleOf(p.who).name);
      if (!p.foe || p.squared < 0) continue;
      bouts += 1;
      if (Math.abs(Math.hypot(p.x - p.foe.x, p.z - p.foe.z) - BRAWL.gap) > 0.2) apart += 1;
      actFight(pose, p, world.time);
      if (faults().length) apart += 1;
    }
  }
  check('they get down to work', worked.size > CROWD.count * 0.9, `${worked.size} roles in 90 seconds`);
  check('and now and then to blows', bouts > 0, `${bouts}`);
  check('at arm’s length', apart === 0, `${apart}`);
}

finish();
