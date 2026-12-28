// Kicking it through the posts: the hold, the swing of the leg and whether the ball had the legs for it.
import { clamp01, yawOf } from '../../../core/maths.js';
import { letGo, tickBall } from '../ball.js';
import { busy, crossed, doing, play, steer, stop } from '../men.js';

const G = 9.81, CONTACT = 0.86;

export function createKicking(world, sport, game) {
  const { ball, grid } = game, { rng } = world, now = () => world.time;
  const tee = () => ({ x: game.center, z: game.spot + 7 * grid.yard });

  const kick = {
    places() {
      const at = tee(), line = game.spot;
      return { offence: [{ x: at.x + 0.75, z: at.z + 2.6 }, { x: at.x + 0.85, z: at.z - 0.1 },
        { x: at.x - 4, z: line + 1 }],
        defence: [{ x: at.x - 0.6, z: line - 1 }, { x: at.x + 2.6, z: line - 1 }, { x: at.x - 4, z: line - 1.2 }],
        routes: [[], [], []] };
    },
    /** Everybody is in place and the ball is down. */
    before() {
      const [man, holder] = game.attack, pad = sport.padOf(man), at = tee();
      Object.assign(ball, { holder: null, to: null, x: at.x, y: 0.15, z: at.z, vx: 0, vy: 0, vz: 0, upright: true });
      if (!busy(holder)) {
        play(holder, 'holdKick', now(), { from: 0.6, hold: true,
          face: yawOf(at.x - holder.body.x, at.z - holder.body.z) });
      }
      if (pad ? !pad.down.act : now() - game.since < 1) return;
      play(man, 'placeKick', now(), { face: yawOf(at.x - man.body.x, at.z - man.body.z), by: CONTACT,
        to: { x: at.x + 0.2, z: at.z + 0.42 } });
      game.phase = 'kick';
      game.since = now();
      game.sent = null;
      game.meter = pad ? { man, from: 0.1, ideal: CONTACT - 0.1, length: CONTACT + 0.06 } : null;
    },
    during() {
      const [man, , wing] = game.attack, pad = sport.padOf(man), { meter } = game;
      for (const one of sport.men) steer(one, 0, 0, 0);
      if (meter && meter.q === undefined && (pad?.up.act || man.clock > meter.length)) {
        meter.q = clamp01(1.12 - Math.abs(man.clock - meter.ideal) / 0.36);
        meter.at = man.clock;
        if (meter.q > 0.92) sport.say('PERFECT STRIKE', 'good', 0.9);
      }
      if (crossed(man, 0.55)) {
        for (const foe of game.cover) if (!busy(foe)) play(foe, 'swatPass', now());
        if (!busy(wing)) play(wing, 'driveBlock', now());
      }
      if (!game.sent && crossed(man, CONTACT)) kick.strike(man);
    },
    strike(man) {
      const q = game.meter ? game.meter.q ?? 0.4 : clamp01(rng.range(0.55, 1.1) * (0.6 + 0.4 * sport.skill));
      const far = (43 + 15 * man.skill.arm) * (0.62 + 0.38 * q), speed = Math.sqrt(far * G / Math.sin(1.55));
      const goal = yawOf(-ball.x, -grid.post - ball.z);
      const wide = (rng.next() < 0.5 ? -1 : 1) * (1 - q) * rng.range(0.03, 0.2);
      const up = Math.sin(0.78) * speed, out = Math.cos(0.78) * speed;
      letGo(ball, Math.sin(goal + wide) * out, up, Math.cos(goal + wide) * out);
      Object.assign(ball, { upright: false, last: man });
      game.sent = { by: man, at: now(), done: false };
      game.meter = null;
      sport.sound('kick', ball, 1);
      const holder = game.attack[1];
      if (doing(holder, 'holdKick')) stop(holder);
    },
    fly(dt) {
      if (!game.sent) return;
      const before = ball.z, { by, done } = game.sent;
      const landed = tickBall(ball, dt, { floor: sport.frame.floor(ball.x, ball.z), grass: 0.7 });
      if (done) return;
      if (before > -grid.post && ball.z <= -grid.post) {
        const good = Math.abs(ball.x) < grid.wide && ball.y > grid.bar;
        game.sent.done = true;
        game.kicked(good, by);
      } else if (landed || now() - game.sent.at > 6) {
        game.sent.done = true;
        game.kicked(false, by);
      }
    },
    camera() {
      const at = tee(), gone = game.sent ? Math.min(1, (now() - game.sent.at) / 1.6) : 0;
      return { x: at.x + 1.6, y: 3.6 + gone * 2, z: at.z + 8.5 - gone * 6, lookX: at.x * 0.4, lookY: 2.2 + gone * 2.5,
        lookZ: at.z - 14, fov: 46 };
    },
  };
  return kick;
}
