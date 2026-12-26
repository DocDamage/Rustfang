// Looking at a machine in the garage: it turns on the turntable while the camera, and Mister Till, stay where they are.
import { Vector3 } from 'three';
import { GARAGE_VIEW as VIEW, LOT } from '../../config/lot.js';
import { clamp, damp } from '../../core/maths.js';

const eye = new Vector3();
const HIGH = { crest: 0.4, relic: 0.1, discipline: -0.2,
  front: 0.1, engine: 0.2, junk: 0.3, armor: 0.1, guns: 0.2, wheels: -0.2 };

export function createGarageView(canvas, camera, match) {
  const { player, world } = match;
  const now = { far: VIEW.car[0], high: VIEW.car[1], look: VIEW.car[2], tilt: 0, zoom: 1, peer: 0 };
  let yaw = 0.7 + LOT.stand.yaw;
  let goalYaw = yaw;
  let tilt = 0;
  let zoom = 1;
  let still = 0;
  let robot = false;
  let flexIn = -1;
  let peer = 0;
  let open = false;
  let grabbed = null;

  canvas.addEventListener('pointerdown', (e) => {
    if (!open) return;
    grabbed = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!open || !grabbed) return;
    turn((e.clientX - grabbed.x) * VIEW.turnMouse, (e.clientY - grabbed.y) * VIEW.turnMouse);
    grabbed = { x: e.clientX, y: e.clientY };
  });
  for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, () => { grabbed = null; });
  canvas.addEventListener('wheel', (e) => {
    if (open) zoom = clamp(zoom + Math.sign(e.deltaY) * 0.06, ...VIEW.zoom);
  }, { passive: true });

  function turn(across, up) {
    goalYaw += across;
    tilt = clamp(tilt + up, ...VIEW.tilt);
    still = 0;
  }

  return {
    /** Shows a part off: tips the camera a little toward it. */
    look(slot) {
      peer = HIGH[slot] ?? 0;
      still = 0;
    },
    wake: () => { still = 0; },
    flip(next) {
      robot = next;
      match.showcase.turnInto(robot);
      flexIn = robot ? VIEW.flex + 1.7 : -1;
    },
    open(asRobot) {
      open = true;
      robot = asRobot;
      match.showcase.turnInto(robot, true);
    },
    close() {
      open = false;
      grabbed = null;
    },
    update(input, dt) {
      const { down } = input.keys;
      const keys = (down.has('KeyE') ? 1 : 0) - (down.has('KeyQ') ? 1 : 0);
      const across = input.look.x * VIEW.turnPad + keys * VIEW.turnKeys;
      const up = input.look.y * 1.6;
      if (across || up) turn(across * dt, -up * dt);
      still += dt;
      if (still > VIEW.idleAfter) goalYaw += VIEW.idle * dt;
      yaw += (goalYaw - yaw) * damp(12, dt);
      player.yaw = yaw;
      player.prev.yaw = yaw;
      match.look.yaw = yaw;
      if (flexIn > 0 && (flexIn -= dt) <= 0) player.marks.taunt = world.time;
      input.look.mouseX = 0;
      input.look.mouseY = 0;
    },
    /** Places the camera. Called once a frame while the garage is open. */
    frame(motion, dt) {
      const [far, high, look] = robot ? VIEW.robot : VIEW.car;
      const goal = { far, high, look, tilt, zoom, peer: robot ? 0 : peer };
      const k = damp(VIEW.follow, dt);
      for (const key in goal) now[key] += (goal[key] - now[key]) * k;
      const { x, z } = LOT.stand;
      const away = now.far * now.zoom * (VIEW.back[player.def.id] ?? 1);
      eye.set(x + 0.9, Math.max(0.5, now.high + now.tilt), z - away);
      camera.up.set(0, 1, 0);
      camera.position.copy(eye);
      camera.lookAt(x + VIEW.side * now.zoom, now.look - now.peer * 0.3, z);
      if (camera.fov !== VIEW.fov) {
        camera.fov = VIEW.fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      match.scenery.view.turn?.(yaw);
    },
  };
}
