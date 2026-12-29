import {rangeFor} from './world/fracture-skin.js';
// Draws a whole machine as one skinned mesh: every rigid part is its own bone. Pieces are stored from big to small,
// so a machine far away draws only the start of the list. Whatever came from the garage is a second mesh on spare
// bones.
import * as THREE from 'three';
import { INK, MARK } from '../config/ink.js';
import { DETAIL } from '../config/look.js';
import { KIT } from '../config/paint.js';
import { createKitMesh } from './kit/kit-mesh.js';
import { createCoat } from './kit/coat.js';
import { createMachineMaterial } from './machine-material.js';
import { createSculptedMachine } from '../sculpted/machine.js';
import { createLampMaterial } from './marks/lamp-material.js';
import { createPartMarks } from './marks/part-marks.js';
import { countFrom, skinned, sortPieces, tie } from './pieces-mesh.js';

/** Builds a machine a little at a time: every step makes one part, and the last one returns the mesh. */
export function* forge(parts, palette, skins) {
  const lists = { solid: [], bright: [] };
  for (let bone = 0; bone < parts.length; bone++) {
    const pieces = sortPieces(parts[bone], palette, skins);
    for (const name of ['solid', 'bright']) for (const entry of pieces[name]) lists[name].push({ ...entry, bone });
    yield;
  }
  lists.solid.sort((a, b) => b.span - a.span);
  const counts = DETAIL.least.map((least) => countFrom(lists.solid, least));
  const solid = tie(lists.solid, true);
  yield;
  return createPartMesh(parts, solid, tie(lists.bright, true).geo, { counts, palette, skins });
}

function createPartMesh(parts, { geo: solidGeo, coats }, brightGeo, { counts, palette, skins }) {
  const bones = Array.from({ length: parts.length + KIT.bones }, () => {
    const bone = new THREE.Bone();
    bone.matrixAutoUpdate = false;
    return bone;
  });
  const skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
  const ink = { mark: MARK.machine, haze: INK.machineHaze, lift: INK.machineLift };
  const marks = createPartMarks(bones);
  const coat = createCoat(palette);
  const sculpted = parts.some((part) => part.shape.flat(4).some((piece) => piece.open));
  const solid = (sculpted ? createSculptedMachine : createMachineMaterial)(skins.map, ink, marks.map, coat.uniforms,
    parts[0]?.sculptMaps ?? null);
  const bright = createLampMaterial(marks.map, ink);
  const body = skinned(solidGeo, solid, skeleton);
  body.castShadow = true;
  body.receiveShadow = true;
  let detail = 0;
  // Shadows never need the small pieces.
  body.onBeforeShadow = () => rangeFor(body,counts[Math.max(detail, DETAIL.shadow)]);
  body.onAfterShadow = () => rangeFor(body,counts[detail]);
  const kit = createKitMesh({ skeleton, solid, bright, first: parts.length, palette, skins });
  coat.cover(solidGeo, coats);
  const group = new THREE.Group();
  group.add(body, skinned(brightGeo, bright, skeleton), kit.group);
  return {
    group, bones, solid, marks, geometry: body.geometry,
    road: {body,source:solidGeo,limit:counts[2],kit},
    /** Vertices worth looking at when working out the shape of the whole machine. */
    outline: counts[1],
    /** Bolts these pieces on in place of the last ones. */
    wear(pieces) {
      const more = kit.wear(pieces);
      coat.cover(kit.geometry, more, true);
    },
    paint: coat.paint,
    /** Lines are drawn between machines with different places. */
    setPlace(i) {
      for (const material of [solid, bright]) material.userData.ink.inkMark.value = MARK.machine + i * MARK.step;
    },
    /** 0 draws every bolt; higher steps leave out more of the small pieces. */
    setDetail(step) {
      if (detail === step) return;
      detail = step;
      rangeFor(body,counts[step]);
      kit.setDetail(step);
    },
    /** Flash from a hit: 0 is normal, 1 is fully lit. */
    setFlash(amount, color = 0xffffff) {
      solid.emissive.setHex(color);
      solid.emissiveIntensity = amount;
    },
  };
}
