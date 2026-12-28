// What a man can do with a basketball or about one: shoot, finish, pass, dribble past somebody, poke, block, screen.
import { clamp01, lerp, yawOf } from '../../../core/maths.js';
import { launch, letGo } from '../ball.js';
import { HOOPS } from '../feelings.js';
import { aheadOf, busy, crossed, doing, gapTo, gesture, lookAt, play, speedOf } from '../men.js';
import { fromRim, HOOP as rim } from './court.js';
const FINISH = ['layup', 'reverseLayup', 'euroStep'];

export function createMoves(world, sport, game) {
  const { ball } = game, { rng, bout } = world, { men } = sport;
  const now = () => world.time, facing = (man) => yawOf(rim.x - man.body.x, rim.z - man.body.z);
  const foes = (man) => men.filter((m) => m.team !== man.team && !m.down);

  /** From 0, all alone, to 1 with a hand in the face. */
  function pressure(man) {
    let worst = 0;
    for (const foe of foes(man)) {
      const near = clamp01((2 - gapTo(foe, man.body)) / 1.2);
      worst = Math.max(worst, near * (doing(foe, 'block', 'contest') ? 1 : 0.5) * (0.8 + 0.3 * foe.skill.tall));
    }
    return Math.min(1, worst);
  }
  /** Is somebody standing between a man and the rim? */
  function walled(man) {
    const far = fromRim(man.body), x = (rim.x - man.body.x) / far, z = (rim.z - man.body.z) / far;
    return foes(man).some((foe) => {
      const dx = foe.body.x - man.body.x, dz = foe.body.z - man.body.z, along = dx * x + dz * z;
      return along > 0 && along < far - 0.2 && Math.abs(dx * z - dz * x) < 0.75;
    });
  }

  const moves = {
    pressure, walled,
    /** The chance of a shot going in, before the shooter's timing. */
    odds(man, kind = '') {
      const far = fromRim(man.body), { touch, tall, hands } = man.skill;
      const base = kind === 'finish' ? 0.74 + 0.14 * hands : far < 3 ? 0.66
        : far < 6 ? 0.5 : 0.44 - (far - 6.7) * 0.05;
      const skill = kind === 'finish' ? 0.94 + 0.1 * tall : 0.74 + 0.46 * touch;
      return Math.max(0.03, base * skill * (1 - 0.62 * pressure(man)));
    },
    /** Goes up with it, in whatever way suits where he is. */
    shoot(man, { fade = false } = {}) {
      if (busy(man) || ball.holder !== man) return;
      if (!game.clear) return void sport.say('TAKE IT BACK FIRST', 'bad', 1);
      const far = fromRim(man.body), face = facing(man), toward = speedOf(man) > 1.6
        && (man.body.vx * Math.sin(face) + man.body.vz * Math.cos(face)) > 0.8;
      const points = game.court.beyond(man.body) ? 2 : 1;
      const shot = { by: man, points, kind: 'shot', q: null, touched: false, foul: null };
      let name = 'signature:shot';
      if (far < 4.4 && far > 1.5 && toward && !walled(man)) {
        [name, shot.kind] = ['signature:dunk', 'dunk'];
      } else if (doing(man, 'postUp') || (far < 3.2 && man.posting)) {
        name = rng.next() < 0.5 && far < 2.6 ? 'dropStep' : 'hookShot';
        shot.kind = name === 'dropStep' ? 'finish' : 'shot';
      } else if (far < 3.1 || (far < 4.6 && toward)) {
        [name, shot.kind] = pressure(man) > 0.45 && far > 2.4 ? ['floater', 'shot'] : [rng.pick(FINISH), 'finish'];
      } else if (fade) name = 'fadeaway';
      const by = play(man, name, now(), { face }).release;
      if (shot.kind !== 'shot') {
        // Close in, the feet have to end up under the basket whatever the run-up was.
        const stand = shot.kind === 'dunk' ? 0.5 : 0.85, x = man.body.x - rim.x, z = Math.max(0.05, man.body.z - rim.z);
        const spread = Math.hypot(x, z);
        play(man, name, now(), { face, by, to: { x: rim.x + (x / spread) * stand, z: rim.z + (z / spread) * stand } });
      }
      game.shot = shot;
      game.meter = shot.kind === 'shot' && sport.padOf(man) ? { man, ideal: by - 0.05, length: by + 0.1 } : null;
      sport.sound('grunt', man.body, 0.5);
    },
    /** The button went up: how close to the top of the jump was that? */
    timing(man, late = false) {
      const { shot, meter } = game;
      if (!shot || shot.by !== man || shot.q !== null || !meter) return;
      shot.q = late ? 0.3 : clamp01(1.1 - Math.abs(man.clock - meter.ideal) / 0.34);
      meter.q = shot.q;
      meter.at = man.clock;
      if (shot.q > 0.92) sport.say('PERFECT RELEASE', 'good', 0.9);
    },
    /** The ball leaves the shooter's hands. */
    release(man) {
      const { shot } = game;
      game.meter = null;
      if (!shot || shot.by !== man) return letGo(ball, 0, 1, 0);
      const from = { x: man.body.x + Math.sin(man.f.yaw) * 0.28, z: man.body.z + Math.cos(man.f.yaw) * 0.28,
        y: Math.min(3.2, man.reach * 0.95 + man.lift) };
      if (shot.kind === 'dunk') {
        Object.assign(from, { x: rim.x, y: rim.y + 0.12, z: rim.z });
        letGo(ball, 0, -5, 0);
        return Object.assign(ball, from);
      }
      const q = shot.q ?? (sport.padOf(man) ? 0.45 : clamp01(rng.range(0.3, 0.95) * sport.skill + 0.05));
      const p = moves.odds(man, shot.kind), chance = lerp(p * 0.42, Math.min(0.96, p * 1.45 + 0.14), q);
      const made = rng.next() < (shot.kind === 'finish' ? lerp(chance, p, 0.6) : chance);
      const off = made ? rng.next() * 0.035 : rng.range(0.19, 0.33), way = rng.next() * Math.PI * 2;
      const time = shot.kind === 'finish' ? 0.5 : 0.62 + 0.1 * fromRim(from);
      // Misses go long or short more often than wide.
      launch(ball, from, { x: rim.x + Math.cos(way) * off * 0.7, y: rim.y, z: rim.z + Math.sin(way) * off }, time);
      ball.last = man;
      Object.assign(shot, { q, sent: now() });
    },
    pass(man, to, lob = false) {
      if (busy(man) || ball.holder !== man || !to || to === man) return;
      const { ahead, left } = aheadOf(man, to.body), far = gapTo(man, to.body), side = Math.abs(left) > Math.abs(ahead);
      const crowded = foes(man).some((foe) => gapTo(foe, man.body) < 1.4);
      const showy = rng.next() < 0.3;
      const name = lob ? 'lobPass' : showy && ahead < 0 ? 'behindBackPass' : showy && side ? 'noLookPass'
        : far > 7 ? 'overheadPass' : crowded ? 'bouncePass' : 'chestPass';
      play(man, name, now(), { rate: 1.25,
        face: /^(no|beh)/.test(name) ? undefined : yawOf(to.body.x - man.body.x, to.body.z - man.body.z) });
      man.passTo = { to, lob };
      sport.control(to);
    },
    /** The pass leaves the hands. */
    throwPass(man) {
      const { to, lob } = man.passTo, far = gapTo(man, to.body), time = lob ? 0.5 + far * 0.09 : 0.12 + far / 13;
      launch(ball, { x: man.body.x + Math.sin(man.f.yaw) * 0.4, y: man.height * 0.68,
        z: man.body.z + Math.cos(man.f.yaw) * 0.4 },
      { x: to.body.x + to.body.vx * time * 0.5, y: 1.3, z: to.body.z + to.body.vz * time * 0.5 }, time);
      Object.assign(ball, { last: man, to, arrive: now() + time, tried: new Set() });
      man.passTo = null;
    },
    /** Shakes whoever is on him. `ahead` and `left` are where the stick points, seen from the man. */
    dribble(man, ahead, left) {
      if (busy(man) || ball.holder !== man) return;
      const name = ahead < -0.4 ? 'behindBack' : ahead > 0.75 ? rng.pick(['hesitation', 'inAndOut'])
        : Math.abs(left) > 0.75 ? 'spinMove' : Math.abs(left) > 0.3 ? 'betweenLegs' : 'signature:handle';
      play(man, name, now(), { rate: 1.1 });
      man.hand = man.hand === 'L' ? 'R' : 'L';
      const guard = foes(man).find((foe) => gapTo(foe, man.body) < 2 && !busy(foe));
      if (!guard) return;
      const fooled = 0.2 + 0.4 * man.skill.hands - 0.25 * guard.skill.quick + (name === 'signature:handle' ? 0.14 : 0);
      if (rng.next() < fooled) {
        guard.slowUntil = now() + 0.75;
        if (rng.next() < 0.22) {
          play(guard, 'ankleBreak', now());
          sport.say('ANKLES!', 'hot');
          sport.cheer = 0.8;
          sport.sound('cheer', man.body, 0.6);
        }
      }
    },
    steal(man) {
      if (busy(man)) return;
      const { holder } = ball, far = holder ? gapTo(man, holder.body) : 9;
      if (holder) lookAt(man, holder.body);
      play(man, far > 1.25 ? 'stealLunge' : 'stealPoke', now(), { rate: 1.15 });
      man.reachAt = far > 1.25 ? 0.36 : 0.2;
    },
    /** The hand gets to where the ball was. */
    poke(man) {
      const { holder } = ball;
      if (!holder || holder.team === man.team || gapTo(man, holder.body) > 1.45) return;
      const slick = /handle|spin|behind|between|hesi|inAnd/.test(holder.athlete.move) ? 0.45 : 1;
      const eased = sport.human(man.team) ? 1 : sport.skill * 0.75;
      if (game.shot?.by === holder || rng.next() > (0.16 + 0.3 * man.skill.hands - 0.12 * holder.skill.hands) * slick
        * eased) return;
      const away = rng.range(-1, 1);
      letGo(ball, -Math.sin(holder.f.yaw) * 1.4 + away * 2, 1.8, -Math.cos(holder.f.yaw) * 1.4 + away);
      ball.last = man;
      sport.say('STRIPPED!', 'hot');
      sport.sound('thump', man.body, 0.6);
    },
    jump(man) {
      if (busy(man)) return;
      const { shot } = game, close = shot && !shot.sent && gapTo(man, shot.by.body) < 1.9;
      lookAt(man, close ? shot.by.body : ball);
      play(man, close ? 'block' : ball.holder ? 'contest' : 'rebound', now());
    },
    /** Hand meets ball: called every tick for a man in the air to block. Returns true if he got it. */
    swat(man) {
      const { shot } = game;
      if (!shot || shot.sent || shot.by.team === man.team || !doing(man, 'block') || man.swatted === man.athlete.at) {
        return false;
      }
      const { by } = shot, near = gapTo(man, by.body), late = by.clip ? by.clip.release - by.clock : 1;
      if (near > 1.35 || man.clock < 0.26 || man.clock > 0.66 || late > 0.16) return false;
      man.swatted = man.athlete.at;
      const lift = man.reach + man.lift - (by.reach + by.lift) * (shot.kind === 'dunk' ? 1.04 : 1);
      const eased = sport.human(man.team) ? 1 : sport.skill * 0.85;
      if (rng.next() < clamp01(0.32 + lift * 0.7) * eased * (shot.kind === 'dunk' ? 0.5 : 1)) {
        const out = yawOf(by.body.x - man.body.x, by.body.z - man.body.z);
        letGo(ball, Math.sin(out) * 4.5, 2.4, Math.cos(out) * 4.5);
        Object.assign(ball, { y: man.reach + man.lift, last: man });
        game.shot = game.meter = null;
        sport.say('GET THAT OUT OF HERE', 'hot');
        sport.sound('thump', man.body, 1);
        sport.cheer = 1;
        man.brag = now() + 6;
        return true;
      }
      if (near < 0.95 && rng.next() < 0.3) shot.foul = man;
      return false;
    },
    screen(man) {
      const { holder } = ball, guard = holder && foes(man).sort((a, b) => gapTo(a, holder.body)
        - gapTo(b, holder.body))[0];
      if (guard) Object.assign(man, { plan: 'screen', target: guard, thinkAt: now() + 2.6 });
    },
    charge(man) {
      if (!busy(man) && ball.holder) {
        lookAt(man, ball.holder.body);
        play(man, 'takeCharge', now());
      }
    },
    tick(man) {
      const { clip } = man;
      if (!clip) {
        // The first quiet moment after a block is the time to mention it.
        if (now() < (man.brag ?? 0) && man.pace < 0.4 && ball.holder !== man) {
          man.brag = 0;
          gesture(man, rng.pick(HOOPS.block), now());
        }
        return;
      }
      if (ball.holder === man && clip.release && crossed(man, clip.release)) {
        if (man.passTo) moves.throwPass(man);
        else if (game.shot?.by === man) moves.release(man);
      }
      if (man.reachAt && crossed(man, man.reachAt)) {
        man.reachAt = 0;
        moves.poke(man);
      }
      moves.swat(man);
    },
    ended: () => bout.phase !== 'fight',
  };
  return moves;
}
