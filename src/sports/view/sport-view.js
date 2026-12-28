// Draws a ball game round the athletes: its field, the ball, a ring under everyone's feet and the camera.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Quaternion, RingGeometry,
  Vector3 } from 'three';
import { clamp, damp, lerp } from '../../core/maths.js';
import { COMMON, SPORTS } from '../book.js';
import { framesOf } from '../frames.js';
import { gear } from '../gear.js';
import { signatureOf } from '../signature/index.js';
import { courtView } from './court-view.js';
import { diamondView } from './diamond-view.js';
import { gridironView } from './gridiron-view.js';

const FIELDS = { basketball: courtView, football: gridironView, baseball: diamondView };
export const TEAM = [0xff7a1a, 0x1f9bff];
const Z = new Vector3(0, 0, 1);

export function createSportView(scene, world, cast, camera) {
  const root = new Group(), stage = new Group(), balls = {}, rings = [], look = new Vector3(), focus = new Vector3();
  const at = new Vector3(), off = new Vector3(), drawn = new Vector3(), way = new Vector3(), spin = new Quaternion(),
    turn = new Quaternion();
  let sport = null, field = null, source = null, fresh = true, cut = false, unmade = [];
  root.visible = false;
  root.add(stage); // what belongs to the field stands in the field's own metres
  scene.add(root);
  const flat = new RingGeometry(0.46, 0.56, 40).rotateX(-Math.PI / 2);
  const arrow = new BufferGeometry();
  arrow.setAttribute('position', new BufferAttribute(new Float32Array([-0.2, 0, 0.62, 0.2, 0, 0.62, 0, 0, 0.92]), 3));
  for (let i = 0; i < 6; i++) {
    const material = new MeshBasicMaterial({ color: TEAM[i % 2], transparent: true, opacity: 0.8, depthWrite: false });
    const mark = new Mesh(flat, material), point = new Mesh(arrow, material);
    mark.add(point);
    root.add(mark);
    rings.push({ mark, point, material });
  }

  function open() {
    sport = world.sport;
    source = null;
    fresh = true;
    if (field) {
      stage.remove(field.root);
      field.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    field = null;
    root.visible = Boolean(sport);
    for (const mesh of Object.values(balls)) mesh.visible = false;
    if (!sport) return;
    const { kind, frame } = sport;
    if (!balls[kind]) root.add(balls[kind] = gear(kind));
    stage.position.set(frame.x, frame.y, frame.z);
    face(frame.yaw);
    field = FIELDS[kind](sport);
    stage.add(field.root);
    const own = sport.men.flatMap(({ f }) => Object.values(signatureOf(f.def.id, f.def.alt)));
    unmade = [...COMMON, ...SPORTS[kind].clips, ...own];
  }

  /** Makes a few moves ready each frame during the introduction, so none holds up play the first time it is seen. */
  function prepare() {
    for (const until = performance.now() + 2; unmade.length && performance.now() < until;) framesOf(unmade.pop());
  }

  /** The field may turn round between plays, and the camera goes with it at once. */
  function face(yaw) {
    stage.rotation.y = yaw;
    stage.updateMatrixWorld(true);
    cut = true;
  }

  /** The ball is wherever the hands holding it are drawn, or on its way between two of those places. */
  function drawBall(alpha, dt) {
    const { ball } = sport.game, mesh = balls[sport.kind], { holder } = ball;
    const rig = holder && cast.viewOf(holder.f)?.driverRig, held = rig?.actor?.seen ? rig : null;
    at.set(lerp(ball.px ?? ball.x, ball.x, alpha), lerp(ball.py ?? ball.y, ball.y, alpha), lerp(ball.pz ?? ball.z,
      ball.z, alpha));
    if (held) {
      held.root.localToWorld(at.copy(held.actor.ball.at));
      turn.copy(held.root.quaternion).multiply(held.actor.ball.q);
    } else {
      stage.localToWorld(at);
      const speed = Math.hypot(ball.vx, ball.vz);
      if (ball.spec.long && speed + Math.abs(ball.vy) > 0.6) {
        way.set(ball.vx, ball.vy, ball.vz).normalize();
        turn.setFromUnitVectors(Z, way).multiply(spin.setFromAxisAngle(Z, ball.spin * 3));
      } else if (speed > 0.05) {
        way.set(ball.vz, 0, -ball.vx).normalize();
        turn.setFromAxisAngle(way, ball.spin);
      }
      if (ball.upright) turn.setFromAxisAngle(way.set(1, 0, 0), -Math.PI / 2);
      else if (speed > 0.05) turn.premultiply(stage.quaternion);
    }
    const from = held ? holder : 'air';
    if (from !== source) {
      off.copy(drawn).sub(at);
      if (fresh || off.length() > 2.2) off.set(0, 0, 0);
      source = from;
    }
    off.multiplyScalar(1 - damp(13, dt));
    drawn.copy(at).add(off);
    mesh.position.copy(drawn);
    mesh.quaternion.copy(turn);
    mesh.visible = !ball.hidden;
    fresh = false;
  }

  function drawRings(now) {
    for (const [i, { mark, point, material }] of rings.entries()) {
      const man = sport.men[i], view = man && cast.viewOf(man.f);
      mark.visible = Boolean(view) && !man.off;
      if (!mark.visible) continue;
      const { x, y, z, yaw } = view.motion, mine = sport.controlled[man.team] === man && sport.human(man.team);
      mark.position.set(x, y + 0.03, z);
      mark.rotation.y = yaw;
      mark.scale.setScalar(mine ? 1.25 + Math.sin(now * 6) * 0.04 : 0.86);
      point.visible = mine;
      material.opacity = mine ? 0.95 : 0.42;
      material.color.setHex(mine ? (man.team ? 0x8fd0ff : 0xffd23f) : TEAM[man.team]);
    }
  }

  return {
    focus,
    get on() { return Boolean(sport); },
    update(alpha, dt, now) {
      if (world.sport !== sport) open();
      if (unmade.length) prepare();
      if (!sport) return;
      if (stage.rotation.y !== sport.frame.yaw) {
        face(sport.frame.yaw);
        fresh = true;
      }
      drawBall(alpha, dt);
      drawRings(now);
      field.update?.(sport.game, now, dt, cast);
    },
    /** Follows play the way a broadcast does, from the game's own idea of where to stand. */
    shoot(dt, options = {}) {
      const shot = sport.game.camera(), jump = shot.cut || cut, k = jump ? 1 : damp(shot.quick ?? 3.2, dt);
      const back = clamp(1.6 / Math.max(0.6, camera.aspect), 0.94, 1.9) * (options.cameraDistance ?? 1);
      way.set(shot.x - shot.lookX, shot.y - shot.lookY, shot.z - shot.lookZ).multiplyScalar(back)
        .applyQuaternion(stage.quaternion);
      stage.localToWorld(at.set(shot.lookX, shot.lookY, shot.lookZ));
      if (look.distanceTo(at) > 60 || jump) look.copy(at);
      look.lerp(at, k);
      way.add(look);
      if (camera.position.distanceTo(way) > 40 || jump) camera.position.copy(way);
      camera.position.lerp(way, k);
      camera.up.set(0, 1, 0);
      camera.lookAt(look);
      if (Math.abs(camera.fov - shot.fov) > 0.05) {
        camera.fov = lerp(camera.fov, shot.fov, jump ? 1 : damp(4, dt));
        camera.updateProjectionMatrix();
      }
      focus.copy(look);
      cut = false;
    },
  };
}
