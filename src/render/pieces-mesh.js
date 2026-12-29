// Shared by everything drawn as one skinned mesh of rigid parts: building the pieces, sorting them and joining them.
import * as THREE from 'three';
import { windowDetail } from './window-detail.js';
import { blowerDetail } from './blower-detail.js';
import { hubDetail } from './hub-detail.js';
import { prepareFinishes } from './machine-finishes.js';
import { buildEach, joinGeometry } from './shapes.js';

/** Roughly how much of the picture a piece can fill: the middle of its two longest sides. */
function spanOf(geo) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const [, b, a] = [max.x - min.x, max.y - min.y, max.z - min.z].sort((p, q) => p - q);
  return Math.sqrt(a * b);
}

/** One part's pieces as geometry, painted ones apart from lit ones. */
export function sortPieces(part, palette, skins) {
  const out = {};
  const expanded=[...part.shape.flat(4),...hubDetail(part),...windowDetail(part,palette.owner),
    ...blowerDetail(part,palette.owner)];
  for (const [name, wanted] of [['solid', false], ['bright', true]]) {
    const pieces = expanded.filter((piece) => Boolean(piece.glow) === wanted);
    out[name] = buildEach(pieces, palette, skins.layerOf, part.side < 0)
      .map((geo, i) => {
        const piece=pieces[i];
        let span=spanOf(geo)*Math.max(1,part.fold??1);
        // A whole wheel still needs spokes at chase distance, even on a small vehicle.
        if(part.axle&&piece.color!=='rubber'&&span>.062)span=Math.max(span>.124?.28:.15,span);
        return {geo,span:piece.detail??span,key:piece.color,finish:piece.finish,sweep:piece.sweep};
      });
  }
  prepareFinishes(part,out,skins);
  return out;
}

/** Joins the pieces and adds the bone index each vertex follows. `coats` says which stretch has which colour. */
export function tie(entries, free = false) {
  const geo = joinGeometry(entries.map((entry) => entry.geo), free);
  const total = geo.attributes.position.count;
  const index = new Uint16Array(total * 4);
  const weight = new Uint8Array(total * 4);
  const coats = [];
  let at = 0;
  for (const { bone, key, geo: { attributes: { position: { count } } } } of entries) {
    const last = coats.at(-1);
    if (last?.key === key) last.count += count;
    else coats.push({ key, from: at, count });
    for (const end = at + count; at < end; at++) {
      index[at * 4] = bone;
      weight[at * 4] = 255;
    }
  }
  geo.userData.rigidSkin=true;
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
  return { geo, coats };
}

export function skinned(geo, material, skeleton) {
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.bindMode = THREE.DetachedBindMode;
  mesh.bind(skeleton, new THREE.Matrix4());
  mesh.renderOrder = 2; // in front of the sound words
  mesh.frustumCulled = false; // bones carry world positions, so the mesh bounds mean nothing
  mesh.matrixAutoUpdate = false;
  return mesh;
}

/** How many vertices belong to pieces at least `least` across. */
export function countFrom(entries, least) {
  let count = 0;
  for (const { geo, span } of entries) {
    if (span < least) break;
    count += geo.attributes.position.count;
  }
  return count;
}
