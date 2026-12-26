// Exercise generated sounds, engines, cues and music logic without playing them. Run: node tools/test-audio.mjs
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { recordings } from '../src/audio/bank.js';
import { roadSound } from '../src/audio/recipes/road.js';
import { createCues } from '../src/audio/cues.js';
import { blendRevs, createGearbox, tickGearbox } from '../src/audio/gearbox.js';
import { hearArms } from '../src/audio/hear/arms.js';
import { hearBlows } from '../src/audio/hear/blows.js';
import { hearBout } from '../src/audio/hear/bout.js';
import { hearCity } from '../src/audio/hear/city.js';
import { hearRoad } from '../src/audio/hear/road.js';
import { hearRobots } from '../src/audio/hear/robots.js';
import { createHeat } from '../src/audio/heat.js';
import { moodOf, trackFor } from '../src/audio/playlist.js';
import { RECIPES } from '../src/audio/recipes/recipes.js';
import { RATE } from '../src/audio/synth/kit.js';
import { CUE_LIST, LOOPS } from '../src/config/cues.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { ENGINES, VOICES } from '../src/config/sound.js';
import { createRng } from '../src/core/rng.js';
import { createCrew } from '../src/ai/crew.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';

const at = (name) => fileURLToPath(new URL(`../assets/${name}`, import.meta.url));
let passed = 0;
const failed = [];
function check(name, ok, note = '') {
  if (ok) passed += 1;
  else failed.push(`${name}${note ? `: ${note}` : ''}`);
}

// The licensed effects pack is local. An incomplete installation must still fail.
const wanted = recordings().map((name) => name + '.ogg');
for(const key of recordings()){
  const wave=roadSound(key);
  check(key+' synthetic road audio',wave.length>1000&&wave.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&
    wave.some(x=>Math.abs(x)>.1));
}
if (existsSync(at('sfx'))) {
  const present = readdirSync(at('sfx'));
  const lacking = wanted.filter((name) => !present.includes(name));
  const unused = present.filter((name) => !wanted.includes(name));
  check('every recording is there', !lacking.length, lacking.join(', '));
  check('no recording is unused', !unused.length, unused.join(', '));
} else {
  console.log('Skipping local recording inventory (assets/sfx/ absent).');
}

// Generated sounds: audible, clean, and never clipping.
for (const [name, recipe] of Object.entries(RECIPES)) {
  const samples = recipe(createRng(3));
  let peak = 0;
  let sum = 0;
  for (const v of samples) {
    peak = Math.max(peak, Math.abs(v));
    sum += v * v;
  }
  const loud = Math.sqrt(sum / samples.length);
  check(`${name} is sound`, Number.isFinite(sum) && peak <= 1 && peak > 0.3 && loud > 0.03, `${peak} ${loud}`);
  const jump = Math.abs(samples[0] - samples[samples.length - 1]);
  check(`${name} starts and ends cleanly`, jump < (name.endsWith('Loop') ? 0.35 : 0.02), `${jump}`);
  check(`${name} is short`, samples.length <= RATE * 6.1);
}
const used = new Set([...Object.values(CUE_LIST).flatMap(([list]) => list), ...Object.values(LOOPS),
  ...Object.values(VOICES).map((voice) => voice.gear)]);
const idle = Object.keys(RECIPES).filter((name) => !used.has(name));
check('every generated sound is used', !idle.length, idle.join(', '));

// Voices: every fighter has an engine and a horn.
for (const id of Object.keys(FIGHTERS)) {
  check(`${id} has a voice`, Boolean(VOICES[id] && ENGINES[VOICES[id].engine] && CUE_LIST[VOICES[id].horn]));
}

