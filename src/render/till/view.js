import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry, DoubleSide } from 'three';
import { kit, joint, BLACK, IRON, RED, GOLD, LAMP, COOL, Q, PI } from './foundry.js';
import { giant, leg, wheel } from './fair.js';
import { locomotive } from './express.js';

function rail(parent) {
  const k = kit(parent);
  const pitch = -Math.atan2(6, 14);
  k.box(RED, 0, 2.8, -12, 8, 0.45, 15.24, pitch);
  k.box(IRON, 0, 5.73, -3.5, 8, 0.56, 3);
  for (let i = 0; i <= 14; i++) {
    const y = (i / 14) * 6;
    k.box(BLACK, 0, y - 0.02, i - 19, 8.25, 0.24, 0.34, pitch);
    for (const d of [-1, 1]) {
      k.ball(LAMP, d * 3.95, y + 0.1, i - 19, 0.17);
      k.box(GOLD, d * 2.56, y + 0.12, i - 19, 0.18, 0.15, 1.14, pitch);
      if (!(i % 3) && i) k.box(IRON, d * 3.3, y / 2, i - 19, 0.29, y, 0.29);
    }
  }
  return k.bake();
}

function gondola(parent) {
  const k = kit(parent);
  k.drum(BLACK, 0, -2.06, 0, 2.9, 2.42, 3.75);
  k.drum(LAMP, 0, -1.77, 0, 2.89, 2.83, 2.11);
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6;
    k.box(GOLD, 2.88 * Math.sin(a), -1.77, 2.88 * Math.cos(a), 0.24, 2.94, 0.24);
    if (i % 2) {
      const x = 2.92 * Math.sin(a + 0.22), z = 2.92 * Math.cos(a + 0.22);
      k.ball(BLACK, x, -1.58, z, 0.41);
      k.ball(BLACK, x, -2.52, z, 0.62, 0.81, 0.55);
      k.rod(BLACK, [x, -2.35, z], [x + 0.61, -1.13, z], 0.15);
    }
  }
  k.drum(RED, 0, -0.37, 0, 3.43, 2.89, 0.72);
  k.ring(GOLD, 0, 0, 0, 3.32, 0.13, Q);
  return k.bake();
}

function marquee(parent, shape, color) {
  const mesh = new Mesh(shape, new MeshBasicMaterial({ color, side: DoubleSide, depthWrite: false,
    transparent: true, opacity: 0.79 }));
  parent.add(mesh);
  return mesh;
}

function light(parent) {
  const k = kit(parent);
  k.ball(LAMP, 0, 0, 0, 1.21);
  k.ring(GOLD, 0, 0, 0, 1.52, 0.19);
  k.ring(COOL, 0, 0, 0, 1.85, 0.055);
  return k.bake();
}

// Keep the driver's chosen heading. Set the eye farther back so the feet and the crown share the frame.
function frame(camera, hero, e, clock) {
  const { x, y, z } = hero;
  const back = e.phase === 0 ? 15 : 13;
  const height = e.phase === 0 ? 5 : e.phase === 1 ? 7.4 : 6.1;
  let a = Math.atan2(x - camera.position.x, z - camera.position.z);
  const intro = clock !== null;
  if (intro) a = -0.25 * Math.max(0, 1 - clock / 2);
  const reach = back + (intro ? 7 : 0);
  const dx = Math.sin(a), dz = Math.cos(a);
  camera.position.set(x - dx * reach, y + height, z - dz * reach);
  const up = e.phase === 0 ? (intro ? 11.6 : 6.7) : 3.1;
  camera.lookAt(x + dx * 11, y + up, z + dz * 11);
  camera.updateMatrixWorld();
}

