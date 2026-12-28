// What a ball game at a real diamond needs drawn over it: the strike zone, where the pitch is aimed, where a fly ball
// will come down, the runners nobody can see and a trail behind the ball.
import { BufferAttribute, BufferGeometry, CylinderGeometry, Group, LineBasicMaterial, LineLoop, Mesh,
  MeshBasicMaterial, RingGeometry, Line } from 'three';
import { ZONE } from '../play/baseball/pitching.js';

const TRAIL = 14;
const paint = (color, opacity) => new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false,
  depthTest: false });

export function diamondView({ frame, field, padOf }) {
  const root = new Group(), g = new BufferGeometry(), trail = new BufferGeometry(), s = Math.SQRT1_2 * field.base;
  const { half, low, high } = ZONE, bags = [[s, -s], [0, -2 * s], [-s, -s]];
  g.setAttribute('position', new BufferAttribute(new Float32Array([-half, low, 0, half, low, 0, half, high, 0, -half,
    high, 0]), 3));
  const zone = new LineLoop(g, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75,
    depthTest: false }));
  const aim = new Mesh(new RingGeometry(0.075, 0.105, 28), paint(0xffd23f, 0.95));
  const cross = new Mesh(new RingGeometry(0.05, 0.075, 24), paint(0xff5a36, 0.95));
  const drop = new Mesh(new RingGeometry(0.75, 1, 40).rotateX(-Math.PI / 2), paint(0xffd23f, 0.8));
  const tail = new Line(trail, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6,
    depthTest: false }));
  const ghosts = bags.map(([x, z]) => {
    const mesh = new Mesh(new CylinderGeometry(0.3, 0.42, 1.9, 14, 1, true), paint(0x9fdcff, 0.32));
    mesh.material.depthTest = true;
    mesh.position.set(x, frame.floor(x, z) + 0.95, z);
    return mesh;
  });
  const points = new Float32Array(TRAIL * 3);
  trail.setAttribute('position', new BufferAttribute(points, 3));
  tail.frustumCulled = false;
  root.add(zone, aim, cross, drop, tail, ...ghosts);
  for (const mesh of [zone, aim, cross]) mesh.renderOrder = 20;

  return { root, update(game, now) {
    const { phase, pitch, pitcher, ball, hit } = game, duel = phase === 'ready' || phase === 'pitch';
    zone.visible = phase === 'set' || duel;
    aim.visible = duel && !pitch?.sent && Boolean(padOf(pitcher));
    if (aim.visible) aim.position.set((pitch?.aim ?? game.aim).x, (pitch?.aim ?? game.aim).y, 0.02);
    // The spot it is heading for closes in as it comes, for whoever has to hit it.
    const u = pitch?.sent ? (now - pitch.sent) / pitch.time : 0;
    cross.visible = phase === 'pitch' && u > 0.22;
    if (cross.visible) {
      cross.position.set(pitch.at.x, pitch.at.y, 0.03);
      cross.scale.setScalar(1 + 3.2 * Math.max(0, 1 - u));
    }
    drop.visible = phase === 'live' && Boolean(hit?.air && hit.falls) && !game.gone;
    if (drop.visible) {
      const { x, z } = hit.falls;
      drop.position.set(x, frame.floor(x, z) + 0.08, z);
      drop.scale.setScalar(1 + 0.12 * Math.sin(now * 9));
    }
    ghosts.forEach((mesh, i) => { mesh.visible = game.ghosts.includes(i + 1); });
    const moving = !ball.holder && Math.hypot(ball.vx, ball.vy, ball.vz) > 6;
    tail.visible = moving;
    if (!moving || tail.hit !== hit) for (let i = 0; i < TRAIL; i++) points.set([ball.x, ball.y, ball.z], i * 3);
    else {
      points.copyWithin(3, 0, (TRAIL - 1) * 3);
      points.set([ball.x, ball.y, ball.z], 0);
    }
    tail.hit = moving ? hit : null;
    trail.attributes.position.needsUpdate = true;
  } };
}
