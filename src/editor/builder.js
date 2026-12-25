// The arena editor: joins the layout being edited, the free camera, the mouse, keys, controller and panels.
import { BUILD } from '../config/build.js';
import { createEdit, START } from '../arena/edit.js';
import { KINDS } from '../arena/pieces.js';
import { arenaPlan } from '../core/places.js';
import { createBuildCamera, crossLevel } from './build-camera.js';
import { readBuildKeys } from './build-keys.js';
import { createBuildPanel } from './build-panel.js';
import { createBuildPointer } from './build-pointer.js';
import { createBuildView } from './build-view.js';
import { pieceAt } from './picking.js';

const TURN = 15;
const FINE_TURN = 5;

/** `ask` is what the editor needs from the game: first() -> layout, test(), menu() and save() -> text. */
export function createBuilder(canvas, stage, match, input, ask) {
  const edit = createEdit(ask.first());
  const camera = createBuildCamera(stage.camera);
  const view = createBuildView(stage.scene);
  const mouse = { x: 0, y: 0, over: false };
  const grip = { on: false, moved: false, y: 0, dx: 0, dz: 0 };
  let plan = null;
  let drawn = -1;
  let snapping = true;
  let clock = 0;

  const snap = (key, v) => {
    const step = snapping ? 1 : 0.1;
    if (key === 'r') return Math.round(v / (snapping ? TURN : 1)) * (snapping ? TURN : 1);
    return Math.round(v / step) * step;
  };
  /** Where new and carried pieces go: under the mouse, or the middle of the screen for a controller. */
  const aim = () => (input.device === 'pad' ? camera.ray(0, 0) : camera.ray(mouse.x, mouse.y));
  const put = (spot) => spot && edit.set({ x: snap('x', spot.x - grip.dx), z: snap('z', spot.z - grip.dz) });

  function letGo() {
    edit.holding = false;
    grip.on = false;
  }

  function takeUp(k) {
    if (edit.holding) edit.cancel();
    letGo();
    if (edit.full) {
      panel.say('This arena is full. Delete a piece to make room.');
      return;
    }
    edit.mark();
    const at = crossLevel(camera.ray(0, 0), 0) ?? camera.goal;
    const facing = Math.round((camera.goal.yaw * 180) / Math.PI / TURN) * TURN;
    edit.add(k, snap('x', at.x), 0, snap('z', at.z), facing);
    Object.assign(grip, { y: 0, dx: 0, dz: 0 });
    edit.holding = true;
  }

  const act = {
    snap,
    choose(k) {
      mouse.over = false;
      takeUp(k);
    },
    nextKind() {
      const now = edit.holding ? KINDS.indexOf(edit.piece.k) : -1;
      takeUp(KINDS[(now + 1) % KINDS.length]);
    },
    grab() {
      if (edit.holding) {
        letGo();
        return;
      }
      const { picked, y } = pieceAt(plan, aim());
      edit.picked = picked;
      if (picked === -1) return;
      edit.mark();
      hold(aim(), y);
      edit.holding = true;
    },
    back() {
      if (edit.holding) edit.cancel();
      else if (edit.picked === -1) ask.menu();
      edit.picked = -1;
      letGo();
    },
    turnLeft: () => edit.nudge('r', snapping ? TURN : FINE_TURN, clock),
    turnRight: () => edit.nudge('r', snapping ? -TURN : -FINE_TURN, clock),
    raise: () => edit.nudge('y', snapping ? 1 : 0.25, clock),
    lower: () => edit.nudge('y', snapping ? -1 : -0.25, clock),
    copy() {
      letGo();
      if (!edit.piece) return;
      if (!edit.copy()) {
        panel.say('This arena is full. Delete a piece to make room.');
        return;
      }
      // With a controller the copy goes straight into the hand; with a mouse it is there to be dragged.
      if (input.device !== 'pad') return;
      hold(aim(), edit.piece.y);
      edit.holding = true;
    },
    remove() {
      letGo();
      edit.remove();
    },
    undo() {
      letGo();
      edit.undo();
    },
    redo() {
      letGo();
      edit.redo();
    },
    grid() { snapping = !snapping; },
    save: () => panel.say(ask.save()),
    test: () => ask.test(),
    menu: () => ask.menu(),
  };
  const panel = createBuildPanel(input, edit, act);

  /** Remembers where on the thing it was taken, so it does not jump to the pointer. */
  function hold(line, y) {
    const at = crossLevel(line, y);
    const { thing } = edit;
    Object.assign(grip, { on: true, moved: false, y, dx: at ? at.x - thing.x : 0, dz: at ? at.z - thing.z : 0 });
  }

  const pointer = createBuildPointer(canvas, {
    hover(x, y) {
      Object.assign(mouse, { x, y, over: true });
    },
    press(x, y, again) {
      document.activeElement?.blur?.();
      if (edit.holding) {
        const { k, r } = edit.piece ?? {};
        letGo();
        if (again && k) {
          takeUp(k);
          edit.set({ r });
        }
        return true;
      }
      const line = camera.ray(x, y);
      const { picked, y: height } = pieceAt(plan, line);
      edit.picked = picked;
      if (picked !== -1) hold(line, height);
      return picked !== -1;
    },
    drag(x, y) {
      if (!grip.on || edit.holding) return;
      if (!grip.moved) edit.mark();
      grip.moved = true;
      put(crossLevel(camera.ray(x, y), grip.y));
    },
    drop: () => { if (!edit.holding) grip.on = false; },
    slide(dx, dy) {
      const metres = (2 * camera.now.distance * Math.tan((BUILD.fov * Math.PI) / 360)) / canvas.clientHeight;
      camera.slide(-dx * metres, (dy * metres) / Math.max(0.35, Math.sin(camera.now.pitch)));
    },
    turn: (dx, dy) => camera.turn(-dx * BUILD.turnMouse, dy * BUILD.turnMouse),
    zoom: (steps) => camera.zoom(BUILD.zoomWheel ** steps),
  });

  function redraw() {
    drawn = edit.version;
    plan = arenaPlan(edit.layout);
    match.go(plan, true);
  }

  return {
    root: panel.root, edit, camera, act,
    get plan() { return plan; },
    open() {
      const [x, z, r] = edit.layout.spawn;
      if (!plan) camera.lookAt(x * 0.6, z * 0.6, (r * Math.PI) / 180);
      redraw();
      view.show(true);
      pointer.use(true);
      panel.root.classList.add('open');
      input.menu.arrowsOnly = true;
    },
    close() {
      if (edit.holding) edit.cancel();
      letGo();
      redraw();
      view.show(false);
      pointer.use(false);
      panel.root.classList.remove('open');
      input.menu.arrowsOnly = false;
    },
    /** Reads the controls. Runs once a frame while building. */
    update(dt) {
      clock += dt;
      readBuildKeys(input, camera, act, dt);
      panel.update(clock);
      if (edit.holding && (input.device === 'pad' || mouse.over)) put(crossLevel(aim(), grip.y));
    },
    draw(dt) {
      if (drawn !== edit.version) redraw();
      camera.update(dt);
      const { piece, picked } = edit;
      const spot = input.device === 'pad' ? crossLevel(camera.ray(0, 0), 0) : null;
      const index = plan.parts.findIndex((part) => part.group === picked);
      const part = plan.parts[index] ?? null;
      const mesh = part && match.scenery.view.meshOf(index);
      view.update(edit.layout, edit.thing, part, mesh, spot);
      match.drawEmpty(dt, camera.now);
      panel.refresh(edit.holding && picked !== START ? piece?.k ?? '' : '', snapping);
    },
  };
}
