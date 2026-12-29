// Everything weapons put on screen besides sparks and smoke.
import { Group } from 'three';
import { createMachineMaterial } from '../machine-material.js';
import { createSpectacle } from '../spectacle/spectacle.js';
import { createPickupsView } from './pickups-view.js';
import { createShieldsView } from './shields-view.js';
import { createShotsView } from './shots-view.js';
import { createStreaks } from './streaks.js';
import {driverShots} from './driver-shots.js';

export function createArmsView(scene, world, skins, quality) {
  const root = new Group();
  scene.add(root);
  const material = createMachineMaterial(skins.map);
  const shots = createShotsView(root, material, skins);
  const pickups = createPickupsView(root, material, skins);
  const spectacle = createSpectacle(root, world, material, skins);
  const streaks = createStreaks(root, world.events,driverShots(world));
  const shields = createShieldsView(root);
  return {
    /** Builds one more of the big props. Returns false when all of them are ready. */
    warm: spectacle.warm,
    update(alpha, flow, now, views, eye, otherEye) {
      root.visible=!world.sports?.match;
      if(!root.visible)return;
      shots.update(world.shots, alpha, now);
      pickups.update(world.pickups, now, world.time, eye, otherEye, quality?.step===3 && world.place.kind==="world");
      streaks.update(flow);
      spectacle.update(alpha, now, views, eye);
      shields.update(views, now);
    },
  };
}