export function makeView(root) {
  const man = joint(root, 0, 0, 9);
  man.rotation.y = PI;
  const { body, arms, faces } = giant(man);
  const halo = wheel(root);
  const feet = [leg(man, 1), leg(man, -1)];
  const train = locomotive(root);
  const carriage = new Group();
  root.add(carriage);
  rail(carriage);
  const seats = Array.from({ length: 6 }, () => gondola(carriage));
  const lamp = light(root);
  const disk = marquee(root, new RingGeometry(6.6, 7, 44), 0xff3927);
  const lane = marquee(root, new PlaneGeometry(1, 1), 0xff4326);
  const focus = marquee(root, new RingGeometry(2.92, 3.12, 44), COOL);
  const guard = marquee(root, new RingGeometry(2.6, 2.8, 44), GOLD);
  for (const m of [disk, lane, guard, focus]) m.rotation.x = -Q;
  let previous = -1;
  let start = 0;
  let lastTrain = null;
  return (world, e, dt, stage, cast) => {
    const { boss, phase, elapsed: t, state: s } = e;
    const b = boss.body;
    if (previous !== phase) {
      previous = phase;
      start = world.time;
      stage.conditions('last_ride');
    }
    const age = world.time - start;
    const intro = world.bout.phase === 'countdown' ? world.bout.clock : null;
    if (phase < 3) cast.viewOf(boss).group.visible = false;
    man.visible = phase < 2;
    man.position.z = phase ? 24 : 9;
    body.position.y = phase ? 10.7 : 18.6 - Math.max(0, 1 - (intro ?? 2) / 1.9) * 11;
    body.rotation.x = phase ? 0.28 : Math.sin(t * 1.25) * 0.025;
    faces.forEach((head, i) => {
      head.visible = i === phase;
      head.rotation.set(0.23, 0.13 * Math.sin(t), 0.067);
    });
    arms[0].rotation.x = -0.22 - (s.sweep ? (s.lift || 0) : 0);
    arms[1].rotation.x = -1.05 + 0.09 * Math.sin(t * 2);
    feet.forEach((foot, i) => {
      foot.visible = !phase || i === 0;
      foot.position.y = !phase && !s.sweep && i !== s.broken ? s.lift * 3.1 : 0;
    });
    halo.node.visible = phase !== 2;
    halo.node.position.set(phase === 3 ? 19 : 0, [20, 16, 0, 3][phase], [14, 29, 0, 30][phase]);
    halo.node.rotation.x = phase === 3 ? 0.87 : 0;
    halo.turn(-world.time * (phase === 3 ? 0.014 : 0.1));
    carriage.visible = phase === 1;
    if (phase === 1) seats.forEach((seat, i) => {
      const p = s.posts[i];
      const a = s.toss?.i === i ? s.toss : null;
      seat.visible = Boolean(a) || !s.spent.has(i);
      seat.rotation.z = a ? 2 * PI * a.progress : 0;
      if (a) seat.position.set(a.x, a.y, a.z);
      else seat.position.set(p.cx, p.maxY, p.cz);
    });
    train.node.visible = phase >= 2;
    if (phase === 2) {
      train.update(s, t);
      lastTrain = s;
    } else if (phase === 3) {
      if (lastTrain) train.update(lastTrain, t);
      train.node.position.set(-16, -Math.min(6, age * 2), 23);
      train.node.rotation.z = -0.39;
    }
    guard.visible = Boolean(s.parry);
    guard.position.set(b.x, b.y + 0.12, b.z);
    lamp.visible = focus.visible = phase < 3;
    lamp.position.set(b.x, [5.83, b.y + 1.6, 9.38][phase] ?? 0, phase === 0 ? 5.57 : b.z);
    lamp.scale.setScalar(0.91 + 0.08 * Math.sin(t * 8));
    lamp.quaternion.copy(stage.camera.quaternion);
    focus.position.set(b.x, phase === 1 ? b.y + 0.15 : 0.12, b.z);
    disk.visible = Boolean(s.warning && !phase && !s.sweep);
    lane.visible = Boolean(s.warning && (phase || s.sweep));
    if (s.warning) {
      disk.position.set(s.x, 0.14, s.z);
      lane.position.set(phase === 2 ? s.x + 12 * Math.cos(s.angle) : s.x, phase === 1 ? 7.6 : 0.15,
        phase === 2 ? s.z + 12 * Math.sin(s.angle) : s.z ?? 4);
      lane.rotation.order = 'YXZ';
      lane.rotation.y = phase === 2 ? -s.angle : 0;
      lane.scale.set(phase === 1 ? 6.6 : phase === 2 ? 22 : 66, phase === 1 ? 66 : phase === 2 ? 10 : 8, 1);
      lane.material.opacity = 0.48 + 0.14 * Math.cos(t * 22);
    }
    if (phase < 3) frame(stage.camera, world.hero.body, e, intro);
  };
}
