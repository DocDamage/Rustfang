// Which track belongs to which moment, and what stands in when a file is missing.
const STAND_INS = {
  menu: ['menu'],
  calm: ['match-calm', 'match-heavy'],
  heavy: ['match-heavy', 'match-calm'],
  boss: ['boss', 'match-heavy', 'match-calm'], // the last opponent
  ending: ['ending'],
};

/** What the moment calls for. */
export function moodOf(phase, from, heat) {
  if (phase === 'title' || phase === 'garage') return 'menu';
  if (phase === 'comic' || phase === 'results') return 'ending';
  if (phase === 'building' || (phase === 'paused' && from === 'building')) return 'calm';
  if (heat.duel) return 'boss';
  return heat.heavy ? 'heavy' : 'calm';
}

/** The first track for this mood that is not known to be missing, or '' for silence. */
export const trackFor = (mood, isMissing) => STAND_INS[mood].find((name) => !isMissing(name)) ?? '';
