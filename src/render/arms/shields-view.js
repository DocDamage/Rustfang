// Energy shields: a cage of glowing plates in the fighter's own colour, bright for the moment it can throw shots back.
import { Color, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, AdditiveBlending, LineSegments,
  EdgesGeometry, LineBasicMaterial } from 'three';
import { SHIELD } from '../../config/evade.js';
import { CAR } from '../../core/fighter.js';

const WHITE = new Color(0xffffff);

export function createShieldsView(root) {
  const shape = new IcosahedronGeometry(1, 1);
  const edges = new EdgesGeometry(shape, 1);
  const items = [];

  function make() {
    const group = new Group();
    const skin = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide,
      blending: AdditiveBlending });
    const line = new LineBasicMaterial({ transparent: true });
    group.add(new Mesh(shape, skin), new LineSegments(edges, line));
    group.visible = false;
    root.add(group);
    return { group, skin, line };
  }

  return {
    update(views, now) {
      views.forEach((view, i) => {
        items[i] ??= make();
        const { group, skin, line } = items[i];
        const f = view.fighter;
        const age = now - f.shield.at;
        const left = f.shield.until - now;
        group.visible = f.alive && left > 0 && age >= 0;
        if (!group.visible) return;
        const { x, y, z, yaw } = view.motion;
        const car = f.form === CAR;
        const pop = Math.min(1, 0.6 + age * 7) * Math.min(1, left * 8 + 0.2);
        group.position.set(x, y + (car ? 0.9 : 2.1), z);
        group.scale.set((car ? 2.1 : 2.3) * pop, (car ? 1.9 : 3) * pop, (car ? 3.3 : 2.3) * pop);
        group.rotation.y = yaw + (car ? 0 : now * 2);
        const mirror = age < SHIELD.reflect;
        skin.color.setHex(f.def.signature);
        line.color.setHex(f.def.signature);
        if (mirror) {
          skin.color.lerp(WHITE, 0.7);
          line.color.lerp(WHITE, 0.8);
        }
        skin.opacity = mirror ? 0.6 : 0.24;
        line.opacity = mirror ? 1 : 0.8;
      });
      for (let i = views.length; i < items.length; i++) items[i].group.visible = false;
    },
  };
}
