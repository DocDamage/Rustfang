// Contestant rigs have their own geometry, joints, markings and held gear.
import { Group, Mesh } from 'three';
import { buildPieces } from '../shapes.js';
import { CONTESTANT_MODELS } from './contestant-models.js';
import { CONTESTANT_WEAPON_MODELS } from './contestant-gear.js';

const gearColors = {
  white: { hex: 0xf5ded5, shine: 0.45 },
  shade: { hex: 0x9895a2, shine: 0.35 },
  shoe: { hex: 0x31303a, shine: 0.08 },
};

export function createContestantFigures(root, material, skins) {
  const rigs = new Map();
  const gear = new Map();

  function piece(parent, pieces, palette) {
    const mesh = new Mesh(buildPieces(pieces, palette, skins.layerOf), material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function join(parent, x, y, z) {
    const pivot = new Group();
    pivot.position.set(x, y, z);
    parent.add(pivot);
    return pivot;
  }

  function build(id) {
    const model = CONTESTANT_MODELS[id];
    const { palette } = model;
    const base = new Group();
    base.name = id === 'mara' ? 'Mara Velez' : 'Luz Navarro';
    base.scale.x = id === 'mara' ? 1.09 : 0.96;
    root.add(base);
    const hips = join(base, 0, 0.89, 0);
    piece(hips, model.torso, palette);
    const tails = join(hips, 0, 0.065, 0);
    piece(tails, model.tails, palette);
    const collar = join(hips, 0, 0.604, 0);
    piece(collar, model.neck, palette);
    const head = join(collar, 0, 0.049, 0);
    piece(head, model.head, palette);
    const sides = [-1, 1].map((side, i) => {
      const shoulder = join(hips, side * (id === 'mara' ? 0.304 : 0.279), 0.523, 0);
      piece(shoulder, model.arms[i], palette);
      const elbow = join(shoulder, 0, -0.267, 0);
      piece(elbow, model.forearms[i], palette);
      const hand = join(elbow, 0, -0.239, 0);
      const glove = piece(hand, model.hands[i], palette);
      glove.geometry.computeBoundingBox();
      const face = glove.geometry.boundingBox.max.z;
      const leg = join(base, side * 0.106, 0.89, 0);
      piece(leg, model.legs[i], palette);
      const knee = join(leg, 0, -0.441, 0);
      piece(knee, model.shins[i], palette);
      return { side, shoulder, elbow, hand, face, leg, knee };
    });
    const rig = { base, hips, head, tails, sides, held: null, slot: null };
    rigs.set(id, rig);
    return rig;
  }

  function equip(rig, tool) {
    if (rig.slot === (tool?.key ?? null)) return;
    if (rig.held) {
      rig.held.removeFromParent();
      rig.held = null;
    }
    rig.slot = tool?.key ?? null;
    if (!tool) return;
    if (!gear.has(tool.key)) {
      const geometry = buildPieces(CONTESTANT_WEAPON_MODELS[tool.key], gearColors, skins.layerOf);
      const tint = material.clone();
      tint.onBeforeCompile = material.onBeforeCompile;
      tint.customProgramCacheKey = material.customProgramCacheKey;
      tint.color.setHex(tool.color);
      gear.set(tool.key, { geometry, tint });
    }
    const { geometry, tint } = gear.get(tool.key);
    rig.held = new Mesh(geometry, tint);
    // The common handle is 88 mm deep. Seat its back 16 mm into the mitt.
    rig.held.position.set(0, -.01, rig.sides[0].face + .044 - .016);
    rig.sides[0].hand.add(rig.held);
  }

  return {
    begin() { for (const { base } of rigs.values()) base.visible = false; },
    at(id, x, y, z, yaw, pitch, roll, pose, tool) {
      const rig = rigs.get(id) ?? build(id);
      const { base, hips, head, tails, sides } = rig;
      base.visible = true;
      base.position.set(x, y + 0.89, z);
      base.rotation.set(pitch, yaw, roll, 'YXZ');
      base.translateY(-0.89);
      hips.rotation.x = pose.lean;
      head.rotation.x = pose.nod;
      tails.rotation.x = -0.12 - Math.abs(pose.lean) * 0.46;
      tails.rotation.z = -roll * 1.19;
      for (const { side, shoulder, elbow, leg, knee } of sides) {
        const left = side > 0;
        shoulder.rotation.set(-(left ? pose.armL : pose.armR), 0, side * pose.out, 'YXZ');
        elbow.rotation.x = -((left ? pose.elbowL : pose.elbowR) ?? pose.elbow);
        leg.rotation.set(-(left ? pose.legL : pose.legR), 0, side * pose.apart, 'YXZ');
        knee.rotation.x = left ? pose.kneeL : pose.kneeR;
      }
      equip(rig, tool);
    },
  };
}
