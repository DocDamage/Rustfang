// What has come off, what to do about it, and news of parts taken and put on.
import { SIGN_PARTS, SOCKET_NAMES } from '../config/signature.js';
import { PARTS, SLOT_NAMES } from '../config/parts.js';
import { classSetter, fill, make, textSetter } from './dom.js';

const NEWS = 3.2; // seconds a piece of news stays up
const MISSING = { arm: 'ARM', wheel: 'WHEEL' };

export function createPartsNote(events, heroOf) {
  const root = make('div', 'parts-note');
  const tags = make('div', 'parts-lost');
  const hint = make('span', 'parts-hint', 'Drive or walk over a loose part to patch yourself up');
  const news = make('div', 'parts-news');
  fill(root, news, tags, hint);
  const setHurt = classSetter(root, 'hurt');
  const setNews = classSetter(news, 'open');
  const setText = textSetter(news);
  let left = 0;
  let shown = '';

  function say(text) {
    setText(text);
    left = NEWS;
  }
  events.on('notReady', ({ f, meter, why }) => {
    if (f !== heroOf() || meter !== 'signature') return;
    const notes = { lost: 'Repair signature first', busy: 'Busy', rest: 'Recharging', turbo: 'Low turbo' };
    say(notes[why] ?? why);
  });
  events.on('signLost', ({ target, id }) => {
    if (target === heroOf()) say(SIGN_PARTS[id].name + ' shattered!');
  });
  events.on('mastered', ({ name }) => say(name + ' unlocked in the garage'));
  events.on('signWind', ({ by, id }) => {
    if (by === heroOf()) say(SIGN_PARTS[id].name);
  });
  events.on('buckled', ({ target, frame }) => {
    if (target !== heroOf()) return;
    say(['', 'Bent frame', 'Damaged actuators', 'Critical frame damage'][frame] + ' • Find a repair pickup');
  });
  events.on('torn', ({ target, by, what }) => {
    if (target === heroOf()) say(what === 'arm' ? 'They tore your arm off!' : 'You lost a wheel!');
    else if (by === heroOf()) say(`You tore off ${target.def.name}'s ${what}!`);
  });
  events.on('loosened', ({ target, by, part }) => {
    if (target === heroOf()) say(`Your ${PARTS[part].name} came loose!`);
    else if (by === heroOf()) say(`${PARTS[part].name} up for grabs!`);
  });
  events.on('fitted', ({ by, use, part }) => {
    if (by !== heroOf()) return;
    say(part && use === PARTS[part].slot ? `${PARTS[part].name} bolted on` : `New ${use}. Sort of.`);
  });
  events.on('soaked', ({ target }) => {
    if (target === heroOf()) say('Your plating took the missile');
  });
  events.on('unlocked', ({ part }) => say(`${PARTS[part].name} is yours to keep`));

  return {
    root,
    update(f, dt) {
      left -= dt;
      setNews(left > 0);
      let key = '';
      if (f.alive) {
        if (f.loss.frame) key += 'frame' + f.loss.frame + ',';
        if (f.loss.arm) key += 'arm,';
        if (f.loss.wheel) key += 'wheel,';
        for (const socket in f.loss.sign) if (f.loss.sign[socket]) key += socket + ',';
        for (const slot in f.lost) if (f.lost[slot]) key += `${slot},`;
      }
      if (key === shown) return;
      shown = key;
      setHurt(key !== '');
      hint.textContent = f.loss.frame ? 'Find a repair pickup or fit a spare part'
        : 'Drive or walk over a loose part to patch yourself up';
      tags.replaceChildren(...key.split(',').filter(Boolean).map((what) => (
        what.startsWith('frame') ? make('b', 'limb', 'FRAME ' + what.slice(-1) + '/3') :
        make('b', MISSING[what] ? 'limb' : '',
          `NO ${MISSING[what] ?? (SLOT_NAMES[what] ?? SOCKET_NAMES[what]).toUpperCase()}`))));
    },
  };
}
