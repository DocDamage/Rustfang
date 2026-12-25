// The falling tower on screen: cracks and sagging floors, then a groan, a lean, and storeys coming apart in the air.
import { Mesh, Quaternion, Vector3 } from 'three';
import { CAMERA } from '../../config/camera.js';
import { TOWER } from '../../config/ruin.js';
import { createRng } from '../../core/rng.js';
import { approach, clamp01, smooth } from '../../core/maths.js';
import { segmentBox } from '../../physics/queries.js';
import { createFadeMaterial } from '../fade-material.js';
import { cutStoreys } from './cut.js';
import { buildWreck } from './wreck-shape.js';

const WALLS = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };
const SQUASH = 0.28; // seconds a storey takes to come apart once it lands
const axis = new Vector3();
const lean = new Quaternion();
const flat = new Quaternion();
const yaw = new Quaternion();
const UP = new Vector3(0, 1, 0);
const pos = new Vector3();
const eyeIn = new Vector3();
const pointIn = new Vector3();

/**
 * `item` is the tower's entry among the buildings, and `others` that list, which the stump and wreck join.
 * `rootAt(x, z)` is the node that carries the block at a point.
 */
export function createTowerView({ rootAt, blockAt }, item, others, scars, atlas, solid) {
  const rng = createRng(616);
  const faded = createFadeMaterial(atlas);
  let tower = null;
  let storeys = [];
  let wrecks = [];
  let show = 1;
  let sagged = 0;
  let base = null;
  let cutting = null;
  const root = item.mesh.parent;
  const untouched = item.mesh.geometry.attributes.position.array.slice();
  const drop = () => sagged.from + (sagged.amount - sagged.from) * smooth(clamp01(sagged.time));

  /** Floors on the damaged side drop at the middle, so every ledge bends. */
  function sag(amount, side) {
    const { position } = item.mesh.geometry.attributes;
    base ??= position.array.slice();
    const { box: b } = tower;
    const [sx, sz] = WALLS[side];
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [base[i * 3], base[i * 3 + 1], base[i * 3 + 2]];
      const across = sx ? (z - b.z0) / (b.z1 - b.z0) : (x - b.x0) / (b.x1 - b.x0);
      const along = sx ? (x - b.x0) / (b.x1 - b.x0) : (z - b.z0) / (b.z1 - b.z0);
      const near = clamp01(sx + sz > 0 ? along : 1 - along);
      const drop = amount * near * near * Math.sin(clamp01(across) * Math.PI) * clamp01(y / 20);
      position.array[i * 3 + 1] = y - drop;
    }
    position.needsUpdate = true;
  }

  /** Cracks run over the most damaged side, and later round the corners. */
  function split(stage) {
    const { box: b, harm } = tower;
    const sides = Object.keys(WALLS).sort((p, q) => harm[q] - harm[p]);
    for (let i = 0; i < 5 + stage * 4; i++) {
      const side = i % 4 < 3 ? sides[0] : sides[1];
      const [nx, nz] = WALLS[side];
      const along = rng.range(0.12, 0.88);
      scars.add('crack', {
        x: nx ? (nx > 0 ? b.x1 : b.x0) : b.x0 + (b.x1 - b.x0) * along,
        z: nz ? (nz > 0 ? b.z1 : b.z0) : b.z0 + (b.z1 - b.z0) * along,
        y: rng.range(5, stage > 1 ? 38 : 22), nx, nz, size: rng.range(3, 4.5 + stage), roll: rng.range(-0.6, 0.6),
        group: item.group.id,
      });
    }
    return sides[0];
  }

  /** Cutting takes a while, so it is spread over the first moments of the groan, when nothing has moved much yet. */
  function* cut() {
    const { box, core } = tower;
    const each = (box.y1 - TOWER.stump) / TOWER.slices;
    const heights = Array.from({ length: TOWER.slices + 1 }, (_, i) => TOWER.stump + i * each);
    const pieces = yield* cutStoreys(item.mesh.geometry, heights, (i) => (i > TOWER.slices ? core : box),
      scars.copy(item.group.id));
    storeys = pieces.map(({ geometry, centre, box: b }, i) => {
      const mesh = new Mesh(geometry, solid);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.copy(centre);
      root.add(mesh);
      return { mesh, centre, i, box: b, tall: i > TOWER.slices ? core.y1 - box.y1 : each, from: new Vector3(),
        fromTurn: new Quaternion() };
    });
    scars.show(item.group.id, false);
    item.gone = true;
    item.mesh.visible = false;
    item.outline.visible = false;
    const [stump] = storeys;
    others.push({ bounds: [{ minX: box.x0, minY: 0, minZ: box.z0, maxX: box.x1, maxY: TOWER.stump, maxZ: box.z1 }],
      mesh: stump.mesh, show: 1, faded, solid, block: item.block, extra: true });
  }

  /** Puts every storey where the tower has tipped to. */
  function tip(angle, shiver) {
    const { frame } = tower.plan;
    axis.set(frame.dz, 0, -frame.dx);
    for (const s of storeys.slice(1)) {
      lean.setFromAxisAngle(axis, angle);
      pos.set(s.centre.x - frame.x, s.centre.y - frame.y, s.centre.z - frame.z).applyQuaternion(lean);
      s.mesh.position.set(frame.x + pos.x + rng.range(-shiver, shiver), frame.y + pos.y,
        frame.z + pos.z + rng.range(-shiver, shiver));
      s.mesh.quaternion.copy(lean);
    }
  }

  function scatter(time) {
    const { frame, pieces } = tower.plan;
    for (const p of pieces) {
      const s = storeys[p.i + 1];
      const u = Math.min(1, time / p.lands);
      const over = Math.max(0, time - p.lands) / SQUASH;
      s.mesh.visible = over < 1;
      flat.setFromAxisAngle(axis.set(frame.dz, 0, -frame.dx), Math.PI / 2);
      flat.premultiply(yaw.setFromAxisAngle(UP, (p.i % 2 ? 0.3 : -0.25)));
      s.mesh.quaternion.copy(s.fromTurn).slerp(flat, smooth(u));
      s.mesh.position.set(
        s.from.x + (frame.x + frame.dx * p.s - s.from.x) * u, s.from.y + (p.y + 3 - s.from.y) * u * u,
        s.from.z + (frame.z + frame.dz * p.s - s.from.z) * u);
      s.mesh.scale.setScalar(1 - over * 0.45);
      s.mesh.position.y -= over * 6;
    }
    if (tower.landed > 2) lieDown();
  }

  function lieDown() {
    if (wrecks.length) return;
    // It may lie across two blocks, which can go under one after the other.
    const parts = new Map();
    for (const kind of ['blocks', 'ramps']) {
      for (const b of tower.plan.wreck[kind]) {
        const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
        const block = blockAt(x, z);
        if (!parts.has(block)) parts.set(block, { node: rootAt(x, z), block, blocks: [], ramps: [] });
        parts.get(block)[kind].push(b);
      }
    }
    wrecks = [...parts.values()].map((plan) => {
      const mesh = new Mesh(buildWreck(plan, tower.box.style), solid);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      plan.node.add(mesh);
      return { bounds: plan.blocks.map((b) => ({ minX: b.x0, minY: b.y0, minZ: b.z0, maxX: b.x1, maxY: b.y1,
        maxZ: b.z1 })), mesh, show: 1, faded: createFadeMaterial(atlas), solid, block: plan.block, extra: true };
    });
    others.push(...wrecks);
  }

  /** True when a storey stands between the camera and something that must stay in sight. */
  function blocks(eye, points) {
    return storeys.slice(1).some((s) => {
      if (!s.mesh.visible) return false;
      s.mesh.updateMatrixWorld();
      eyeIn.copy(eye);
      s.mesh.worldToLocal(eyeIn);
      const [hx, hz] = [(s.box.x1 - s.box.x0) / 2, (s.box.z1 - s.box.z0) / 2];
      const room = { minX: -hx, maxX: hx, minY: -s.tall / 2, maxY: s.tall / 2, minZ: -hz, maxZ: hz };
      return points.some((p) => {
        s.mesh.worldToLocal(pointIn.copy(p)).sub(eyeIn);
        return segmentBox(room, eyeIn.x, eyeIn.y, eyeIn.z, pointIn.x, pointIn.y, pointIn.z, 0.1) <= 1;
      });
    });
  }

  return {
    /** Runs a change to the tower's walls as if its floors were still level. */
    steady(change) {
      if (base) item.mesh.geometry.attributes.position.array.set(base);
      change();
      if (!base) return;
      base = null;
      sag(drop(), sagged.side);
    },
    hurt(next) {
      tower = next;
      const side = split(tower.stage);
      if (tower.stage > 1) sagged = { amount: (tower.stage - 1) * 0.55, side, from: sagged.amount ?? 0, time: 0 };
    },
    groan(next) {
      tower = next;
      split(3);
      cutting = cut();
    },
    update(dt, eye, points) {
      if (sagged?.time < 1 && !storeys.length) {
        sagged.time += dt / 0.5;
        sag(drop(), sagged.side);
      }
      if (cutting && (tower.phase !== 'groan' ? [...cutting] : cutting.next().done)) cutting = null;
      if (!storeys.length || tower.phase === 'down') {
        for (const s of storeys.slice(1)) s.mesh.visible = false;
        return;
      }
      if (tower.phase === 'groan') tip(tower.angle, 0.05);
      else if (tower.phase === 'fall') tip(tower.angle, 0.03);
      else {
        if (tower.landed === 0 && tower.time < 0.05) {
          tip(tower.angle, 0);
          for (const s of storeys) {
            s.from.copy(s.mesh.position);
            s.fromTurn.copy(s.mesh.quaternion);
          }
        }
        scatter(tower.time);
      }
      show = approach(show, blocks(eye, points) ? CAMERA.fadeOpacity * 2 : 1, CAMERA.fadeRate * dt);
      faded.userData.show.value = show;
      for (const s of storeys.slice(1)) s.mesh.material = show < 1 ? faded : solid;
    },
    /** Stands the tower up again. */
    reset() {
      for (const s of storeys) {
        root.remove(s.mesh);
        s.mesh.geometry.dispose();
      }
      for (const { mesh } of wrecks) {
        mesh.parent.remove(mesh);
        mesh.geometry.dispose();
      }
      item.mesh.geometry.attributes.position.array.set(untouched);
      item.mesh.geometry.attributes.position.needsUpdate = true;
      storeys = [];
      cutting = null;
      wrecks = [];
      base = null;
      sagged = 0;
      show = 1;
      item.gone = false;
      item.mesh.visible = true;
    },
  };
}
