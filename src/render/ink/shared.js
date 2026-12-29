// Values every inked material reads, and the helper that ties a material to them.
import { Color, Vector4 } from 'three';
import { INK, MARK } from '../../config/ink.js';
import { createNoise } from './noise.js';

const ROOMS = 4; // open rooms lit at once
const nowhere = () => new Vector4(0, -999, 0, 0);

export const SHARED = {
  inkNoise: { value: createNoise() },
  inkPen: { value: new Color(INK.pen) },
  inkSun: { value: new Color(INK.sun).multiplyScalar(INK.sunGain) },
  inkShadeTint: { value: new Color(INK.shade).multiplyScalar(INK.shadeGain) },
  inkRoom: { value: new Color(INK.room) },
  inkRoomShade: { value: new Color(INK.roomShade) },
  inkRoomLow: { value: Array.from({ length: ROOMS }, nowhere) },
  inkRoomHigh: { value: Array.from({ length: ROOMS }, nowhere) },
  inkCompact:{value:0},
  inkStroke: { value: INK.stroke }, // pixels between strokes on this screen
  inkNeon: { value: 1 }, // how hard the signs burn, with the music
  inkTime: { value: 0 },
  bladeSweep: { value: 0 },
  probeMap: { value: null },
  probeStrength: { value: 0 },
  climate: { value: new Vector4() },
  contactCount: { value: 0 },
  contactPoint: { value: Array.from({ length: 8 }, nowhere) },
  contactAxis: { value: Array.from({ length: 8 }, nowhere) },
  floodPower: { value: 0 },
  lampCount: { value: 0 },
  lightPos: { value: Array.from({ length: 8 }, nowhere) },
  lightRGB: { value: Array.from({ length: 8 }, nowhere) },
  lightAxis: { value: Array.from({ length: 8 }, nowhere) },
  roadWeather: { value: new Vector4() },
};

/**
 * Ties a material to the shared pen. `mark` is the number that tells it from its neighbours when lines are drawn,
 * `line` how strongly it is outlined, `haze` how much of the haze it takes, and `lift` how light its dark sides are.
 */
export function inked(material, { mark = MARK.scenery, line = 1, haze = 1, lift = 0 } = {}) {
  const own = { inkMark: { value: mark }, inkLine: { value: line }, inkHaze: { value: haze },
    inkLift: { value: lift } };
  const before = material.onBeforeCompile;
  material.userData.ink = own;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, SHARED, own);
  };
  const key = material.customProgramCacheKey;
  material.customProgramCacheKey = () => `ink-${key === undefined ? '' : key.call(material)}`;
  return material;
}

/** Rooms are lit by their own lamps. Each is { x0, y0, z0, x1, y1, z1 }. */
export function lightRooms(boxes) {
  for (let i = 0; i < ROOMS; i++) {
    const b = boxes[i];
    if (b) {
      SHARED.inkRoomLow.value[i].set(b.x0, b.y0, b.z0, b.yaw ? Math.sin(b.yaw) : 0);
      SHARED.inkRoomHigh.value[i].set(b.x1, b.y1, b.z1, b.yaw ? Math.cos(b.yaw) : 0);
    } else {
      SHARED.inkRoomLow.value[i].set(0, 0, 0, 0);
      SHARED.inkRoomHigh.value[i].set(0, -999, 0, 0);
    }
  }
}
