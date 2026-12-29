// Draws whichever place the fight is in: its buildings or ramps, its bars and ropes, and its dummies.
import { Group } from 'three';
import { createArenaView } from './arena/arena-view.js';
import { createCityAtlas } from './atlas/atlas.js';
import { createCityView } from './city-view.js';
import { createWater } from './city/water.js';
import { createPropsView } from './clutter/props-view.js';
import { createDummyView } from './dummy-view.js';
import { createLotView } from './lot/lot-view.js';
import { createPerchView } from './perch-view.js';
import { createSkyline } from './skyline.js';
import { createWeather } from './weather.js';
import { createWorldView } from './world/world-view.js';
import { setWorldSky } from './world/horizon.js';

function createCity(place, skins, world) {
  const atlas = createCityAtlas();
  const view = createCityView(place, atlas, skins, world);
  const root = new Group();
  root.add(view.root, createSkyline(atlas), createWater());
  const { rooms } = view.ruin;
  return {
    root, rooms: rooms.lit, furniture: rooms.furniture, buildings: view.buildings, warmUp: view.warmUp,
    show: () => view.ruin.reset(), isThin: view.isThin,
    update: (eye, points, dt, now) => view.update(eye, points, dt, now),
  };
}

const NO_ROOMS = [];
const KINDS = { city: createCity, arena: createArenaView, lot: createLotView, world:createWorldView };

/**
 * `onFurniture` is called with the furniture of each place that has rooms, so effects can listen, and `viewOf` finds a
 * fighter's picture.
 */
export function createScenery(scene, world, skins, onFurniture, viewOf, quality) {
  const views = new Map();
  let shown = null;
  let perches = null;
  let perchKey = '';
  const dummies = createDummyView(skins);
  const loose = new Group();
  const props = createPropsView(loose, skins, viewOf);
  const weather = createWeather(scene, world);
  scene.add(dummies.root, loose);
  world.events.on('perches', showPerches);

  return {
    weather,
    get view() { return shown; },
    /** Draws the world's current place, reusing whatever is already built. */
    show() {
      const { place } = world;
      setWorldSky(scene,place.kind==='world'?place.stage.theme:undefined);
      if (!views.has(place.kind)) views.set(place.kind, KINDS[place.kind](place, skins,
        world, place.kind === 'world' ? quality : undefined));
      const next = views.get(place.kind);
      if (next.furniture) onFurniture(next.furniture);
      if (shown !== next) {
        if (shown) {
          shown.releaseStream?.();
          scene.remove(shown.root);
        }
        scene.add(next.root);
        shown = next;
      }
      shown.show(place);
      props.show(world.props);
      props.expect(world.fighters.map((f) => f.def.id));
      dummies.show([...world.dummies]);
      showPerches();
    },
    /** `eye` is where the camera is. */
    update(alpha, flow, now, player, motion, eye) {
      dummies.update(alpha, flow, now, eye);
      props.update(alpha, flow, now, motion);
      perches.update(flow, now, player, motion);
    },
    /** Thins out whatever stands between the camera and the fighter. */
    clearView(eye, points, dt, now, ridden, otherEye) {
      shown.update(eye, points, dt, now, ridden, otherEye);
      weather.update(eye, shown.rooms ?? NO_ROOMS, dt);
    },
    warmUp: (on) => shown.warmUp?.(on),
    /** Is a building thinned out right now? */
    isThin: (group) => Boolean(shown.isThin?.(group)),
  };

  /** Bars and ropes, drawn again whenever some of them go. */
  function showPerches() {
    const key = JSON.stringify(world.perches);
    if (key === perchKey) return;
    perchKey = key;
    if (perches) {
      scene.remove(perches.root);
      perches.dispose();
    }
    perches = createPerchView(world.perches);
    scene.add(perches.root);
  }
}
