// The ball leaving somebody's hands: the snap, handing it off, throws and who comes down with them, and fumbles.
import { clamp01, yawOf } from '../../../core/maths.js';
import { give, home, launch, letGo, tickBall } from '../ball.js';
import { aheadOf, busy, crossed, doing, gapTo, nearest, play, speedOf } from '../men.js';
import { ahead } from './field.js';

const LEAD = { catchStride: 0.3, toeTap: 0.3, highPointCatch: 0.42, divingGrab: 0.4, oneHandCatch: 0.42,
  interception: 0.34, swatPass: 0.34 };
const { hypot, max } = Math;

export function createPassing(world, sport, game) {
  const { men } = sport, { rng } = world, { ball, grid } = game, now = () => world.time;
  const against = (man) => men.filter((m) => m.team !== man.team && !m.down);

  /** From 0, with all day to throw, to 1 with somebody's arms round him. */
  const rushed = (man) => clamp01((3 - Math.min(9, ...against(man).map((m) => gapTo(m, man.body)))) / 2.4);

  /** Where a throw to `man` has to go, and how long it will be in the air. */
  function lead(from, man, lob) {
    let time = 0.7, spot = man.body;
    for (let i = 0; i < 5; i++) {
      spot = ahead(man, time + 0.05, max(speedOf(man), man.top * 0.86), game.play.sits);
      time = 0.16 + hypot(spot.x - from.x, spot.z - from.z) / (lob ? 14.5 : 23);
    }
    return { x: spot.x, z: spot.z, time };
  }

  const pass = {
    rushed, lead,
    snap() {
      const center = game.attack[1];
      play(center, 'snapBall', now(), { face: Math.PI });
      give(ball, center);
      game.snapped = now();
    },
    /** `lob` floats it over people, otherwise it goes on a line. */
    throwTo(man, to, lob = false) {
      if (busy(man) || ball.holder !== man || !to || game.gone) return;
      const { left, ahead: before } = aheadOf(man, to.body), far = gapTo(man, to.body);
      const name = speedOf(man) > 3.4 ? 'throwOnRun' : far < 5 && !lob ? 'shovelPass' : far < 9 ? 'quickSlant'
        : 'signature:pass';
      const face = yawOf(to.body.x - man.body.x, to.body.z - man.body.z);
      play(man, name, now(), { free: name === 'throwOnRun', rate: 1.15,
        face: name === 'throwOnRun' && before > Math.abs(left) ? undefined : face });
      man.throwing = { to, lob };
    },
    throwAway(man) {
      if (busy(man) || ball.holder !== man) return;
      play(man, 'quickSlant', now(), { rate: 1.2 });
      man.throwing = { away: true };
    },
    release(man) {
      const { to, lob, away } = man.throwing, sin = Math.sin(man.f.yaw), cos = Math.cos(man.f.yaw);
      const from = { x: man.body.x + sin * 0.35, y: man.height * 0.94, z: man.body.z + cos * 0.35 };
      man.throwing = null;
      if (away) {
        const x = (man.body.x > 0 ? 1 : -1) * (grid.half + 5);
        launch(ball, from, { x, y: 0.3, z: man.body.z - 9 }, 1.1);
        ball.last = man;
        game.aim = { away: true, at: now() + 1.1, x, z: man.body.z - 9 };
        return;
      }
      const spot = lead(from, to, lob), far = hypot(spot.x - from.x, spot.z - from.z);
      const wild = (0.16 + far * 0.03) * (1.35 - 0.85 * man.skill.arm) * (1 + 0.8 * rushed(man))
        * (speedOf(man) > 3 ? 1.35 : 1) * (sport.padOf(man) ? 0.8 : 1.35 - 0.35 * sport.skill);
      const way = rng.next() * Math.PI * 2, off = wild * (rng.next() + rng.next());
      const aim = { x: spot.x + Math.cos(way) * off, z: spot.z + Math.sin(way) * off * 1.3 };
      launch(ball, from, { ...aim, y: 1.4 }, spot.time);
      Object.assign(ball, { last: man, arrive: now() + spot.time });
      game.aim = { ...aim, to, lob, at: ball.arrive, thrown: now(), far };
      sport.control(to);
      sport.sound('grunt', man.body, 0.4);
    },
    handOff(man) {
      const back = game.attack[2];
      play(man, 'handOff', now(), { face: yawOf(back.body.x - man.body.x, back.body.z - man.body.z - 0.6) });
      play(back, 'takeHandoff', now(), { from: 0, face: yawOf((back.route[0]?.x ?? 0) - back.body.x,
        (back.route[0]?.z ?? 0) - back.body.z) });
      man.handing = back;
    },
    /** Every tick for every man: the moments in his move when the ball changes hands. */
    tick(man) {
      const { clip } = man;
      if (!clip || ball.holder !== man) return;
      if (doing(man, 'snapBall') && crossed(man, 0.16)) {
        const qb = game.attack[0];
        launch(ball, { x: man.body.x, y: 0.5, z: man.body.z + 0.3 }, { x: qb.body.x, y: 1.1, z: qb.body.z - 0.3 }, 0.3);
        Object.assign(ball, { to: qb, last: man, arrive: now() + 0.3 });
        play(qb, 'shotgunCatch', now(), { face: Math.PI });
      } else if (man.throwing && clip.release && crossed(man, clip.release)) pass.release(man);
      else if (man.handing && crossed(man, 0.4)) {
        const back = man.handing;
        man.handing = null;
        if (back.down) return;
        give(ball, back);
        game.gone = true;
        game.handed = now();
        sport.control(back);
      }
    },
  };

  /** Settles who gets to a pass, a moment before it arrives, so that they can go up for it. */
  function judge() {
    const { aim } = game, { to } = aim, left = aim.at - now(), spot = { x: aim.x, z: aim.z };
    const after = (man) => hypot(man.body.x + man.body.vx * left * 0.8 - spot.x, man.body.z + man.body.vz * left * 0.8
      - spot.z);
    const gap = to.down ? 9 : Math.min(after(to), gapTo(to, spot)), foes = against(to)
      .map((man) => ({ man, gap: Math.min(after(man), gapTo(man, spot)) })).sort((a, b) => a.gap - b.gap);
    const [foe] = foes, pad = sport.padOf(to), foePad = foe && sport.padOf(foe.man);
    // A defender on the far side of him has to reach round.
    const behind = foe && ball.vx * (foe.man.body.x - to.body.x) + ball.vz * (foe.man.body.z - to.body.z) > 0;
    const near = (foe?.gap ?? 9) + (behind ? 0.45 : 0), edge = grid.half - Math.abs(spot.x), up = near < 1.25;
    let how = edge < 0.9 && edge > 0 ? 'toeTap' : up ? 'highPointCatch' : gap > 1.25 ? 'divingGrab'
      : to.skill.hands > 0.75 && rng.next() < 0.3 ? 'oneHandCatch' : 'catchStride';
    let sure = gap > 2.6 ? 0 : gap > 1.25 ? 0.55 : 0.95;
    sure *= 0.8 + 0.22 * to.skill.hands;
    if (up) sure -= (near < 0.7 ? 0.4 : 0.22) + 0.25 * ((foe.man.skill.tall - to.skill.tall) * 0.5
      + foe.man.skill.hands * 0.4) - (pad?.held.leap || pad?.held.act ? 0.16 : 0);
    if (foePad?.held.leap || foePad?.held.assist) sure -= up ? 0.18 : 0;
    if (gap > 2.6) how = '';
    aim.plan = { how, by: to, good: rng.next() < sure && edge > 0 };
    if (aim.plan.good || !foe) return;
    const eager = foePad ? (foePad.held.leap ? 0.5 : 0.2) : 0.24 * sport.skill;
    if (near < 1.4 && rng.next() < eager * (0.5 + foe.man.skill.hands) + (gap > 2 ? 0.16 : 0)) {
      aim.plan = { how: 'interception', by: foe.man, good: true, stolen: true };
    } else if (near < 1.4) aim.plan.swat = foe.man;
  }

  function reachFor() {
    const { aim } = game, { plan } = aim, left = aim.at - now(), spot = { x: aim.x, z: aim.z };
    const height = { highPointCatch: 2.7, divingGrab: 0.5, interception: 2 }[plan.how] ?? 1.45;
    if (plan.how || plan.swat) home(ball, spot, plan.swat ? 2.3 : height, now());
    for (const [man, how] of [[plan.by, plan.how], [plan.swat, plan.swat && 'swatPass']]) {
      if (!man || !how || man.reaching === aim || left > LEAD[how] || man.down) continue;
      man.reaching = aim;
      const face = yawOf(ball.x - man.body.x, ball.z - man.body.z), run = how === 'catchStride';
      play(man, how, now(), run ? { free: true } : { face: how === 'divingGrab' ? yawOf(spot.x - man.body.x,
        spot.z - man.body.z) : face, to: { x: spot.x - Math.sin(face) * 0.3, z: spot.z - Math.cos(face) * 0.3 },
      by: LEAD[how] });
    }
  }

  function arrive() {
    const { aim } = game, { plan } = aim;
    game.aim = null;
    if (plan?.good && !plan.by.down) {
      give(ball, plan.by);
      sport.sound('catch', ball, 0.9);
      game.caught(plan.by, aim, plan);
      return;
    }
    if (plan?.swat) {
      letGo(ball, rng.range(-3, 3), 1.5, rng.range(1, 4));
      sport.sound('thump', ball, 0.7);
    }
    game.incomplete(aim.away ? 'THROWN AWAY' : plan?.swat ? 'BROKEN UP' : 'INCOMPLETE', aim);
  }

  pass.fly = (dt) => {
    if (ball.holder) return;
    const { aim } = game;
    if (ball.to) home(ball, ball.to.body, 1.2, now());
    if (aim && !aim.away) {
      if (!aim.plan && aim.at - now() < 0.44) judge();
      if (aim.plan) reachFor();
    }
    for (let i = 0; i < 3; i++) {
      const floor = sport.frame.floor(ball.x, ball.z);
      if (tickBall(ball, dt / 3, { floor, grass: 0.8 })) sport.sound('bounce', ball, 0.3);
    }
    if (ball.to && now() >= ball.arrive - 0.01) {
      const { to } = ball;
      give(ball, to);
      sport.sound('catch', to.body, 0.5);
    } else if (aim && now() >= aim.at) arrive();
    else if (game.loose) scramble();
  };

  function scramble() {
    if (now() - game.loose < 0.35) return;
    if (grid.out(ball) || now() - game.loose > 5) return game.dead(ball.z, 'LOOSE BALL');
    const got = nearest(men, ball, (m) => !m.down && !busy(m));
    if (!got || gapTo(got, ball) > 0.75 || ball.y > 1.4) return;
    game.loose = 0;
    give(ball, got);
    sport.say(got.team === game.offence ? 'RECOVERED' : 'TURNOVER!', 'hot');
    sport.control(got);
  }

  /** Knocked out of his hands. */
  pass.fumble = (man, hard = 1) => {
    if (ball.holder !== man) return;
    letGo(ball, man.body.vx * 0.5 + rng.range(-2.5, 2.5) * hard, 2.6, man.body.vz * 0.5 + rng.range(-2, 2) * hard);
    ball.last = man;
    game.loose = now();
    game.gone = true;
    man.throwing = man.handing = null;
    sport.say('FUMBLE!', 'hot');
    sport.sound('thump', man.body, 1);
  };
  return pass;
}
