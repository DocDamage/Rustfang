// Between the mound and the plate: what is thrown, whether it is swung at and what the bat does to it.
import { clamp, clamp01, lerp } from '../../../core/maths.js';
import { launch, letGo } from '../ball.js';
import { busy, crossed, doing, gapTo, play } from '../men.js';

/** Seconds from sixty feet away, how far it breaks to the thrower's side and down, and how hard it is to read. */
export const PITCHES = [
  { name: 'Fastball', time: 0.56, side: 0.04, drop: 0, trick: 0 },
  { name: 'Curve', time: 0.76, side: -0.22, drop: 0.55, trick: 0.02 },
  { name: 'Slider', time: 0.64, side: -0.46, drop: 0.14, trick: 0.016 },
  { name: 'Changeup', time: 0.8, side: 0.12, drop: 0.16, trick: 0.034 },
  { name: 'Sinker', time: 0.61, side: 0.26, drop: 0.3, trick: 0.01 },
];
export const ZONE = { half: 0.27, low: 0.56, high: 1.34, mid: 0.95 };
const SWING = { from: 0.1, hit: 0.48, rate: 1.9 }, BUNT = 0.5;
/** Seconds between the button and the bat meeting the ball. */
export const SWING_TIME = (SWING.hit - SWING.from) / SWING.rate;

