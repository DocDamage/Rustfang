import { FIGHTERS } from '../config/fighters.js';
import { WISHES } from './wishes.js';

const paintings = ['01-Admission', '02-Enjoy-the-Ride', '03-The-House-Always-Wins', '04-One-Last-Ticket'];
const panel = (n, label, words, time, voice = true) =>
  ({ src: 'assets/story/' + paintings[n] + '.png', label, words, time, voice });
const portrait = (id, label, words, time, voice = false) =>
  ({ src: 'assets/covers/' + id + '.webp', label, words, time, voice });

const clues = [
  'The park has been dark for years. The wheel is turning.',
  'The wheel has turned to face the street.',
  'The wheel is following you.',
  'One cabin is lit. Someone inside is tapping on the glass.',
  "You recognize the figure in the window. Last year's winner.",
];

export function prologue({ id, boss, match }, rival) {
  const name = FIGHTERS[rival].name;
  if (boss) return [portrait(boss, name, boss === 'iron-tithe'
    ? 'The fare is due. Go around the shield when the collector plants his feet.'
    : 'Trust the shadow. Only the real blade cuts.', 6)];
  if (match === 5) return [
    portrait('till', 'MISTER TILL', 'Ticket, please.', 3, true),
    panel(0, 'I   /   ADMISSION', 'Oh, goodness. Is it my turn already?', 6),
  ];
  const pages = [portrait(rival, 'BOUT ' + (match + 1) + '   /   ' + name, clues[match], 4)];
  if (!match) pages.unshift(
    portrait('till', 'MISTER TILL', 'Six tickets. One winner. One wish, exactly as spoken.', 7, true),
    portrait(id, FIGHTERS[id].name, WISHES[id][0], 8));
  return pages;
}

export const turnPage = (phase) => [panel(phase, ['', 'II   /   ENJOY THE RIDE',
  'III   /   THE HOUSE ALWAYS WINS', 'IV   /   ONE LAST TICKET'][phase],
['', 'Please keep your hands inside the carriage.', 'All aboard. We do like to run on time.',
  'Just the two of us, then.'][phase], 5)];

export function setback({ id, boss, match, phase, attempts }) {
  const quote = ['Oh, that was very nearly something.', 'Your ticket is still good. You, less so.',
    'Do mind the step on your way back in.'][(attempts - 1) % 3];
  const title = match < 5 ? 'RETRY   /   BOUT ' + (match + 1) : 'RETRY   /   PHASE ' + (phase + 1);
  return [portrait(boss || id, title, quote, Infinity, true)];
}

export function epilogue(id, unlocked = false) {
  return [
    panel(3, 'MISTER TILL', 'Well played. Now, what was it you wished for?', 4),
    portrait(id, FIGHTERS[id].name, WISHES[id][0], 4),
    portrait(id, 'WISH GRANTED', WISHES[id][1], 13),
    panel(3, 'MISTER TILL', 'A pleasure doing business.', 4),
    { ...portrait('till', 'THE MIDWAY', 'The wheel turns. Till sets out six fresh tickets.', 5), fresh: true },
    portrait('till', 'RUSTFANG   /   CREDITS', 'A game by DocDamage. Stunts by the Rustfang roster. '
      + 'Tickets by Mister Till. Rendered with Three.js.' + (unlocked ? ' Endless and Mister Till unlocked.' : ''), 7),
  ];
}
export const prize = (boss) => [portrait(boss, FIGHTERS[boss].name + '   /   UNLOCKED',
  boss === 'iron-tithe' ? 'Paid in full. One master key to the bullion carrier.'
    : 'A perfect copy. The gyro interceptor is yours.', 7)];
