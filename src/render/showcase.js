// The long change of shape, for the title, the start of a match and the winner. It only changes the picture: the
// simulation still thinks of a machine in the form it was in.
import { SHOWCASE } from '../config/gestures.js';
import { BOT } from '../core/fighter.js';
import { smooth } from '../core/maths.js';

const lengthOf = (steps) => steps.reduce((sum, [time]) => sum + time, 0);
const OPEN = lengthOf(SHOWCASE.open);
const CLOSE = lengthOf(SHOWCASE.close);

/** How far through the change it is after `t` seconds of a list of steps. */
function along(steps, from, t) {
  let at = from;
  let left = t;
  for (const [time, to] of steps) {
    if (left < time) return at + (to - at) * smooth(left / time);
    left -= time;
    at = to;
  }
  return at;
}

export function createShowcase(world, cast, effects) {
  let clock = 0;
  let part = '';
  let shape = 0; // in the garage: 0 for the car and 1 for the robot
  let turned = 0; // seconds since it was asked to change

  /** Tells the effects when the parts start moving and when they lock. */
  function note(view, now) {
    if (part === now) return;
    part = now;
    if (now === 'open' || now === 'close') effects.showcase(view, 'start');
    else if (now === 'pose' || now === 'drive') effects.showcase(view, now === 'pose' ? 'robot' : 'car');
  }

  function atTitle(view, dt) {
    clock += dt;
    const round = SHOWCASE.drive + OPEN + SHOWCASE.pose + CLOSE;
    const t = clock % round;
    const { drive, pose } = SHOWCASE;
    if (t < drive) {
      view.showcase(0);
      note(view, 'drive');
    } else if (t < drive + OPEN) {
      view.showcase(along(SHOWCASE.open, 0, t - drive));
      note(view, 'open');
    } else if (t < drive + OPEN + pose) {
      view.showcase(1);
      if (part !== 'pose') view.fighter.marks[Math.floor(clock / round) % 2 ? 'taunt' : 'horn'] = world.time;
      note(view, 'pose');
    } else {
      view.showcase(along(SHOWCASE.close, 1, t - drive - OPEN - pose));
      note(view, 'close');
    }
  }

  /** In the garage it holds whichever shape it was asked for. */
  function onTheStand(view, dt) {
    turned += dt;
    const steps = shape ? SHOWCASE.open : SHOWCASE.close;
    const moving = turned < (shape ? OPEN : CLOSE);
    view.showcase(along(steps, 1 - shape, turned));
    note(view, moving ? (shape ? 'open' : 'close') : shape ? 'pose' : 'drive');
  }

  return {
    /** Asks the machine in the garage for a shape. `now` skips the show. */
    turnInto(robot, now = false) {
      if (now) part = robot ? 'pose' : 'drive';
      else if (shape === (robot ? 1 : 0)) return;
      shape = robot ? 1 : 0;
      turned = now ? 9 : 0;
    },
    /** `phase` is the game's; everything has to be back to normal by the time anyone can move. */
    update(phase, dt) {
      const { bout } = world;
      if (phase === 'title') {
        for (const view of cast.views) atTitle(view, dt);
        return;
      }
      if (phase === 'garage') {
        for (const view of cast.views) onTheStand(view, dt);
        return;
      }
      clock = 0;
      part = '';
      const waiting = bout?.phase === 'countdown';
      for (const view of cast.views) {
        const f = view.fighter;
        view.champion = bout?.phase === 'over' && bout.winner === f;
        if (waiting) {
          view.showcase(along(SHOWCASE.close, 1, Math.max(0, bout.clock - SHOWCASE.stand)));
          if (bout.clock < 0.2 && f.marks.taunt < 0) f.marks[f === world.hero ? 'taunt' : 'horn'] = world.time;
        } else if (view.champion && f.form !== BOT) {
          view.showcase(along(SHOWCASE.open, 0, world.time - bout.wonAt));
        } else view.showcase(null);
      }
    },
  };
}
