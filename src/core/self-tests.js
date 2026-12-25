// Quick rule checks on private copies of the simulation, so the session being played is never touched.
import { COMBAT } from '../config/combat.js';
import { queryArea, surfaceY } from '../physics/colliders.js';
import { MODEL } from '../vehicles/hellblock/model.js';
import { createRng } from './rng.js';
import { session } from './self-test-session.js';
import { brawlTests } from './self-tests-brawl.js';
import { fightTests } from './self-tests-fight.js';
import { moveTests } from './self-tests-moves.js';

const KEYS = { L: 'light', H: 'heavy', D: 'dash', F: 'transform', J: 'jump' };

/** Robot in the open street with one dummy in front of it. */
function duel() {
  const run = session({ x: 0, z: -34 });
  const [dummy] = run.world.dummies;
  run.world.dummies.splice(0, Infinity, dummy);
  run.world.targets.splice(0, Infinity, dummy);
  Object.assign(dummy.home, { x: 0, z: -28 });
  Object.assign(dummy.body, { x: 0, z: -28 });
  run.tap('transform', 30);
  return run;
}

function combo(keys, name) {
  const run = duel();
  const seen = new Set();
  for (const key of keys) run.tap(KEYS[key], 7);
  run.wait(40, () => seen.add(run.f.combo.name));
  return { pass: seen.has(name) && run.count.hit >= 2, detail: `${run.count.hit} hits: ${[...seen].join(', ')}` };
}

function driving() {
  const run = session({ x: -90, z: -80 });
  run.cmd.throttle = 1;
  run.wait(130);
  const speed = Math.hypot(run.f.body.vx, run.f.body.vz) * 3.6;
  return { pass: speed > 145 && speed < 156, detail: `${speed.toFixed(0)} km/h` };
}

function wallLine() {
  const run = session({ x: 7, z: 40 });
  run.cmd.throttle = 1;
  run.down('boost');
  for (let i = 0; i < 300 && run.f.body.z < 96; i++) run.wait(1);
  run.cmd.throttle = 0;
  run.up('boost');
  run.cmd.moveY = 1;
  run.tap('transform', 1);
  let climbed = false;
  run.wait(260, () => { climbed ||= run.f.climb.active; });
  return { pass: climbed && run.f.body.y >= 27.9, detail: `reached ${run.f.body.y.toFixed(1)} m` };
}

function fastFlips() {
  const run = session({ x: 0, z: -72 });
  run.cmd.throttle = 1;
  run.wait(60);
  for (let i = 0; i < 8; i++) run.tap('transform', 3);
  run.wait(40);
  const speed = Math.hypot(run.f.body.vx, run.f.body.vz);
  return { pass: run.count.flip === 8 && speed > 12, detail: `${run.count.flip} flips, ${speed.toFixed(0)} m/s` };
}

function comboCap() {
  const run = duel();
  for (const key of 'LLHLLHLLHLLH') run.tap(KEYS[key], 7);
  const { best } = run.f.combo;
  return { pass: best > 0 && best <= COMBAT.comboCap + 0.001, detail: `${best.toFixed(1)} of ${COMBAT.comboCap}` };
}

const found = [];

function buried({ world, f: { body: b } }) {
  const n = queryArea(world.colliders, b.x, b.z, b.x, b.z, found);
  let depth = 0;
  for (let i = 0; i < n; i++) {
    const s = found[i];
    if (b.y + 0.05 < s.minY || b.y > s.maxY) continue;
    const sides = Math.min(b.x - s.minX, s.maxX - b.x, b.z - s.minZ, s.maxZ - b.z);
    depth = Math.max(depth, Math.min(sides, surfaceY(s, b.x, b.z) - b.y));
  }
  return depth;
}

/** A minute of random play: positions stay sensible and never end up inside a building. */
function randomPlay() {
  const run = session({ x: 0, z: -72 });
  const rng = createRng(99);
  const actions = ['transform', 'jump', 'dash', 'light', 'heavy', 'boost'];
  let worst = 0;
  let broken = 0;
  for (let i = 0; i < 240; i++) {
    run.cmd.moveX = rng.range(-1, 1);
    run.cmd.moveY = rng.range(-0.3, 1);
    run.cmd.throttle = rng.next() < 0.8 ? 1 : 0;
    run.tap(rng.pick(actions), 12);
    const { x, y, z } = run.f.body;
    if (!Number.isFinite(x + y + z) || y < -0.5) broken += 1;
    worst = Math.max(worst, buried(run));
  }
  return { pass: broken === 0 && worst <= 0.5, detail: `${broken} bad positions, overlap ${worst.toFixed(2)} m` };
}

export function runSelfTests() {
  return {
    partCount: { pass: MODEL.parts.length >= 40, detail: `${MODEL.parts.length} moving parts` },
    topSpeed: driving(),
    flipUpTheWall: wallLine(),
    rapidFlips: fastFlips(),
    pistonRush: combo('LLLL', 'Piston Rush'),
    launcher: combo('LLH', 'Launcher'),
    burstThrough: combo('LLF', 'Burst Through'),
    oldOneTwo: combo('LHLH', 'Old One-Two'),
    comboCap: comboCap(),
    randomPlay: randomPlay(),
    ...moveTests(),
    ...fightTests(),
    ...brawlTests(),
  };
}
