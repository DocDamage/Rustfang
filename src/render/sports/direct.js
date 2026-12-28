// Watches the rules of a team match and tells each player which sports move goes with what just happened. Nothing here
// can change a result: it reads the match, and only the drawn players hear about it.
import { hitOf } from '../../sports/book.js';
import { feel, fidget, moody } from '../../sports/play/feelings.js';
import { busy, doing, gesture, play, stop } from '../../sports/play/men.js';
import { court } from './acts/court.js';
import { diamond } from './acts/diamond.js';
import { doubles } from './acts/doubles.js';
import { gridiron } from './acts/gridiron.js';
import { pitch } from './acts/pitch.js';

const ACTS = { basketball: court, soccer: pitch, football: gridiron, baseball: diamond, softball: diamond,
  tennis: doubles, pickleball: doubles };
const HELD = /^(both|[RL]$|tuck)/;
/** When a move has the ball in hand, having started without it. */
export const takesAt = ({ ball }) => (ball.find(([t, place]) => t > 0 && HELD.test(place)) ?? [0])[0];

export const chance = { next: Math.random, pick: (list) => list[Math.floor(chance.next() * list.length)],
  range: (a, b) => a + (b - a) * chance.next() };

export function createDirector(m, men, ball) {
  let waited = false, owner = null, live = false;
  const s = {
    m, men, ball, rng: chance, now: 0, dt: 0, lag: 0, holder: null, dead: false, whistle: false, restart: false,
    gained: null, lost: null,
    man: (p) => men[m.players.indexOf(p)] ?? null,
    gap: (man, p) => Math.hypot(p.x - man.at.x, p.y - man.at.y),
    near(list, p, ok = () => true) {
      let best = null, least = Infinity;
      for (const man of list) {
        const far = s.gap(man, p);
        if (far < least && man.p.visible && ok(man)) [best, least] = [man, far];
      }
      return best;
    },
    foes: (man) => men.filter((other) => other.team !== man.team),
    mates: (man) => men.filter((other) => other.team === man.team && other !== man),
    /** A move from the library, over running legs unless told otherwise. */
    play: (man, name, options) => play(man, name, s.now, { free: true, ...options }),
    /** Something to do while waiting. It is dropped as soon as he has to run. */
    idle(man, name) {
      if (man.pace < 0.4) gesture(man, name, s.now, { free: true });
    },
    /** Now and then, `often` times a second, one of these. */
    fidget(man, names, often) {
      if (man.pace < 0.3) fidget(man, names, s.rng, often * s.dt, s.now);
    },
    /** Winds up, and waits at `until` seconds of the move for its moment. */
    wind(man, name, until, options) {
      if (doing(man, name)) return;
      s.play(man, name, options);
      man.athlete.until = until;
    },
    /**
     * The ball has just left in the rules. It is shown leaving `lead` seconds later, when the move gets there: from
     * the hands if `hand`, or where the bat, the racquet or the foot meets it.
     */
    strike(man, name, lead, { rate = 1.2, hand = false, early, ...options } = {}) {
      const hit = hitOf(man.clipFor(name)), a = man.athlete, { trip } = ball;
      if (doing(man, name) && a.until !== undefined && man.clock >= a.until - 1e-3) {
        const { until } = a;
        Object.assign(a, { until: undefined, rate, at: s.now - until / rate });
        lead = (hit - until) / rate;
      } else if (doing(man, name) && a.until === undefined && man.clock < hit && man.clock > hit - 0.45) {
        lead = (hit - man.clock) / a.rate;
      } else {
        lead = Math.min(lead, hit / rate);
        s.play(man, name, { rate, from: hit - lead * rate, ...options });
      }
      if (ball.launched && trip) Object.assign(trip, { lead: Math.min(lead, trip.f.time * 0.8), by: man, hand, early });
      return lead;
    },
    /** Starts taking a ball that arrives in `eta` seconds as soon as it is time to, where it comes down if `reach`. */
    receive(man, name, eta, { rate = 1, reach = false, ...options } = {}) {
      const takes = takesAt(man.clipFor(name)), from = takes - eta * rate;
      if (from < 0 || man.taking === ball.trip?.n || (busy(man) && !man.athlete.idle)) return false;
      s.play(man, name, { rate, from, ...options });
      man.taking = ball.trip?.n;
      if (reach) man.reach(ball.trip.f, s.now, eta);
      return true;
    },
    /** Has it in hand already, so only the end of taking it is left to show. */
    took(man, name, options) {
      if (man.taking && doing(man, name)) return;
      const clip = man.clipFor(name);
      s.play(man, name, { from: takesAt(clip), ...options });
    },
    mood(man, list, after = 0.2, spread = 0.5) {
      man.mood = { list, at: s.now + after + s.rng.next() * spread };
    },
    /** One side is glad and the other is not. */
    cheer(lists, share = 0.7) {
      if (m.won === null) return;
      for (const man of men) {
        if (man.p.visible && s.rng.next() < share) s.mood(man, man.team === m.won ? lists.glad : lists.sorry);
      }
    },
    update(now, dt, lag) {
      Object.assign(s, { now, dt, lag, dead: m.wait > 0 || m.final });
      s.whistle = s.dead && !waited;
      s.restart = !s.dead && waited;
      waited = s.dead;
      if (s.restart || !live) {
        for (const man of men) Object.assign(man, { mood: null, taking: 0, trickAt: now + 1 + 2 * s.rng.next() });
        for (const man of men) if (!man.fresh) stop(man);
        s.holder = null;
        live = true;
      }
      s.gained = s.lost = null;
      if (m.owner !== owner) {
        s.gained = m.owner && s.man(m.owner);
        s.lost = owner && s.man(owner);
        owner = m.owner;
        if (s.gained) s.gained.got = now;
      }
      for (const man of men) {
        const { p } = man;
        man.cue = p.count === man.count ? '' : p.action;
        Object.assign(man, { count: p.count, look: ball.at, slide: 1.2, want: null });
        if (man.cue === 'catch' && !ball.trip) s.holder = man;
      }
      if (ball.trip) s.holder = null;
      else if (m.owner) s.holder = s.man(m.owner);
      act();
      for (const man of men) feelings(man);
    },
  };

  function feelings(man) {
    const { mood } = man;
    if (!s.dead || !man.p.visible) return;
    if (mood && s.now >= mood.at && !busy(man)) {
      man.mood = null;
      if (mood.list.length) feel(man, s.rng.pick(mood.list), s.now);
    } else if (m.final && !mood && !moody(man, s.now) && s.rng.next() < 0.9 * s.dt) {
      const { glad, sorry, show = glad } = act.lists;
      feel(man, s.rng.pick(man.team === m.winner ? show : sorry), s.now);
    }
  }
  const act = ACTS[m.kind](s);
  return s;
}
