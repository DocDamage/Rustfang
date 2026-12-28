// Between plays: which one is next, where everybody stands for it and how they get there.
import { yawOf } from '../../../core/maths.js';
import { afterwards, feel, moody, TURF } from '../feelings.js';
import { gapTo, runTo, steer, stop } from '../men.js';
import { drawUp, KICK, PLAYS } from './field.js';

export function createHuddle(world, sport, game) {
  const { men } = sport, { grid, kicking } = game;

  /** A new side with the ball: everybody is already on the way to the line when the picture comes back. */
  game.comeOut = () => {
    for (const man of men) {
      const own = man.team === game.offence, { body: b, spot } = man;
      if (gapTo(man, spot) < 9 && game.time) continue;
      stop(man);
      Object.assign(b, { x: spot.x * 0.8, z: spot.z + (own ? 5 : -5), vx: 0, vz: 0 });
      man.f.yaw = man.face = own ? Math.PI : 0;
      Object.assign(man.f.prev, { x: b.x, z: b.z, yaw: man.f.yaw });
    }
    game.time = 1;
  };
  game.choose = (next) => {
    game.play = next;
    const spots = next.kick ? kicking.places() : drawUp(grid, next, game.center, game.spot);
    game.attack.forEach((man, i) => {
      man.spot = spots.offence[i];
      man.route = spots.routes[i];
    });
    game.cover.forEach((man, i) => { man.spot = spots.defence[i]; });
    game.lines = spots.routes.slice(1).map((route, i) => [spots.offence[i + 1], ...route]);
  };
  game.calls = () => (grid.toGoal(game.spot) + 17 < 56 ? [...PLAYS, KICK] : PLAYS);
  game.nextCall = () => {
    const all = game.calls();
    game.call = (game.call + 1) % all.length;
    game.choose(all[game.call]);
  };

  /** Celebrates or sulks while the whistle has gone, then takes his place. Returns how far off it still is. */
  game.gather = (man, pace) => {
    const age = world.time - game.since;
    man.athlete.stance = 'stand';
    const now = world.time, over = world.bout.phase !== 'fight';
    if (man.party && !moody(man, now) && game.phase === 'dead' && age > 0.5) {
      feel(man, man.party, now);
      man.party = '';
    }
    if (over && !man.party) afterwards(man, sport, TURF, world.rng, now);
    if (moody(man, now) || game.phase === 'dead' || over) return steer(man, 0, 0, 0);
    const far = runTo(man, man.spot, man.top * pace);
    if (far < 0.35) man.face = man.team === game.offence ? Math.PI : 0;
    else man.face = yawOf(man.wishX, man.wishZ);
    return far;
  };
  /** How somebody waits for the snap. */
  game.waiting = ({ team, slot }) => {
    if (game.play.kick) return 'ready';
    if (team !== game.offence) return 'guard';
    return ['hips', 'center', 'ready'][slot];
  };
}
