// The stunt arena on screen. Pieces are separate meshes, so the editor only redraws what changed and pieces between
// the camera and the fighter can thin out.
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { CAMERA } from '../../config/camera.js';
import { approach } from '../../core/maths.js';
import { groupsBetween } from '../../physics/queries.js';
import { createFadeMaterial } from '../fade-material.js';
import { createArenaAtlas } from './arena-atlas.js';
import { drawPiece } from './draw-piece.js';
import { createYard } from './yard.js';
import { createStageSurround } from '../stages/stage-surround.js';
import { createZoneView } from './zone-view.js';
import { inked } from '../ink/shared.js';

const keyOf = (part) => JSON.stringify([part.piece, part.style ?? '']);

/** `surround` draws whatever stands round the pieces; for the stunt arena that is the stadium. */
export function createArenaView(place, skins, world, surround = createYard) {
  const atlas = createArenaAtlas();
  const root = new Group();
  const solid = inked(new MeshLambertMaterial({ map: atlas, vertexColors: true, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -6 }));
  const zones = createZoneView();
  const inTheWay = new Set();
  let items = [];
  let plan = null;
  const backdrops = new Map();
  let backdrop = null;
  root.add(zones.root);
  function showBackdrop(next) {
    const key = next.stage?.id ?? '';
    if (!backdrops.has(key)) backdrops.set(key, next.stage ? createStageSurround(atlas, next.stage) : surround(atlas));
    const scene = backdrops.get(key);
    if (scene === backdrop) return;
    if (backdrop) root.remove(backdrop);
    backdrop = scene;
    root.add(backdrop);
  }

  function make(part) {
    const geometry = drawPiece(part);
    const item = { key: keyOf(part), show: 1, mesh: null, faded: null };
    if (!geometry) return item;
    item.mesh = new Mesh(geometry, solid);
    item.mesh.castShadow = true;
    item.mesh.receiveShadow = true;
    item.faded = createFadeMaterial(atlas);
    root.add(item.mesh);
    return item;
  }

  function drop(item) {
    if (!item.mesh) return;
    root.remove(item.mesh);
    item.mesh.geometry.dispose();
    item.faded.dispose();
  }

  return {
    root,
    /** Draws a new plan, keeping every piece that is still the same. */
    show(next) {
      plan = next;
      showBackdrop(next);
      const spare = new Map();
      for (const item of items) {
        if (!spare.has(item.key)) spare.set(item.key, []);
        spare.get(item.key).push(item);
      }
      items = plan.parts.map((part) => spare.get(keyOf(part))?.pop() ?? make(part));
      for (const left of spare.values()) left.forEach(drop);
      zones.show(plan.zones);
    },
    /** `points` are the spots on the fighter that must stay in sight; `ridden` is the group it is driving on. */
    update(eye, points, dt, now, ridden) {
      zones.update(dt, now);
      inTheWay.clear();
      for (const p of points) groupsBetween(plan.colliders, eye, p, inTheWay);
      inTheWay.delete(ridden);
      plan.parts.forEach((part, i) => {
        const item = items[i];
        const goal = inTheWay.has(part.group) ? CAMERA.fadeOpacity * 2 : 1;
        if (!item.mesh || item.show === goal) return;
        item.show = approach(item.show, goal, CAMERA.fadeRate * dt);
        item.faded.userData.show.value = item.show;
        item.mesh.material = item.show >= 1 ? solid : item.faded;
      });
    },
    meshOf: (i) => items[i]?.mesh,
  };
}