// Gears: up through all five and back, revs always in range.
const box = createGearbox();
let highest = 0;
let shifts = 0;
let steady = true;
for (let i = 0; i < 900; i++) {
  if (tickGearbox(box, Math.min(1, i / 500), 1, true, 1 / 60) === 'up') shifts += 1;
  highest = Math.max(highest, box.revs);
  steady = steady && box.revs >= 0 && box.revs <= 1.1;
}
check('climbs four gears', shifts === 4 && box.gear === 4, `${shifts} shifts, gear ${box.gear}`);
check('revs stay in range', steady && highest > 0.85, `${highest}`);
for (let i = 0; i < 600; i++) tickGearbox(box, Math.max(0, 1 - i / 200), 0, true, 1 / 60);
check('comes back down', box.gear === 0 && box.revs < 0.1, `gear ${box.gear}, ${box.revs}`);
const marks = Object.values(ENGINES.muscle_car.loops);
let even = true;
for (let rpm = 600; rpm < 6200; rpm += 100) {
  const power = blendRevs(marks, rpm, new Float32Array(5)).reduce((sum, v) => sum + v * v, 0);
  even = even && Math.abs(power - 1) < 0.001;
}
check('crossfades keep their loudness', even);

// Music.
const calm = { heavy: false, duel: false };
const missing = (...names) => (name) => names.includes(name);
check('title plays the menu track', trackFor(moodOf('title', '', calm), missing()) === 'menu');
check('a quiet match is calm', trackFor(moodOf('playing', '', calm), missing()) === 'match-calm');
check('a hot one is heavy', trackFor(moodOf('playing', '', { heavy: true }), missing()) === 'match-heavy');
check('the last opponent gets the boss track', trackFor(moodOf('playing', '', { duel: true }), missing()) === 'boss');
check('results play the ending', trackFor(moodOf('results', '', calm), missing()) === 'ending');
check('one match track is enough',
  trackFor(moodOf('playing', '', { heavy: true }), missing('match-heavy')) === 'match-calm'
  && trackFor(moodOf('playing', '', calm), missing('match-calm')) === 'match-heavy');
check('no tracks means silence', ['title', 'playing', 'results'].every((phase) => (
  trackFor(moodOf(phase, '', calm), () => true) === '')));

// A whole match with every listener attached: nothing throws, and it is noisy.
const world = createWorld(11);
world.hero = addFighter(world, 'hellblock');
startBout(world, cityPlan(), rivalsOf('hellblock'), 1);
const crew = createCrew(world, world.fighters, 1);
const heat = createHeat(world);
const played = new Map();
const odd = new Set();
function note(name, loud, rate) {
  if (!(loud >= 0 && loud < 4 && rate > 0.2 && rate < 5)) odd.add(`${name} ${loud} ${rate}`);
  played.set(name, (played.get(name) ?? 0) + 1);
  return true;
}
const placed = (name, x, y, z) => (Number.isFinite(x + y + z) ? name : `${name} nowhere`);
const voices = { at: (name, x, y, z, loud, rate) => note(placed(name, x, y, z), loud, rate),
  plain: note };
const cues = createCues(voices, () => world.time);
const mixer = { duck() {} };
hearRoad(world, cues);
hearRobots(world, cues);
hearArms(world, cues);
hearCity(world, cues, mixer);
hearBlows(world, cues, mixer, { gore: 'full' });
const count = hearBout(world, cues, mixer);
let top = 0;
let wasHeavy = false;
for (let i = 0; i < 60 * 90; i++) {
  crew.think();
  stepWorld(world, crew.commands);
  count();
  heat.update(1 / 60);
  top = Math.max(top, heat.value);
  wasHeavy = wasHeavy || heat.heavy;
}
const total = [...played.values()].reduce((sum, n) => sum + n, 0);
check('a match makes plenty of noise', played.size > 40 && total > 600, `${played.size} kinds, ${total} in all`);
check('every loudness and pitch is sensible', !odd.size, [...odd].slice(0, 5).join('; '));
check('every sound has a place', ![...played.keys()].some((name) => name.endsWith('nowhere')));
check('the music heats up', wasHeavy, `${top}`);

console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join('\n'));
  process.exitCode = 1;
}
