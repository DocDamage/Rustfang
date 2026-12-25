// Shows a finisher as panels on a comic page. Only the newest panel is alive; the ones before it stay as printed.
import { Vector3 } from 'three';
import { PANELS } from '../config/comic.js';
import { clamp01, smooth } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';

const from = new Vector3();
const eye = new Vector3();
const middle = new Vector3();

export function createPanels(world, stage) {
  const panel = { x: 0, y: 0, w: 1, h: 1, fresh: false, edges: Array.from({ length: 4 }, () => new Vector3()) };
  const { shots } = PANELS;
  let play = null; // { by, target, yaw, shot, side, time, over, middle }

  /** Lays the four edges around a panel; `push` moves them all outward, in lines of a 1080 line screen. */
  function shape({ corners }, push) {
    const wide = 1080 * stage.aspect;
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    const pad = Math.max(0, push);
    const [x0, x1] = [Math.min(...xs) - pad / wide, Math.max(...xs) + pad / wide].map(clamp01);
    const [y0, y1] = [Math.min(...ys) - pad / 1080, Math.max(...ys) + pad / 1080].map(clamp01);
    Object.assign(panel, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    corners.forEach(([ax, ay], i) => {
      const [bx, by] = corners[(i + 1) % corners.length];
      const [dx, dy] = [(bx - ax) * wide, (by - ay) * 1080];
      const long = Math.hypot(dx, dy);
      const [nx, ny] = [dy / long, -dx / long]; // corners run clockwise, so this points inside
      panel.edges[i].set(nx, ny, nx * ax * wide + ny * ay * 1080 - push);
    });
  }

  /** Where a shot is taken from: [aside, up, along the punch], measured from between the two fighters. */
  function stand([aside, up, along], side, out) {
    const [sin, cos] = [Math.sin(play.yaw), Math.cos(play.yaw)];
    return out.set(play.middle.x + cos * aside * side + sin * along, play.middle.y + up,
      play.middle.z - sin * aside * side + cos * along);
  }

  /** How much of the way out to a camera is clear of walls. */
  function room(shot, side) {
    stand(shot.look, side, from);
    stand(shot.eye, side, eye);
    return Math.min(1, castSegment(world.colliders, from.x, from.y, from.z, eye.x, eye.y, eye.z));
  }

  function next() {
    play.shot += 1;
    play.time = 0;
    const shot = shots[play.shot];
    play.side = room(shot, play.side) >= room(shot, -play.side) - 0.1 ? play.side : -play.side;
  }

  return {
    get on() { return Boolean(play); },
    /** What the page needs to draw only one panel, or null for an ordinary picture. */
    get panel() { return play ? panel : null; },
    clear() { play = null; },
    /** `f` is whoever is being watched. Runs after the camera has moved, and moves it again while a panel is up. */
    update(f, dt, camera) {
      const { tie } = f;
      if (!play && f.alive && tie.kind === 'finish') {
        const by = tie.lead ? f : tie.with;
        play = { by, target: by.tie.with, yaw: by.yaw, shot: -1, side: 1, time: 0, over: 0,
          middle: new Vector3(by.body.x, by.body.y, by.body.z) };
        next();
        panel.fresh = true; // the page takes this off again once it has laid out a clean sheet
      }
      if (!play) return;
      const { by, target } = play;
      play.time += dt;
      const going = by.tie.kind === 'finish' && by.tie.with === target;
      if (going) {
        play.yaw = by.yaw;
        play.middle.set((by.body.x + target.body.x) / 2, by.body.y, (by.body.z + target.body.z) / 2);
        if (by.tie.step >= shots[play.shot].until) next();
      } else {
        // Broken off early, the page is dropped at once.
        play.over += play.shot === shots.length - 1 ? dt : PANELS.after;
      }
      const leaving = clamp01((play.over - PANELS.after) / PANELS.leave);
      if (leaving >= 1) {
        play = null;
        return;
      }
      const shot = shots[play.shot];
      if (leaving > 0) {
        shape(shot, leaving * leaving * 1080 * stage.aspect);
        panel.x = 0;
        panel.y = 0;
        panel.w = 1;
        panel.h = 1;
        return; // the page opens up onto the ordinary view
      }
      shape(shot, (1 - smooth(clamp01(play.time / PANELS.open))) * -160);
      const t = room(shot, play.side);
      stand(shot.look, play.side, middle);
      camera.up.set(0, 1, 0);
      camera.position.lerpVectors(from, eye, t < 1 ? Math.max(0.25, t * 0.9) : 1);
      camera.position.y = Math.max(camera.position.y, play.middle.y + 0.5);
      camera.lookAt(middle);
      camera.rotateZ((play.shot % 2 ? 0.07 : -0.05) * play.side);
      camera.fov = shot.fov - play.time * 3;
      camera.aspect = (stage.aspect * panel.w) / panel.h;
      camera.updateProjectionMatrix();
    },
    /** Gives the camera its ordinary shape back. */
    release(camera) {
      if (camera.aspect === stage.aspect) return;
      camera.aspect = stage.aspect;
      camera.updateProjectionMatrix();
    },
  };
}
