// Exhaust flames: side pipes under boost, forearm jets behind every big punch, and blasts of dusty air. Each is redrawn
// a dozen times a second with a different ragged end.
import { BackSide, BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { EFFECTS } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { damp } from '../core/maths.js';
import { createRng } from '../core/rng.js';
import { inked } from '../render/ink/shared.js';

const LENGTH = 1.5;
const SIDES = 9;
const RINGS = [[0, 0.2], [0.3, 0.27], [0.62, 0.17]]; // how far along, how wide
const stretch = new Matrix4();
const offset = new Vector3();

/** A tapering tube whose end is torn into points. */
function flameShape(rng) {
  const [position, index] = [[], []];
  const lean = [rng.range(-0.06, 0.06), rng.range(-0.06, 0.06)];
  RINGS.forEach(([along, wide], ring) => {
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2;
      const r = wide * rng.range(0.85, 1.15);
      position.push(Math.cos(a) * r + lean[0] * ring, Math.sin(a) * r + lean[1] * ring, along * LENGTH);
      if (ring === 0) continue;
      const [a0, b0] = [(ring - 1) * SIDES + i, (ring - 1) * SIDES + (i + 1) % SIDES];
      index.push(a0, b0, a0 + SIDES, b0, b0 + SIDES, a0 + SIDES);
    }
  });
  const last = (RINGS.length - 1) * SIDES;
  for (let i = 0; i < SIDES; i++) {
    const a = ((i + 0.5) / SIDES) * Math.PI * 2;
    const r = rng.range(0.02, 0.1);
    position.push(Math.cos(a) * r + lean[0] * 4, Math.sin(a) * r + lean[1] * 4, rng.range(0.72, 1.15) * LENGTH);
    index.push(last + i, last + (i + 1) % SIDES, last + SIDES + i);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geo.setIndex(index);
  return geo;
}

export function createFlames(scene) {
  const rng = createRng(6);
  const shapes = Array.from({ length: 4 }, () => flameShape(rng));
  const look = (color, extra = {}) => inked(new MeshBasicMaterial({ color, ...extra }), { mark: MARK.effects });
  const outer = look(EFFECTS.flame, { side: BackSide });
  const inner = look(EFFECTS.flameCore);
  const gust = look(EFFECTS.dust, { side: BackSide });
  const gustCore = look(EFFECTS.wisp);
  const group = new Group();
  scene.add(group);
  const burner = (jet, owner) => {
    const big = new Mesh(shapes[0], jet.air ? gust : outer);
    const core = new Mesh(shapes[1], jet.air ? gustCore : inner);
    for (const mesh of [big, core]) {
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      mesh.visible = false;
      group.add(mesh);
    }
    return { jet, owner, big, core, heat: 0 };
  };
  let items = [];

  return {
    /** Attaches the shared flame meshes to each visible machine's nozzles. */
    follow(views) {
      group.clear();
      items = views.flatMap(({jets,group:owner}) => jets.map(jet => burner(jet, owner)));
    },
    update(dt, now) {
      const frame = Math.floor(now / EFFECTS.hold.flame);
      items.forEach((item, i) => {
        // Nozzle effects are drawn separately from the machine and have to follow its visibility.
        if(!item.owner.visible||item.owner.parent!==scene){
          item.heat = 0;
          item.big.visible = item.core.visible = false;
          return;
        }
        item.heat += (item.jet.power - item.heat) * damp(item.jet.power > item.heat ? 45 : 14, dt);
        const lit = item.heat > 0.06;
        item.big.visible = lit;
        item.core.visible = lit;
        if (!lit) return;
        const turn = frame + i * 3;
        item.big.geometry = shapes[turn % 4];
        item.core.geometry = shapes[(turn + 2) % 4];
        const long = item.heat * (0.84 + 0.16 * (turn % 3));
        const wide = Math.min(1.15, 0.45 + item.heat * 0.5);
        offset.set(0, 0, 0.1);
        item.big.matrix.copy(item.jet.matrix).multiply(stretch.makeTranslation(offset));
        item.big.matrix.multiply(stretch.makeScale(wide, wide, long));
        item.core.matrix.copy(item.big.matrix).multiply(stretch.makeScale(0.55, 0.55, 0.62));
        item.big.matrixWorldNeedsUpdate = true;
        item.core.matrixWorldNeedsUpdate = true;
      });
    },
  };
}
