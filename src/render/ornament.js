// The little brass crown rides on the roof until the panels unfold.
import { ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';

const brass = new MeshStandardMaterial({ color: 0xffad23, roughness: 0.35, metalness: 0.2 });
const ring = new CylinderGeometry(0.39, 0.32, 0.22, 10);
const spike = new ConeGeometry(0.17, 0.44, 4);
export function ornament(parts, group) {
  let crown;
  const height = Math.max(...parts.map((part) => part.car.p[1]));
  const seat = new Vector3(0, height, 0);
  return (base, enabled) => {
    if (enabled && !crown) {
      crown = new Group();
      const mount = new Mesh(ring, brass);
      crown.add(mount);
      for (let i = 0; i < 6; i++) {
        const tip = new Mesh(spike, brass);
        const angle = Math.PI * i / 3;
        tip.position.set(Math.cos(angle) * 0.3, 0.25, Math.sin(angle) * 0.3);
        crown.add(tip);
      }
      group.add(crown);
    }
    if (!crown) return;
    crown.visible = Boolean(enabled);
    if (!enabled) return;
    crown.position.copy(seat).applyMatrix4(base);
    crown.quaternion.setFromRotationMatrix(base);
  };
}
