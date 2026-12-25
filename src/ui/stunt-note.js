// The name and score of each landed stunt, and the running total.
import { fill, make, textSetter } from './dom.js';

const SHOWN = 2.2; // seconds

export function createStuntNote(events) {
  const name = make('strong');
  const score = make('b');
  const total = make('span');
  const root = fill(make('div', 'stunt'), name, score, total);
  const setName = textSetter(name);
  const setScore = textSetter(score);
  const setTotal = textSetter(total);
  let sum = 0;
  let until = 0;
  let next = null;
  let open = false;

  events.on('stunt', (stunt) => { next = stunt; });
  events.on('place', () => { sum = 0; });

  return {
    root,
    update() {
      const now = performance.now() / 1000;
      if (next) {
        sum += next.score;
        setName(next.name);
        setScore(`+${next.score.toLocaleString('en')}`);
        setTotal(sum > next.score ? `Total ${sum.toLocaleString('en')}` : '');
        next = null;
        until = now + SHOWN;
        root.classList.remove('open');
        void root.offsetWidth; // restarts the animation
        root.classList.add('open');
        open = true;
      } else if (open && now > until) {
        open = false;
        root.classList.remove('open');
      }
    },
  };
}
