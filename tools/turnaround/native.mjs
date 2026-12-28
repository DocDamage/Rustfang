// Writes down what a rebuilt machine has to keep of the older one: its skeleton, the parts that move or roll, and where
// the garage bolts things on. node tools/turnaround/native.mjs > tools/turnaround/machines/native.json
import { ALL_IDS } from '../../src/config/fighters.js';
import { Box3, Euler, Matrix4 } from 'three';
import { SIGNATURE_OF } from '../../src/config/signature.js';
import { COLORS } from '../../src/garage/colors.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { SIGN_MODELS } from '../../src/garage/signature.js';
import { buildPieces } from '../../src/render/shapes.js';
import { loadLook } from '../../src/vehicles/roster.js';

const PLAIN = new Set(['name', 'side', 'bone', 'car', 'bot', 'delay', 'shape', 'mirror', 'mounts', 'host']);
const round = (key, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v);
const out = {};

/** How far a shape reaches from its own middle once it is turned by `r`. */
function reach(shape, colors, r = [0, 0, 0]) {
  const turn = new Matrix4().makeRotationFromEuler(new Euler(...r));
  const geometry = buildPieces(shape.flat(4), colors, () => 1).applyMatrix4(turn);
  const { min, max } = new Box3().setFromBufferAttribute(geometry.attributes.position);
  return [min, max].map((v) => v.toArray());
}

/** What the garage always bolts on, and how big it is on the vehicle and on the robot. */
function signsOf(id, parts, colors) {
  return Object.values(SIGNATURE_OF[id] ?? {}).flatMap((sign) => SIGN_MODELS[sign.id](MOUNTS[id], parts))
    .filter(({ name }) => name.endsWith('Unit')).map(({ name, bone, mirror, car, bot, shape }) => (
      { name, bone, mirror, car, bot, carBox: reach(shape, colors, car.r), botBox: reach(shape, colors, bot.r) }));
}
for (const id of ALL_IDS) {
  const { model: { parts, colors }, style: { rig } } = await loadLook(id);
  const { hipHeight, hipJoint, waist, chestRise, neck, thigh, calf, ankle, arms } = rig;
  const moving = {};
  for (const part of parts) {
    if (part.name.endsWith('R') && parts.some(({ name }) => name === `${part.name.slice(0, -1)}L`)) continue;
    const extra = Object.fromEntries(Object.entries(part).filter(([key]) => !PLAIN.has(key)));
    if (!Object.keys(extra).length && !part.name.startsWith('jet')) continue;
    const bone = part.bone.replace(/[LR]$/, '');
    const base = part.on ? {} : { car: part.car, bone: part.side ? bone : part.bone, bot: part.bot, delay: part.delay };
    if (extra.gear && part.side) extra.gear = { ...extra.gear, bone: extra.gear.bone.replace(/[LR]$/, '') };
    if (extra.on) extra.on = extra.on.replace(/L$/, '');
    moving[part.side ? part.name.slice(0, -1) : part.name] = { ...base, ...extra, ...(part.side && { mirror: true }) };
  }
  out[id] = { rig: { hipHeight, hipJoint, waist, chestRise, neck, thigh, calf, ankle, arms }, moving,
    mounts: MOUNTS[id], signs: signsOf(id, parts, { ...colors, ...COLORS }),
    colors: Object.fromEntries(Object.entries(colors).map(([name, { hex }]) => [name, hex?.toString(16)])) };
}
process.stdout.write(`${JSON.stringify(out, round)}\n`);
