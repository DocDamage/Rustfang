// Everybody trying to get round: who is on, who has to run, who may, and who is safe.
import { yawOf } from '../../../core/maths.js';
import { busy, doing, gapTo, play, runTo, speedOf, steer } from '../men.js';

const SAFE = 0.75, FAST = 1.06; // metres from a bag that count as on it, and how much harder they run on the bases

/** A runner: `at` is the bag last touched, `to` the one being run to. 4 is home again. */
export function createRunning(world, sport, game) {
  const { diamond, ball } = game, { rng } = world, now = () => world.time;
  const { bases } = diamond;

  const run = {
    on: (man) => game.runners.find((r) => r.man === man),
    /** Did the batter push him off his bag, because every bag behind it was taken? */
    pushed(r) {
      for (let bag = r.start - 1; bag > 0; bag--) if (!game.hit.taken.includes(bag)) return false;
      return !game.hit.batterOut && !game.hit.caught;
    },
    forced: (r) => Boolean(r.back || (game.hit && r.to > r.at && r.at === r.start && run.pushed(r))),
    safe: (r) => r.to === r.at && gapTo(r.man, bases[r.at]) < SAFE,
    timeTo: (r, bag) => Math.max(0, gapTo(r.man, bases[bag]) - 0.4) / (r.man.top * FAST),

    /** Everyone who has to goes; the rest wait for the ball to come down. */
    start(batter) {
      const { hit } = game;
      hit.taken = [...game.ghosts, ...game.runners.map((r) => r.at)];
      game.runners.sort((a, b) => b.at - a.at);
      for (const r of game.runners) if (hit.grounder || game.outs === 2) run.go(r, run.pushed(r));
      game.runners.push({ man: batter, at: 0, to: 1, start: 0 });
    },
    go(r, sure = false) {
      const next = r.at + 1, stuck = game.runners.some((o) => o.start > r.start && o.to <= next && next < 4);
      if (r.at < 4 && r.to === r.at && (sure || !stuck)) r.to = next;
    },
    /** It was caught in the air, so whoever left early has to touch up again. */
    caught() {
      for (const r of game.runners) {
        if (r.to > r.at || gapTo(r.man, bases[r.at]) > SAFE) {
          r.to = r.at;
          r.back = gapTo(r.man, bases[r.at]) > 1.2;
        }
      }
    },
    /** It is down: everybody forced goes, and the others when it looks far enough away. */
    down() {
      for (const r of game.runners) if (r.at === r.start && r.to === r.at && run.pushed(r)) run.go(r, true);
    },

    /** Would he make it to the bag before the ball does? `brave` is spare time in seconds he can do without. */
    worth(r, bag, brave = 0) {
      const mine = run.timeTo({ man: r.man }, bag) + (gapTo(r.man, bases[r.at]) < 1 && speedOf(r.man) < 2 ? 0.45 : 0);
      return mine < game.field.soonest(bag) - 0.35 + brave;
    },

    /** Steers one runner for this tick. `orders` is 1 to send him, -1 to hold him and 0 to let him decide. */
    think(r, orders = 0) {
      const { man } = r, spot = bases[r.to], far = gapTo(man, spot);
      man.athlete.stance = 'stand';
      if (busy(man)) {
        if (doing(man, 'signature:swing', 'bunt') && man.clock > 0.62) play(man, 'dropBatRun', now(), { rate: 1.4,
          face: yawOf(spot.x - man.body.x, spot.z - man.body.z) });
      } else if (r.to === r.at) {
        const loose = game.phase === 'live' && !ball.holder && !ball.to && !r.back && !game.hit.caught;
        const lead = loose ? 2.6 : 0;
        const next = bases[Math.min(4, r.at + 1)], long = Math.hypot(next.x - spot.x, next.z - spot.z) || 1;
        runTo(man, { x: spot.x + ((next.x - spot.x) / long) * lead, z: spot.z + ((next.z - spot.z) / long) * lead });
        man.face = speedOf(man) > 1.5 ? yawOf(man.wishX, man.wishZ) : yawOf(ball.x - man.body.x, ball.z - man.body.z);
      } else {
        steer(man, spot.x - man.body.x, spot.z - man.body.z, man.top * FAST);
        man.face = yawOf(man.wishX, man.wishZ);
        const heat = r.to !== 1 && far < 3.5 && far > 2 && game.field.soonest(r.to) < 1.1;
        if (heat && speedOf(man) > 3) {
          play(man, rng.next() < 0.5 ? 'feetFirstSlide' : 'headFirstSlide', now(), { rate: 1.15, to: spot, by: 0.62,
            face: man.face });
        }
        // Halfway there with the ball already waiting, he may think again.
        if (orders < 0 && r.at && !run.forced(r)) r.to = r.at;
      }
      if (r.to !== r.at && far < SAFE) run.touch(r, orders);
      else if (r.back && gapTo(man, bases[r.at]) < SAFE) r.back = false;
      else if (r.to === r.at && r.at < 4 && !r.back && game.phase === 'live') run.decide(r, orders);
    },
    decide(r, orders) {
      if (orders < 0 || busy(r.man)) return;
      const { hit } = game;
      if (hit?.air && !hit.caught && !orders) return;
      const nerve = (0.1 + 0.35 * r.man.skill.quick) * (game.outs === 2 ? 1.3 : 1) - 0.2;
      if (orders > 0 || run.worth(r, r.at + 1, nerve)) run.go(r);
    },
    touch(r, orders) {
      r.at = r.to;
      r.gained = (r.gained ?? 0) + 1;
      if (r.at === 4) return game.home(r);
      if (game.phase === 'live') run.decide(r, orders);
      return undefined;
    },
  };
  return run;
}
