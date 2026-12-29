import {clipFractures} from '../world/fracture-clip.js';
// The stunt arena on screen. Pieces are separate meshes, so the editor only redraws what changed and pieces between
// the camera and the fighter can thin out.
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { CAMERA } from '../../config/camera.js';
import { approach } from '../../core/maths.js';
import { groupsBetween } from '../../physics/queries.js';
import { createFadeMaterial } from '../fade-material.js';
import { createArenaAtlas } from './arena-atlas.js';
import { drawPiece } from './draw-piece.js';
import { dressDeck, makeDeck, surface } from './terrain.js';
import { createTheatre } from './theatre.js';
import { createYard } from './yard.js';
import { createStageSurround } from '../stages/stage-surround.js';
import { createZoneView } from './zone-view.js';
import { architecture } from '../architecture.js';

const keyOf = (part) => JSON.stringify([part.piece, part.style ?? '']);

/** `surround` draws whatever stands round the pieces; for the stunt arena that is the stadium. */
export function createArenaView(place, skins, world, surround = createYard) {
  const atlas = createArenaAtlas();
  const root = new Group();
  const solid = architecture(new MeshLambertMaterial({ map: atlas, vertexColors: true, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -6 }));
  const zones = createZoneView();
  const inTheWay = new Set();
  let items = [];
  let plan = null;
  const theatre = createTheatre(world);
  const stadium = surround(atlas);
  const grounds = new Map();
  const backdrops = new Map();
  let deck;
  root.add(stadium, zones.root, theatre.root);

  function make(part) {
    const geometry = drawPiece(part, plan.show);
    const item = { key: keyOf(part), show: 1, mesh: null, faded: null, themed: !!plan.show };
    if (!geometry) return item;
    const sand = plan.show?.rome && part.piece.k === 'block' && part.piece.y === 7;
    if (sand) {
      deck ??= makeDeck();
      dressDeck(geometry);
    }
    item.solid = sand ? deck : solid;
    item.mesh = new Mesh(geometry, item.solid);
    item.mesh.castShadow = true;
    item.mesh.receiveShadow = true;
    item.faded = createFadeMaterial(item.solid.map);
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
      stadium.visible = !plan.show && !plan.stage;
      if (plan.stage && !backdrops.has(plan.stage.id)) {
        const backdrop = createStageSurround(atlas, plan.stage);
        backdrops.set(plan.stage.id, backdrop);
        root.add(backdrop);
      }
      for (const [id, backdrop] of backdrops) backdrop.visible = plan.stage?.id === id;
      if (plan.show && !grounds.has(plan.show.rome)) {
        const floor = surface(plan.show.rome);
        grounds.set(plan.show.rome, floor);
        root.add(floor);
      }
      for (const [rome, floor] of grounds) floor.visible = plan.show?.rome === rome;
      theatre.show(plan);
      if (next.show || items[0]?.themed) {
        items.forEach(drop);
        items = [];
      }
      const spare = new Map();
      for (const item of items) {
        if(item.damaged){drop(item);continue;}
        if (!spare.has(item.key)) spare.set(item.key, []);
        spare.get(item.key).push(item);
      }
      items = plan.parts.map((part) => spare.get(keyOf(part))?.pop() ?? make(part));
      for (const left of spare.values()) left.forEach(drop);
      for (const { mesh } of items) {
        if (!mesh) continue;
        mesh.visible = true;
        mesh.position.y = 0;
      }
      zones.show(plan.zones);
    },
    /** `points` are the spots on the fighter that must stay in sight; `ridden` is the group it is driving on. */
    update(eye, points, dt, now, ridden) {
      zones.update(dt, now);
      if (plan.show) theatre.update(items);
      inTheWay.clear();
      for (const p of points) groupsBetween(plan.colliders, eye, p, inTheWay);
      inTheWay.delete(ridden);
      plan.parts.forEach((part, i) => {
        const item = items[i];
        if(item.mesh&&part.ruin){
          const {cuts,down}=part.ruin;
          if(down){item.damaged=true;item.mesh.visible=false;return;}
          if(cuts?.length>(item.applied??0)){
            const geo=item.mesh.geometry;
            clipFractures(item.mesh,cuts.slice(item.applied??0));
            if(geo!==item.mesh.geometry)geo.dispose();
            item.damaged=true;item.applied=cuts.length;
          }
        }
        const goal = inTheWay.has(part.group) ? CAMERA.fadeOpacity * 2 : 1;
        if (!item.mesh || item.show === goal) return;
        item.show = approach(item.show, goal, CAMERA.fadeRate * dt);
        item.faded.userData.show.value = item.show;
        item.mesh.material = item.show >= 1 ? item.solid : item.faded;
      });
    },
    meshOf: (i) => items[i]?.mesh,
  };
}
