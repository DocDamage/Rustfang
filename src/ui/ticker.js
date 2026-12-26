import { pointsOf } from '../arena/venues/scoring.js';
import { SHOW, raceMode, pointMode } from '../config/spectacle.js';
import { make, textSetter } from './dom.js';

export function createTicker(world) {
  const root = make('div', 'arena-ticker');
  const score = make('span');
  const strip = make('b');
  root.append(score, strip);
  const setScore = textSetter(score);
  const setStrip = textSetter(strip);
  let caption = '';
  let until = 0;
  const say = (message, duration = 2.5) => {
    caption = message;
    until = world.time + duration;
  };
  const { events } = world;
  events.on('arenaWarning', ({ label }) => say(label + '  /  3 SEC', 3));
  events.on('arenaStart', ({ label }) => say(label));
  const replies = [];
  events.on('rivalry', ({ by, target, line }) => {
    if (world.hero !== by && world.hero !== target) return;
    if (replies.length < 2) replies.push(by.def.name + '  /  ' + line);
  });
  events.on('place', () => { until = 0; replies.length = 0; });
  return {
    root,
    update() {
      if (until <= world.time && replies.length) say(replies.shift());
      const { show, hero } = world;
      const r = show?.scores.get(hero);
      let text = '';
      if (r) {
        const team = show.mode === 'Team battle' ? '  •  CREW ' + (world.fighters.indexOf(hero) % 2 + 1) : '';
        const race = raceMode(show.mode);
        const lap = Math.min(SHOW.rounds, r.laps + 1);
        const left = Math.max(0, Math.ceil(SHOW.trial - show.clock));
        text = show.mode + team;
        if (race) text += '   /   LAP ' + lap + ' OF ' + SHOW.rounds;
        else text += '   /   ' + pointsOf(show, hero) + ' PTS' + (r.streak > 1 ? '  ×' + r.streak : '');
        if (world.bout && (race || pointMode(show.mode))) {
          text += '   /   ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
        }
        if (race && Number.isFinite(r.best)) text += '   /   BEST ' + r.best.toFixed(2) + 's';
      }
      setScore(text);
      setStrip(until > world.time ? caption : '');
    },
  };
}
