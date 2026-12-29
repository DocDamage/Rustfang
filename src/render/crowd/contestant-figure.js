// Contestant rigs have their own geometry, joints, markings and held gear.
import {finishGear} from '../../drivers/crests.js';
import { Group, Mesh, Quaternion, Vector3 } from 'three';
import { buildPieces } from '../shapes.js';
import { CONTESTANT_MODELS } from './contestant-models.js';
import { CONTESTANT_WEAPON_MODELS } from './contestant-gear.js';
import {DUEL_MUZZLES} from './contestant-sidearms.js';

const stock=(hex,shine=.1,wear=.03,skin)=>({hex,shine,wear,skin});
export const gearColors = {
  brass:stock(0xc2965d,.53,.25,'machined'),hide:stock(0xa95b40,.1,.15,'grit'),
  teal:stock(0x458b8e,.39,.17,'cast'),white:stock(0xf5ded5,.45),
  shade:stock(0x767b82,.35,.19,'cast'),shoe:stock(0x31303a,.08),
  rubber:stock(0x2d2c35,.05,.08,'grit'),gasket:stock(0x202531,.07,.12,'grit'),
  oxblood:stock(0x77382c,.09,.16,'grit'),plum:stock(0x4a304a,.08,.18,'grit'),
  seam:stock(0x382723,.08,.12),thread:stock(0xd9b382,.17,.11),
  cast:stock(0x505461,.29,.29,'cast'),steel:stock(0x9b9b96,.44,.23,'machined'),
  bright:stock(0xbec4bf,.46,.17,'machined'),machined:stock(0x787b87,.51,.22,'machined'),
  bronze:stock(0xa76e49,.43,.26,'cast'),burnish:stock(0xc29d64,.62,.26,'machined'),
  amber:stock(0xd39955,.27,.15),ember:stock(0xcb6444,.28,.11),
  ceramic:stock(0xe1d9c2,.16,.13),blued:stock(0x404451,.34,.2,'cast'),
  pink:stock(0xd35f75,.26,.15),aqua:stock(0x78c2b8,.42,.08),lens:stock(0x7f9ea0,.67),
};

export function createContestantFigures(root, material, skins) {
  const rigs = new Map();
  const gear = new Map(),target=new Vector3(),axis=new Vector3(),turn=new Quaternion();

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
      const fist=piece(hand,model.hands[i],palette);
      const grips=i===0?model.grips.map(parts=>piece(hand,parts,palette)):[];
      for(const grip of grips)grip.visible=false;
      const leg = join(base, side * 0.106, 0.89, 0);
      piece(leg, model.legs[i], palette);
      const knee = join(leg, 0, -0.441, 0);
      piece(knee, model.shins[i], palette);
      return { side, shoulder, elbow, hand, leg, knee, fist, grips };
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
    const {fist,grips}=rig.sides[0];
    const muzzle=DUEL_MUZZLES[rig.slot];
    fist.visible=!tool;
    grips[0].visible=!!tool&&!muzzle;
    grips[1].visible=!!muzzle;
    if (!tool) return;
    if (!gear.has(tool.key)) {
      const geometry = buildPieces(CONTESTANT_WEAPON_MODELS[tool.key], gearColors, skins.layerOf);
      const finished = finishGear({geometry});
      gear.set(tool.key, { geometry, tint:finished.material });
    }
    const { geometry, tint } = gear.get(tool.key);
    rig.held = new Mesh(geometry, tint);
    rig.held.name=rig.slot;
    rig.held.position.set(0, -0.02, 0.038);
    rig.sides[0].hand.add(rig.held);
  }

  // Swing the gloved wrist about its physical joint and keep the bore facing the fixed shot endpoint.
  function aim(rig,tool){
    const {hand,elbow}=rig.sides[0];
    hand.quaternion.identity();
    const muzzle=DUEL_MUZZLES[rig.slot];
    if(!tool?.aim||!muzzle)return;
    target.set(...tool.aim);
    elbow.worldToLocal(target).sub(hand.position);
    const x=muzzle[0]+rig.held.position.x,z=muzzle[2]+rig.held.position.z;
    const distance=target.lengthSq()-x*x-z*z;
    if(distance<=.03)return;
    axis.set(x,-Math.sqrt(distance),z).normalize();
    turn.setFromUnitVectors(axis,target.normalize());
    hand.quaternion.slerp(turn,tool.blend);
  }

  return {
    muzzle(id,key,out){
      const rig=rigs.get(id),at=DUEL_MUZZLES[key];
      if(!at||!rig?.base.visible||rig.slot!==key||!rig.held)return false;
      return rig.held.localToWorld(out.set(...at));
    },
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
      aim(rig,tool);
    },
  };
}
