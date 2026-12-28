import { createSpray } from './spray.js';
import { syncRuts } from './ink/puddles.js';
// The weather around the camera: rain, and lamps in the rooms that are open.
import { castSegment } from '../physics/queries.js';
import { lightRooms } from './ink/shared.js';
import { createRain } from './rain.js';

const LOOK_UP = 45;
const EVERY = 0.12; // seconds between looks for a roof
const DRY = 11; // metres of dry air around a camera that has something over it

export function createWeather(scene, world) {
  const rain = createRain(scene);
  const spray=createSpray(scene);
  let wait = 0;
  let roof = 0;
  return {
    rain,
    /** `rooms` are the boxes of the open rooms nearest the camera. */
    update(eye, rooms, dt) {
      lightRooms(rooms);
      syncRuts(world);spray(world);
      const wet = world.air.rain>.015;
      wait -= dt;
      if (wait <= 0) {
        wait = EVERY;
        roof = castSegment(world.colliders, eye.x, eye.y, eye.z, eye.x, eye.y + LOOK_UP, eye.z) < 1 ? DRY : 0;
      }
      rain.update(eye, roof, world.colliders.land, wet, world.air);
    },
  };
}
