// The sports half of a driver's move list, and how the showroom plays it: one clip at a time, with its ball or bat.
import { clipOf, COMMON, SPORTS, titleOf } from '../sports/book.js';
import { exhibit } from '../sports/exhibit.js';
import { AT, sampleClip, SIZE } from '../sports/pose.js';

const OWN = { shot: 'jump shot', dunk: 'dunk', handle: 'crossover', hoop: 'basket celebration',
  stance: 'batting stance', swing: 'swing', pitch: 'pitch', homer: 'home run trot', pass: 'pass', juke: 'juke',
  score: 'touchdown dance' };
// Running has no clip: metres a second ahead and to the left, the stance to run in and where the ball is.
const RUNS = {
  basketball: [['dribbleUp', 'Dribble upcourt', 4.6, 0, 'dribble', 'bounceR'],
    ['slideFeet', 'Defensive slide', 0, 2.6, 'guard', '']],
  baseball: [['runBases', 'Run the bases', 7.6, 0, 'stand', '']],
  football: [['openField', 'Open field', 8.2, 0, 'tuck', 'tuckR'], ['backpedal', 'Backpedal', -3.6, 0, 'guard', '']],
};
const REST = 0.5; // how long somebody lies there before getting up

export function sportsLibrary(id, alt = false) {
  const list = [];
  const add = (group, sport, name, title, input, clip) => {
    const up = clip.ends && clipOf(id, clip.ends === 'prone' ? 'getUp' : 'getUpBack');
    list.push({ group, key: 'sport-' + name.replace(':', '-'), name: title, input, note: clip.note || title,
      form: 'robot', sport, clip: name,
      seconds: clip.loop ? Math.max(2.6, clip.length * 2) : clip.length + (up ? REST + up.length : 0.4) });
  };
  for (const [sport, { name: group, clips, own }] of Object.entries(SPORTS)) {
    for (const key of own) {
      const clip = clipOf(id, 'signature:' + key, alt);
      add(group, sport, 'signature:' + key, titleOf(clip.name), 'Signature ' + OWN[key], clip);
    }
    for (const [key, name, ahead, left, stance, place] of RUNS[sport] ?? []) {
      list.push({ group, key: 'sport-' + key, name, input: 'On the move', note: name + '.', form: 'robot', sport,
        run: { ahead, left, stance, place }, seconds: 3 });
    }
    for (const clip of clips) add(group, sport, clip.name, titleOf(clip.name), clip.note, clip);
  }
  for (const clip of COMMON) add('Sidelines', 'basketball', clip.name, titleOf(clip.name), clip.note, clip);
  return list;
}

const pose = new Float32Array(SIZE);
/** One tick of a sports move: what the hero is doing, and how far it carries them. */
export function playSport(hero, demo, time, now, dt) {
  const { body } = hero, id = hero.def.id, alt = Boolean(hero.variant), { run, sport } = demo;
  let ahead, left;
  if (run) {
    ({ ahead, left } = run);
    hero.athlete ??= { sport, stance: run.stance, place: run.place, alone: true };
    hero.athlete.beat = time * 2.1;
  } else {
    const clip = clipOf(id, demo.clip, alt), done = clip.ends && time > clip.length + REST;
    const name = done ? (clip.ends === 'prone' ? 'getUp' : 'getUpBack') : demo.clip;
    if (hero.athlete?.move !== name) hero.athlete = exhibit(id, name, sport, now, alt);
    const playing = clipOf(id, name, alt), t = now - hero.athlete.at;
    sampleClip(playing, t, pose);
    const over = !playing.loop && t >= playing.length;
    [ahead, left] = over ? [0, 0] : [pose[AT.go], pose[AT.slip]];
  }
  body.vx = run ? left : 0;
  body.vz = run ? ahead : 0;
  body.x = hero.prev.x + left * dt;
  body.z = hero.prev.z + ahead * dt;
}
