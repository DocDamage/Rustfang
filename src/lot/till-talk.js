// What Mister Till says, and when. He never interrupts himself for something small, and never repeats himself at once.
import { TILL_LINES, TILL_TALK } from '../config/till.js';

export function createTillTalk(rng, say) {
  let left = 0;
  let quiet = 0;
  let wait = 0;
  let next = '';
  let last = '';
  const talk = {
    text: '',
    /** He has a view on every part, and on most other things. `now` does not wait for things to settle. */
    about(subject, now = false) {
      if (!TILL_LINES[subject]) return;
      next = subject;
      wait = now ? 0 : TILL_TALK.settle;
    },
    hush() {
      left = 0;
      next = '';
      talk.text = '';
    },
    update(dt) {
      left -= dt;
      quiet += dt;
      wait -= dt;
      if (left <= 0) talk.text = '';
      if (!next && quiet > TILL_TALK.idle) talk.about('idle', true);
      if (!next || wait > 0) return;
      const lines = TILL_LINES[next].filter((line) => line !== last);
      const text = rng.pick(lines.length ? lines : TILL_LINES[next]);
      last = text;
      talk.text = text;
      left = TILL_TALK.least + text.length * TILL_TALK.letter;
      quiet = 0;
      const how = next === 'hideous' ? 'clap' : ['hello', 'back'].includes(next) ? 'wave' : 'nod';
      next = '';
      say({ time: Math.min(left, 0.5 + text.length * 0.04), how, text });
    },
  };
  return talk;
}
