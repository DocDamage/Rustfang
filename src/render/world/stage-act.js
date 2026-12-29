// The musicians on a stage. Their models are fetched the first time an act is booked somewhere near, and until then
// `ready` says no, so that the regulars of the place can keep the evening going.
import { Group } from 'three';
import { MARK } from '../../config/ink.js';
import { actOf } from '../../config/musicians.js';
import { createFolk } from '../crowd/folk.js';
import { createPose } from '../crowd/pose.js';
import { actStage } from '../crowd/stage/index.js';
import { createMachineMaterial } from '../machine-material.js';

const LOOK = { mark: MARK.people, lift: 0.8, line: 0.8 };
const BATTER = 0x832a28;

export function createStageActs(skins) {
  const root = new Group();
  root.name = 'Musicians';
  const material = createMachineMaterial(skins.map);
  const pose = createPose();
  const crews = new Map();

  function crewOf(id) {
    if (!crews.has(id)) {
      const names = actOf(id).members.map((one) => one.id);
      const folk = createFolk(root, names, BATTER, LOOK, { material, skins });
      folk.prepare();
      crews.set(id, { folk, names });
    }
    return crews.get(id);
  }

  return {
    root,
    /** Whether they can go on, `id` being the act. Sends for them if not. */
    ready: (id) => Boolean(id && actOf(id) && crewOf(id).folk.ready),
    begin(eye, time) {
      for (const { folk } of crews.values()) folk.begin(eye, time);
    },
    /**
     * Puts one member on: `at(x, z)` turns metres right of and ahead of their spot into a place in the world, and
     * `yaw` is the way they face. `house` is true where drums are waiting for them.
     */
    put(id, member, q, at, yaw, house = false, place = 0) {
      const { folk, names } = crewOf(id);
      const layer = names.indexOf(member);
      actStage(pose, member, q, house);
      const [x, y, z] = at(pose.aside, pose.ahead);
      folk.at(layer + names.length * place, x, y + pose.rise, z, yaw + pose.turn, pose.pitch, pose.roll, pose);
    },
    end() {
      for (const { folk } of crews.values()) folk.end();
    },
  };
}