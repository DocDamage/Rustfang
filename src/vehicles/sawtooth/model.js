// Sawtooth's full part list. Bike and sidecar are each built round their own centre line, then set side by side.
import { assemble } from '../../parts/assemble.js';
import { BIKE_PARTS } from './bike.js';
import { DECALS } from './decals.js';
import { ENGINE_PARTS } from './engine.js';
import { FITTING_PARTS } from './fittings.js';
import { lighten } from './lighten.js';
import { BONE_PARTS, FOOT_PARTS } from './limbs.js';
import { SAWTOOTH_COLORS } from './palette.js';
import { ARMOR, SCABBARD } from './samurai.js';
import { SAW_PARTS } from './saw.js';
import { SIDECAR_PARTS } from './sidecar.js';
import { STEERING_PARTS } from './steering.js';
import { bladeWheel } from './wheels.js';

const BIKE_LINE = [0.46, 0, 0];
const SIDECAR_LINE = [-0.47, 0, 0];

// Back blades on the robot; with the gear out they drop beside the ankles as skates.
const BIG_WHEELS = [
  { name: 'frontWheel', axle: 'front', radius: 0.44, shape: bladeWheel(0.44, 0.22), car: { p: [0, 0.44, 1.44] },
    bone: 'chest', bot: { p: [-0.58, 0.42, -0.5], r: [0, 1.2, 0] },
    gear: { bone: 'footR', p: [-0.25, 0.19, 0.02] }, delay: 0.1 },
  { name: 'rearWheel', axle: 'rear', radius: 0.44, shape: bladeWheel(0.44, 0.3), car: { p: [0, 0.44, -1.26] },
    bone: 'chest', bot: { p: [0.58, 0.42, -0.5], r: [0, -1.2, 0] },
    gear: { bone: 'footL', p: [0.28, 0.19, 0.02] }, delay: 0.14 },
];

export const MODEL = {
  colors: SAWTOOTH_COLORS,
  decals: DECALS,
  parts: [
    ...assemble([STEERING_PARTS, BIKE_PARTS, ENGINE_PARTS, BIG_WHEELS, FOOT_PARTS], BIKE_LINE),
    ...assemble([SIDECAR_PARTS, FITTING_PARTS, SAW_PARTS, BONE_PARTS], SIDECAR_LINE),
    ...assemble(ARMOR, BIKE_LINE),
    ...assemble(SCABBARD, SIDECAR_LINE),
  ].map(lighten),
};
