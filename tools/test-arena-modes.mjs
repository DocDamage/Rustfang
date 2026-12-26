import { COLOSSEUM, GRAND_PRIX, venue } from '../src/arena/venues.js';
import { pointsOf, tickRace } from '../src/arena/venues/scoring.js';
import { sendIn } from '../src/arena/venues/visitors.js';
import { createCrew } from '../src/ai/crew.js';
import { strikeHeld } from '../src/combat/held.js';
import { deliver } from '../src/combat/hits.js';
import { seekTarget } from '../src/combat/targeting.js';
import { tieUp } from '../src/combat/tie.js';
import { SHOW } from '../src/config/spectacle.js';
import { TRACK, station } from '../src/config/track.js';
import { placeIn } from '../src/core/bout.js';
import { endBout, startBout, rivalsOf } from '../src/core/line-up.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { groundAt } from '../src/physics/queries.js';
import { createReport } from './harness.mjs';

const { check, finish } = createReport('arena modes');
function fight(name, mode) {
  const place = venue(name, mode);
  const w = createWorld(421, place);
  addFighter(w, 'skidrift');
  startBout(w, place, rivalsOf('skidrift', w.rng), 1);
  w.bout.phase = 'fight';
  return w;
}

const team = fight(COLOSSEUM, 'Team battle');
const [f, foe, ally] = team.fighters;
const { x, y, z } = f.body;
Object.assign(ally.body, { x, y, z: z + 1 });
Object.assign(foe.body, { x, y, z: z + 3 });
check('aim ignores a closer teammate', seekTarget(team, f, 0, 1, 8) === foe);
check('friendly fire misses', deliver(team, f, ally, { knock: [1, 2], damage: 2 }, 0, 1) === 'missed');
function eliminate(w, i) {
  const target = w.fighters[i];
  target.lives = 1;
  w.events.emit('killed', { by: null, target });
}
for (const i of [2, 1, 3]) eliminate(team, i);
check('one living rival keeps the fight going', team.bout.phase === 'fight');
eliminate(team, 5);
check('the winning crew shares first place after elimination', team.bout.phase === 'ending'
  && team.fighters.every((machine, i) => placeIn(team.bout, machine, 6) === i % 2 + 1));

const arena = fight(COLOSSEUM, 'Brawl');
const a = sendIn(arena, arena.show, 'guard', 2);
const h = arena.hero;
a.beHeld(h);
tieUp(h, a, 'grab', 2, {}, arena);
let hurt = 0;
arena.events.on('hurt', () => { hurt++; });
strikeHeld(h, { stop: 0.1 }, arena);
check('a held guard takes damage without publishing a fighter injury', a.armor < a.spec.hp && !hurt);
const { body, build, signed } = h;
h.tactic.on = 'curve';
h.super.on = 'pinwizard';
endBout(arena, venue(GRAND_PRIX, 'Stunt competition'));
check('only the player and their build carry into practice', !h.tie.with && !h.tactic.on && !h.super.on
  && h.body === body && h.build === build && h.signed === signed && !arena.targets.includes(a));
check('practice starts with a finite score', pointsOf(arena.show, h) === 0);

const timed = fight(GRAND_PRIX, 'Destruction derby');
const leader = timed.fighters[3];
tickRace(timed, timed.show, 1 / 60);
timed.events.emit('arenaBreak', { by: leader });
leader.kills++;
check('wreck and knockout points combine', pointsOf(timed.show, leader) === 400);
timed.show.clock = SHOW.trial;
tickRace(timed, timed.show, 1 / 60);
check('timed result ranks the high score first', timed.bout.winner === leader && timed.bout.order.length === 5);

const trial = fight(GRAND_PRIX, 'Time trial');
const path = trial.place.show.course;
const length = path.reduce((d, p, i) => {
  const q = path[(i + 1) % path.length];
  return d + Math.hypot(p.x - q.x, p.z - q.z);
}, 0);
check('the dirt oval is 2.5 times the original lap', length > 1660 && length < 1690, length.toFixed(1));
const level = (p) => groundAt(trial.colliders, p.x, p.z, 90, 0, 0.5, {}).y;
check('40 metre racing surface with clean starts', TRACK.width === 40
  && trial.place.starts.every(([x, z]) => level({ x, z }) === 0));
check('raised outer banking on both turns', [40, 104].every((i) => level(station(i, 30)) > 2));
check('drive through the lower tunnel or over the jump', level({ x: 0, z: 190 }) === 10
  && groundAt(trial.colliders, 0, 208, 2, 0, 0.5, {}).y === 0);
check('pit road under a driveable roof', level({ x: 63, z: -238 }) === 9
  && groundAt(trial.colliders, 63, -238, 3, 0, 0.5, {}).y === 0);
trial.hero = null;
const crew = createCrew(trial, trial.fighters, 1);
while (trial.time < SHOW.trial + 1 && trial.bout.phase === 'fight') {
  crew.think();
  stepWorld(trial, crew.commands);
}
check('a bot completes all three laps before timeout', trial.bout.winner
  && trial.show.scores.get(trial.bout.winner).laps === SHOW.rounds, trial.time.toFixed(1));
check('the rest of the field gets around both turns', trial.fighters.every((p) => trial.show.scores.get(p).laps));
finish();
