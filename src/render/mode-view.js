// Objective marks use the same orange, ink and bone palette as the combat HUD.
import { Group, Mesh, MeshBasicMaterial, RingGeometry, SphereGeometry, CylinderGeometry } from 'three';
import { objectiveFor } from '../modes/objectives.js';
import { record } from '../modes/state.js';

export function markersFor(world, f) {
  const m = world.bout?.mode;
  if (!m) return [];
  const objective = m.rules.objective;
  const goal = objectiveFor(world, f);
  if (m.boss?.state === 'windup') {
    const b=m.boss;
    if (b.spec.shape==='circle') return [{...b.origin,radius:b.spec.range,color:0xff3344}];
    const dx=b.mark.x-b.origin.x,dz=b.mark.z-b.origin.z,d=Math.max(1,Math.hypot(dx,dz));
    return Array.from({length:8},(_,i)=>({...b.origin,x:b.origin.x+dx/d*b.spec.range*i/8,
      z:b.origin.z+dz/d*b.spec.range*i/8,radius:4+b.phase,color:0xff3344}));
  }
  if (objective === 'ball') return [
    ...m.cores.map((c, i) => ({ ...c.home, radius: 8, color: i ? 0x1f86ff : 0xff7a1a })),
    { ...m.ball, ball: true, color: 0xfff0cc },
  ];
  if (objective === 'core') return m.cores.map((c, i) => ({
    ...(c.carrier?.body ?? c.dropped ?? c.home), radius: 5, color: i ? 0x1f86ff : 0xff7a1a,
  }));
  if (objective === 'ring') return [{ ...m.center,
    radius: Math.max(14, m.ring - (m.rules.shrink ? m.elapsed * 0.65 : 0)), color: 0xff3f9e }];
  if (objective === 'territory') return m.zones.slice(0, m.rules.id === 'king' ? 1 : 3)
    .map(z => ({ ...z, radius: 12, color: z.owner === null ? 0xffe6cf
      : z.owner === record(world, f).team ? 0xff7a1a : 0x1f86ff }));
  if (objective === 'convoy') {
    const p = objectiveFor(world, m.convoy);
    return p ? [{ ...p, radius: 9, color: 0xff7a1a }] : [];
  }
  if (['salvage', 'extraction'].includes(objective)) return [
    ...m.caches.filter(c => c.cooldown <= m.elapsed).map(c => ({ ...c, radius: 5, color: 0xf5c518 })),
    { ...m.center, radius: 10, color: 0xff7a1a },
  ];
  return goal ? [{ ...goal, radius: goal.width ?? 9, color: 0xff7a1a }] : [];
}
export function createModeView(scene, world) {
  const root = new Group();
  scene.add(root);
  const ring = new RingGeometry(0.95, 1.05, 64);
  ring.rotateX(-Math.PI / 2);
  const ball = new SphereGeometry(2, 18, 12);
  const beacon = new CylinderGeometry(0.16, 0.35, 7, 6);
  const pool = Array.from({ length: 12 }, () => {
    const g = new Group(), mat = new MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.85 });
    const mark = new Mesh(ring, mat), pillar = new Mesh(beacon, mat), orb = new Mesh(ball, mat);
    pillar.position.y = 3.5;
    orb.position.y = 2;
    g.add(mark, pillar, orb); root.add(g);
    return { g, mark, pillar, orb, mat };
  });
  return {
    update() {
      const points = markersFor(world, world.hero);
      pool.forEach(({ g, mark, pillar, orb, mat }, i) => {
        const p = points[i];
        g.visible = Boolean(p);
        if (!p) return;
        g.position.set(p.x, p.y + 0.12, p.z);
        mat.color.setHex(p.color);
        mark.visible = !p.ball;
        mark.scale.setScalar(p.radius ?? 4);
        pillar.visible = !p.ball && (p.radius ?? 0) < 20;
        orb.visible = Boolean(p.ball);
      });
    },
  };
}