export function createPitching(world, sport, game) {
  const { ball, diamond } = game, { rng } = world, now = () => world.time;
  const bell = () => rng.next() + rng.next() + rng.next() - 1.5; // about -1 to 1, mostly near 0
  const skill = (man) => (sport.padOf(man) ? 1 : 0.55 + 0.45 * sport.skill);

  const duel = {
    /** `aim` is where it should cross the plate, `kind` one of PITCHES. */
    wind(man, kind, aim) {
      const quick = game.runners.length > 0, name = quick ? 'stretchPitch' : 'signature:pitch';
      const clip = play(man, name, now(), { face: 0, rate: quick ? 1.05 : 1.5, from: quick ? 0 : 0.3 });
      game.pitch = { by: man, kind, aim: { ...aim }, q: null, release: clip.release, sent: 0, swing: null };
      game.meter = sport.padOf(man) ? { man, from: quick ? 0 : 0.3, ideal: clip.release - 0.12,
        length: clip.release + 0.02 } : null;
    },
    /** The button is let go: how close that was to the right moment. */
    timing(man) {
      const { meter, pitch } = game;
      if (!meter || meter.q !== undefined) return;
      meter.q = clamp01(1.12 - Math.abs(man.clock - meter.ideal) / 0.34);
      meter.at = man.clock;
      pitch.q = meter.q;
      if (meter.q > 0.92) sport.say('PAINTED', 'good', 0.8);
    },
    send(man) {
      const { pitch } = game, { kind } = pitch;
      const q = pitch.q ?? (sport.padOf(man) ? 0.35 : clamp01(0.62 + 0.3 * man.skill.arm + 0.3 * bell()));
      const wild = lerp(0.34, 0.05, q) * (1.2 - 0.4 * man.skill.touch) * (0.7 + 0.12 * game.tired[man.team]);
      const out = man.lefty ? -1 : 1, sin = Math.sin(man.f.yaw), cos = Math.cos(man.f.yaw);
      const from = { x: man.body.x - cos * 0.45 * out + sin * 0.7, y: man.height * 0.9 + 0.2,
        z: man.body.z + cos * 0.7 };
      const far = Math.abs(from.z) / 17.6, time = kind.time * far ** 0.45 * (1.12 - 0.12 * man.skill.arm - 0.06 * q);
      Object.assign(pitch, { from, time, sent: now(), brk: { x: kind.side * out * -1, y: kind.drop },
        at: { x: pitch.aim.x + bell() * wild, y: Math.max(0.12, pitch.aim.y + bell() * wild) } });
      launch(ball, from, { ...pitch.at, z: 0 }, time);
      ball.last = man;
      game.meter = null;
      sport.sound('grunt', man.body, 0.5);
      return pitch;
    },
    /** The ball is on a path of its own until it gets to the plate. */
    fly(dt) {
      const { pitch } = game, { from, at, brk, time } = pitch, u = clamp01((now() - pitch.sent) / time);
      const bend = (u - u ** 3) * 1.6, was = { x: ball.x, y: ball.y, z: ball.z };
      ball.x = lerp(from.x, at.x, u) + brk.x * bend;
      ball.y = lerp(from.y, at.y, u) + brk.y * bend + u * (1 - u) * 2.2 * time * time;
      ball.z = lerp(from.z, 0, u);
      ball.spin += dt * 30;
      Object.assign(ball, { vx: (ball.x - was.x) / dt, vy: (ball.y - was.y) / dt, vz: (ball.z - was.z) / dt });
      return u >= 1;
    },
    strike: (at) => Math.abs(at.x) < ZONE.half + 0.04 && at.y > ZONE.low - 0.04 && at.y < ZONE.high + 0.04,

    /** Swings now. `aim` is x for the side to hit to and y for lifting it (1) or keeping it down (-1). */
    swing(man, aim = { x: 0, y: 0 }) {
      const { pitch } = game;
      if (busy(man) || !pitch || pitch.swing) return;
      play(man, 'signature:swing', now(), { from: SWING.from, rate: SWING.rate, face: Math.PI });
      pitch.swing = { hit: now() + SWING_TIME, aim };
    },
    bunt(man) {
      const { pitch } = game;
      if (busy(man) || !pitch || pitch.swing) return;
      play(man, 'bunt', now(), { from: 0.1, rate: 1.3, face: Math.PI });
      pitch.swing = { bunt: true, hit: now() + BUNT * 0.4, aim: { x: 0, y: 0 } };
    },

    /** The computer's eye: it guesses where the ball is going and whether that is worth swinging at. */
    watch(man) {
      const { pitch } = game;
      if (!pitch.sent || pitch.made) return;
      const u = (now() - pitch.sent) / pitch.time, eye = man.skill.eye * skill(man);
      if (!pitch.read && u > 0.3) {
        const blur = 0.24 - 0.15 * eye, seen = { x: pitch.at.x + bell() * blur, y: pitch.at.y + bell() * blur };
        const good = duel.strike(seen), pressed = game.strikes === 2 ? 0.16 : 0, ahead = game.balls === 3 ? -0.15 : 0;
        pitch.read = true;
        pitch.go = rng.next() < (good ? 0.84 : 0.27 - 0.13 * eye) + pressed + ahead;
        pitch.bunt = pitch.go && game.outs < 2 && game.strikes < 2 && rng.next() < 0.035 * (0.5 + man.skill.quick);
        const spread = 0.142 - 0.044 * eye + (pitch.kind.trick ?? 0);
        pitch.when = pitch.sent + pitch.time + bell() * spread - (pitch.bunt ? BUNT * 0.4 : SWING_TIME);
      }
      if (!pitch.read || now() < pitch.when) return;
      pitch.made = true;
      if (pitch.bunt) duel.bunt(man);
      else if (pitch.go) duel.swing(man, { x: bell() * 0.4, y: bell() * 0.5 });
      else if (!busy(man)) play(man, pitch.at.x * (man.lefty ? 1 : -1) > 0.55 ? 'brushBack' : 'takePitch', now());
    },

    /** The ball is at the plate. Returns what became of it: 'hit', 'miss', 'take' or 'body'. */
    meet(man) {
      const { pitch } = game, { at, swing } = pitch, hand = man.lefty ? -1 : 1, late = (swing?.hit ?? 9) - now();
      if (!swing) return at.x * -hand > 0.62 && at.y > 0.5 && at.y < 1.9 ? 'body' : 'take';
      const reach = Math.hypot(at.x / 0.5, (at.y - ZONE.mid) / 0.62), off = Math.max(0, reach - 0.55);
      const help = sport.padOf(man) ? [0.03, 0.02, 0.01][world.bout.level] ?? 0.01 : 0;
      if (swing.bunt) {
        if (reach > 1.7 || rng.next() < 0.14) return 'miss';
        struck(man, 5 + 5 * rng.next(), 0.12 + 0.3 * bell(), bell() * 0.75, 0.4);
        return 'hit';
      }
      const miss = Math.abs(late) / (0.082 + help), q = 1 - miss ** 1.6 - off * 0.62 + bell() * 0.1;
      if (reach > 2 || q < -0.05) return 'miss';
      const good = clamp01(q), power = 0.45 * man.skill.bulk + 0.35 * man.skill.arm + 0.2 * man.skill.tall;
      const speed = (15 + 27 * good ** 0.75 * (0.84 + 0.34 * power)) * game.carry;
      const lift = lerp(0.42, 0.34, good) * (1 + swing.aim.y * 1.1) + (at.y - ZONE.mid) * 0.35
        + bell() * lerp(0.8, 0.4, good);
      const side = late * hand * 6.4 + swing.aim.x * 0.42 + bell() * lerp(0.8, 0.4, good);
      struck(man, speed, clamp(lift, -0.35, 1.25), side, good);
      return 'hit';
    },
  };

  /** Off the bat at `speed`, `lift` radians up and `side` radians to the right of center. */
  function struck(man, speed, lift, side, good) {
    const flat = Math.cos(lift) * speed;
    ball.y = Math.max(0.4, ball.y);
    ball.z = -0.35;
    letGo(ball, Math.sin(side) * flat, Math.sin(lift) * speed, -Math.cos(side) * flat);
    ball.last = man;
    game.hit = { by: man, speed, lift, side, good, at: now() };
    sport.sound('crack', { x: 0, y: 1, z: 0 }, 0.4 + 0.7 * good);
  }

  /** The other batter behind the plate gets it back to the mound. */
  duel.back = (catcher, pitcher) => {
    if (!catcher || gapTo(catcher, diamond.catcher) > 1.2) return false;
    if (ball.holder !== catcher) return true;
    if (!busy(catcher)) play(catcher, 'catcherThrow', now(), { from: 0.18, rate: 1.1, face: Math.PI });
    if (doing(catcher, 'catcherThrow') && crossed(catcher, 0.62)) {
      const { x, z } = pitcher.body, time = Math.max(0.45, Math.abs(z) / 24);
      launch(ball, { x: catcher.body.x, y: 1.6, z: catcher.body.z - 0.4 }, { x, y: 1.3, z: z + 0.3 }, time);
      Object.assign(ball, { to: pitcher, arrive: now() + time });
    }
    return true;
  };
  return duel;
}
