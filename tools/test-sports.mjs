// Every sports move for every driver, and whole games of each sport played by the computer on fields the size of real
// ones. Whether the maps still have those fields is checked in test-sports-venues.mjs.
import assert from 'node:assert/strict';
import { buildArena } from '../src/arena/build.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { createCommand } from '../src/core/input/actions.js';
import { startBout } from '../src/core/line-up.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { rulesFor } from '../src/modes/catalog.js';
import { CLIP_NAMES, clipOf } from '../src/sports/book.js';
import { drawClip } from '../src/sports/frames.js';
import { DIAMOND, HOOPS, SHOW, TURF } from '../src/sports/play/feelings.js';
import { AT, sampleClip, SIZE } from '../src/sports/pose.js';
import { KEY_MOVES } from '../src/sports/signature/build.js';
import { ROWS } from '../src/sports/signature/index.js';

const out = new Float32Array(SIZE);
const sound = (clip, who) => {
  for (let t = 0; t <= clip.length; t += 1 / 30) {
    sampleClip(clip, t, out);
    assert.ok(out.every(Number.isFinite), who + ' ' + clip.name + ' at ' + t);
  }
};
for (const name of CLIP_NAMES) sound(clipOf('hellblock', name), 'shared');
const titles = new Map();
for (const id of Object.keys(ROWS)) {
  for (const key of KEY_MOVES) {
    const clip = clipOf(id.replace(/-alt$/, ''), 'signature:' + key, id.endsWith('-alt'));
    sound(clip, id);
    assert.ok(ROWS[id][key], id + ' has no ' + key);
    assert.ok(!titles.has(clip.name), clip.name + ' is both ' + id + ' and ' + titles.get(clip.name));
    titles.set(clip.name, id);
  }
}
console.log('PASS', CLIP_NAMES.length, 'shared moves and', titles.size, 'signature moves, all different');

// The rules only know the plain way of doing a move, so every other way has to take as long and go as far.
const other = new Float32Array(SIZE), ways = CLIP_NAMES.map((name) => clipOf('hellblock', name)).filter((c) => c.like);
for (const clip of ways) {
  const plain = clipOf('hellblock', clip.like), far = [0, 0];
  for (const key of ['length', 'ends', 'loop', 'upper', 'release', 'prop']) {
    assert.equal(clip[key], plain[key], `${clip.name} and ${plain.name}: ${key}`);
  }
  assert.deepEqual(clip.ball, plain.ball, clip.name + ' has the ball somewhere else');
  for (let t = 0; t < plain.length; t += 1 / 60) {
    sampleClip(plain, t, out);
    sampleClip(clip, t, other);
    [AT.go, AT.slip].forEach((c, i) => { far[i] += (other[c] - out[c]) / 60; });
  }
  assert.ok(Math.hypot(...far) < 0.12, `${clip.name} ends up ${Math.hypot(...far).toFixed(2)} m from ${plain.name}`);
}
for (const name of [SHOW, ...[HOOPS, TURF, DIAMOND].flatMap(Object.values)].flat()) clipOf('gallows', name);
console.log('PASS', ways.length, 'other ways of doing them, which change nothing but the look');

// Nothing on show may jump: how much faster or slower a hand gets from one drawn frame to the next.
let worst = 0;
for (const name of CLIP_NAMES) {
  const clip = clipOf('hellblock', name), last = [], step = 1 / 120;
  for (let t = 0; t <= clip.length; t += step) {
    drawClip(clip, t, out);
    last.push([...out.subarray(AT.R, AT.R + 3)]);
    if (last.length < 3) continue;
    const [a, b, c] = last.slice(-3), jolt = Math.hypot(...a.map((x, i) => (a[i] - 2 * b[i] + c[i]) / step));
    worst = Math.max(worst, jolt);
    assert.ok(jolt < 40, `${name} jumps at ${t.toFixed(2)}: ${jolt.toFixed(0)}`);
  }
}
console.log('PASS every move runs smoothly at 120 frames a second; the sharpest change is', worst.toFixed(1));

const half = 7.6, fence = [[-9, 0, 4], [0, 9, 4], [9, 0, 4], [42, -42, 2], [0, -60, 2], [-42, -42, 2]];
const FIELDS = {
  hoops: { half, arc: 6.63, corner: 6.6, cornerZ: -3.3, key: 1.83, board: -4.263, base: -5.506, top: 8.8, back: -6.6,
    side: 8.9, pole: null, paint: false },
  gridiron: { yard: 0.9144, half: 24.384, goal: 45.72, end: 54.86, post: 54.86, bar: 3.05, wide: 2.82 },
  sandlot: { base: 18.288, mound: 13.1, fence },
};
function game(mode, seed, venue = { name: 'Test', x: 300, z: -200, y: 0, yaw: 0.7, flat: true, field: FIELDS[mode] }) {
  const place = Object.assign(buildArena({ name: 'Test', spawn: [0, 4, 180], pieces: [] }), { venue, sinkOff: true });
  const world = createWorld(seed, place, 5), ids = FIGHTER_IDS.slice(seed % 20, (seed % 20) + 6);
  addFighter(world, ids[0]);
  startBout(world, place, ids.slice(1), 1, () => undefined, () => undefined, 'hybrid', rulesFor(mode));
  const { sport } = world;
  Object.assign(sport, { padOf: () => null, human: () => false });
  return { world, sport };
}
for (const mode of Object.keys(FIELDS)) {
  for (const seed of [3, 8]) {
    const { world, sport } = game(mode, seed), commands = [createCommand()];
    let ticks = 0, stuck = 0;
    const seen = new Set();
    for (; ticks < 60 * 1800 && world.bout.phase !== 'over'; ticks++) {
      stepWorld(world, commands);
      for (const man of sport.men) {
        const { x, z } = man.body;
        assert.ok(Number.isFinite(x + z + man.f.yaw), mode + ': ' + man.athlete.move);
        assert.ok(Math.hypot(x - 300, z + 200) < 90, mode + ': somebody has left the field');
        if (man.athlete.move) seen.add(man.athlete.way);
        // Somebody who wants to be elsewhere must not be left standing in a pose that never ends.
        stuck = man.clip?.loop && !man.clip.upper && !man.athlete.idle && man.pace > 1 ? stuck + 1 : stuck;
      }
      if (ticks % 30 === 0) {
        sport.game.board();
        sport.game.camera();
        for (const man of sport.men) sport.game.prompts(man);
      }
    }
    const [a, b] = [sport.score(0), sport.score(1)];
    assert.equal(world.bout.phase, 'over', mode + ' never ends');
    assert.notEqual(a, b, mode + ' ended level');
    assert.equal(sport.men.indexOf(sport.men.find((m) => m.f === world.bout.winner)) % 2, a > b ? 0 : 1);
    assert.ok(stuck < 60, `${mode}: somebody stood still for ${(stuck / 60).toFixed(1)} s when he meant to run`);
    assert.ok(seen.size > 45, `${mode}: only ${seen.size} different moves`);
    console.log('PASS', mode, a + '-' + b, Math.round(ticks / 60) + 's,', seen.size, 'different moves');
  }
}
