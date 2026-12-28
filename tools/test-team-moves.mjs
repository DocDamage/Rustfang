// Plays each of the seven team sports with everybody drawn, and looks at what is seen: a smooth path for every player
// and the ball, the ball where the rules have it whenever it counts, and moves from the library for everything.
// Run: node tools/test-team-moves.mjs [sport,sport] [seconds]
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { DRIVERS } from '../src/drivers/roster.js';
import { chance } from '../src/render/sports/direct.js';
import { createTeamView } from '../src/render/sports/world-match.js';
import { createTeamMatch, tickTeam } from '../src/stages/sports/matches/match.js';
import { controller } from './team-controls.mjs';

const SITES = { basketball: { rim: 13.1 }, soccer: { goal: 46, pitchWidth: 29 }, football: {},
  baseball: { major: true }, softball: { name: 'x' }, tennis: {}, pickleball: {} };
// How many different moves have to turn up, and how fast a ball can really go, in metres a second.
const WANT = { basketball: [34, 60], soccer: [18, 75], football: [30, 60], baseball: [30, 110], softball: [26, 90],
  tennis: [16, 90], pickleball: [10, 60] };
const [only, length] = process.argv.slice(2), { hypot, max } = Math;
const kinds = only ? only.split(',') : Object.keys(SITES), seconds = Number(length ?? 90);

globalThis.RUSTFANG_SCULPTS = {};
await Promise.all(Object.keys(DRIVERS).slice(0, 23).map(async (id) => {
  const bytes = await readFile(new URL(`../assets/drivers/${id}.rfm`, import.meta.url));
  globalThis.RUSTFANG_SCULPTS[id] = bytes.toString('base64');
}));

async function watch(kind) {
  let state = 11;
  chance.next = () => (state = (state * 16807) % 2147483647) / 2147483647; // the same choices every time
  const site = { sport: kind, title: kind, yaw: 0.7, x: 40, z: -25, ...SITES[kind] };
  const stage = { scene: new Scene(), camera: new PerspectiveCamera(62, 1.6), software: false };
  const m = createTeamMatch(site, 5);
  m.ground = (x, y) => 0.004 * x + 0.003 * y;
  const view = createTeamView(stage, { hero: { def: { id: 'hellblock' }, variant: false }, sports: { match: m } });
  view.update(m, 1 / 120, 1);
  await m.ready;
  assert(!m.loading, kind + ' did not load');
  const moves = new Map(), worst = { run: 0, ball: 0, away: 0, late: 0, hand: 0, arms: 0, stutter: 0 };
  const hands = m.players.map(() => null);
  const began = m.players.map(() => ({ at: 0, times: 0 }));
  const was = m.players.map(() => null), ball = new Vector3(), before = new Vector3(), palm = new Vector3();
  let time = 0, frames = 0, dead = true, flight = null, note = {};
  const seen = (what, value, extra) => {
    if (value > worst[what]) [worst[what], note[what]] = [value, extra()];
  };
  for (let t = 0; t < seconds * 60 && !m.final; t++) {
    tickTeam(m, controller(m, t), 1 / 60);
    for (const alpha of [0.5, 1]) {
      const start = performance.now();
      view.update(m, 1 / 120, alpha);
      time += performance.now() - start;
      frames++;
      const still = m.wait > 0, placed = dead && !still;
      ball.copy(view.ball.drawn);
      assert(Number.isFinite(ball.x + ball.y + ball.z), kind + ' lost the ball');
      if (!placed && frames > 4) {
        seen('ball', ball.distanceTo(before) * 120, () => [m.phase, m.flight?.kind, m.note, t].join(' '));
      }
      before.copy(ball);
      const { trip } = view.ball;
      // Whatever is caught or missed is where the rules say when they say so.
      if (flight && m.flight !== flight.f && !placed && alpha === 0.5) {
        const { x, y, z } = view.ball.at, f = flight.f;
        if (f.age >= f.time - 1e-6) seen('late', hypot(x - f.x, y - f.y, z - f.z), () => f.kind + ' ' + t);
      }
      flight = trip;
      for (const [i, man] of view.men.entries()) {
        const { x, y } = man.at, { root } = man.rig, name = man.athlete.way || man.athlete.move;
        if (placed) hands[i] = null;
        if (!man.p.visible) {
          was[i] = hands[i] = null;
          continue;
        }
        assert(man.rig.skeleton.bones.every((b) => Number.isFinite(b.matrixWorld.elements[12])), kind + ' ' + name);
        if (name) moves.set(name, (moves.get(name) ?? 0) + 1);
        const step = was[i] && hypot(x - was[i].x, y - was[i].y) * 120;
        const told = hypot(man.p.x - man.p.px, man.p.y - man.p.py);
        const who = () => [name, man.p.driver.id, m.phase, t].join(' ');
        if (was[i] && !placed && told < 1) {
          seen('run', step, who);
          palm.copy(man.rig.athlete.sides[0].palm).applyQuaternion(root.quaternion);
          if (hands[i]) seen('hand', palm.distanceTo(hands[i]) * 120, who);
          hands[i] = (hands[i] ?? new Vector3()).copy(palm);
        }
        // Arms are as long as they are, and a move that starts over every frame never gets anywhere.
        for (const { palm: hand } of man.rig.athlete.sides) {
          seen('arms', hypot(hand.x, hand.z) / man.height, who);
        }
        const first = began[i];
        first.times = name && man.athlete.at !== first.at ? first.times + 1 : 0;
        first.at = man.athlete.at;
        seen('stutter', first.times, who);
        if (!still) seen('away', hypot(x - man.p.x, y - man.p.y), () => [name, m.phase, t].join(' '));
        was[i] = { x, y };
      }
      dead = still;
    }
  }
  view.clear();
  assert.equal(view.root.children.length, 0);
  const [many, quick] = WANT[kind];
  console.log(`${kind}: ${moves.size} moves, ${(time / frames).toFixed(2)} ms a frame, score ${m.score.join('-')}`);
  for (const [what, value] of Object.entries(worst)) {
    if (value) console.log(`  ${what} ${value.toFixed(2)} (${note[what]})`);
  }
  const often = [...moves].sort((a, b) => b[1] - a[1]).map(([name, times]) => name + ':' + times);
  if (process.env.MOVES) console.log('  ' + often.join(' '));
  assert(moves.size >= many, `${kind} shows only ${moves.size} moves`);
  assert(worst.stutter < 3, kind + ' starts a move over and over');
  assert(worst.arms < 1.1, kind + ' stretches somebody');
  assert(worst.run < 22 && worst.ball < quick && worst.late < 0.9 && worst.hand < 60, kind + ' jumps about');
}
for (const kind of kinds) await watch(kind);
console.log('PASS', kinds.length, 'team sports drawn with the sports moves');
