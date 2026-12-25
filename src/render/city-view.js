// Draws the city. Everything on a block hangs from one node, so that the block can go under as a whole, and every
// building is a mesh of its own that can thin out to an outline.
import { Group, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial } from 'three';
import { BLOCKS, blockAt } from '../city/grid.js';
import { CAMERA } from '../config/camera.js';
import { SINK } from '../config/city.js';
import { LOOK } from '../config/look.js';
import { approach } from '../core/maths.js';
import { segmentBox } from '../physics/queries.js';
import { createArenaAtlas } from './arena/arena-atlas.js';
import { drawPiece } from './arena/draw-piece.js';
import { createZoneView } from './arena/zone-view.js';
import { canFade, drawGroup, joinedTo, outlineOf } from './city/groups.js';
import { createLandView } from './city/land-view.js';
import { createWheelView } from './city/wheel-view.js';
import { createFadeMaterial } from './fade-material.js';
import { inked } from './ink/shared.js';
import { withNeon } from './neon.js';
import { createQuadBuilder } from './quad-builder.js';
import { createRuinView } from './ruin/ruin-view.js';

const SPARE = 900; // quads kept for cutting holes into a building
const SPIN = 0.35; // radians a second

const boundsOf = (b) => ({ minX: b.x0, minY: b.y0, minZ: b.z0, maxX: b.x1, maxY: b.y1, maxZ: b.z1 });
const middleOf = ({ minX, maxX, minZ, maxZ }) => [(minX + maxX) / 2, (minZ + maxZ) / 2];

export function createCityView(place, atlas, skins, world) {
  const { groups } = place.city;
  const root = new Group();
  const roots = Array.from({ length: BLOCKS }, () => new Group());
  root.add(...roots);
  const solid = inked(withNeon(new MeshLambertMaterial({ map: atlas, vertexColors: true })));
  const line = new LineBasicMaterial({ color: LOOK.edge });
  const rideAtlas = createArenaAtlas();
  const rideSolid = inked(new MeshLambertMaterial({ map: rideAtlas, vertexColors: true, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -6 }));
  const buildings = [];
  const turning = [];
  const rest = new Map();
  /** The node that carries whatever stands at a point. */
  const rootAt = (x, z) => roots[blockAt(x, z)] ?? root;

  function add(group) {
    const [x, z] = middleOf(group);
    const node = rootAt(x, z);
    if (!canFade(group)) {
      if (!rest.has(node)) rest.set(node, createQuadBuilder());
      drawGroup(rest.get(node), group);
      return;
    }
    const { ride } = group;
    const material = ride ? rideSolid : solid;
    let geometry;
    if (ride) geometry = drawPiece(ride);
    else {
      const q = createQuadBuilder();
      drawGroup(q, group, joinedTo(group, groups));
      geometry = q.build(group.name.includes('/') || group.loose ? 0 : SPARE);
    }
    if (!geometry) return;
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (group.boxes[0]?.kind === 'carousel') {
      mesh.position.set(x, 0, z);
      turning.push(mesh);
    }
    const outline = new LineSegments(outlineOf(ride ? [] : [...group.boxes, ...group.ramps]), line);
    outline.visible = false;
    node.add(mesh, outline);
    const bounds = ride ? place.colliders.list.filter((s) => s.group === group.id)
      : [...group.boxes, ...group.ramps].map(boundsOf);
    buildings.push({ group, gone: false, bounds, mesh, outline, show: 1, solid: material, block: blockAt(x, z),
      faded: createFadeMaterial(ride ? rideAtlas : atlas) });
  }

  groups.forEach(add);
  for (const [node, q] of rest) {
    const mesh = new Mesh(q.build(), solid);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    node.add(mesh);
  }
  const land = createLandView(roots, place, solid);
  const wheel = place.ferris && createWheelView(rootAt(place.ferris.x, place.ferris.z), atlas);
  const zones = createZoneView();
  if (place.zones.length) rootAt(place.zones[0].x, place.zones[0].z).add(zones.root);
  zones.show(place.zones);
  const drops = new Float64Array(BLOCKS);
  const ruin = createRuinView({ root, rootAt, blockAt }, buildings, atlas, solid, skins, world);

  /** How far along the view the building gets in the way: 0 when the camera is inside it, 2 when it is clear. */
  function blockedAt({ bounds, block }, eye, points) {
    let first = 2;
    const drop = drops[block] ?? 0;
    for (const box of bounds) {
      for (const p of points) {
        first = Math.min(first, segmentBox(box, eye.x, eye.y + drop, eye.z, p.x - eye.x, p.y - eye.y, p.z - eye.z,
          0.05));
      }
    }
    return first;
  }

  /** Blocks on their way down take everything on them along. */
  function lower() {
    const blocks = world.sinking?.blocks;
    for (let i = 0; i < BLOCKS; i++) {
      const block = blocks?.[i];
      const drop = block?.drop ?? 0;
      if (drop !== drops[i]) {
        ruin.lower(i, drop - drops[i]);
        drops[i] = drop;
        roots[i].position.y = -drop;
        roots[i].visible = block?.state !== 'gone';
      }
      const warned = block?.state === 'warned' ? 0.7 * (1 - (block.at - world.sinking.clock) / SINK.warn) : 0;
      land[i].open(drop ? 1 : Math.max(0, warned));
    }
  }

  return {
    root, buildings, ruin,
    isThin: (id) => (buildings.find((item) => item.group?.id === id)?.show ?? 1) < 1,
    /** Thins out any building between the camera and the points that must stay visible. */
    update(eye, points, dt, now) {
      lower();
      wheel?.update(world.ferris);
      zones.update(dt, now);
      for (const mesh of turning) mesh.rotation.y += SPIN * dt;
      ruin.update(dt, eye, points);
      for (const item of buildings) {
        if (item.gone) continue;
        const at = blockedAt(item, eye, points);
        const goal = at <= 1 ? CAMERA.fadeOpacity : 1;
        if (item.show === goal) continue;
        // From inside there is nothing worth fading gently, so clear it at once.
        item.show = at === 0 ? goal : approach(item.show, goal, CAMERA.fadeRate * dt);
        const whole = item.show >= 1;
        const before = item.mesh.material === item.solid;
        item.mesh.material = whole ? item.solid : item.faded;
        item.faded.userData.show.value = item.show;
        if (item.outline) item.outline.visible = !whole;
        if (item.group && whole !== before) ruin.onFade(item.group.id, whole);
      }
    },
    /** One of each material, so nothing has to compile in the middle of a chase. */
    warmUp: (on) => {
      for (const item of buildings) {
        if (item.gone) continue;
        item.mesh.material = on ? item.faded : item.solid;
        item.outline.visible = on;
      }
    },
  };
}
