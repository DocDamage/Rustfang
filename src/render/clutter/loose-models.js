// Parts lying about: an arm off one of the fighters, a wheel, or something from the garage, exactly as it looked on
// whoever lost it.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { fitKit } from '../../garage/fit.js';
import { MOUNTS } from '../../garage/mounts.js';
import { PARTS } from '../../config/parts.js';
import { SIGN_PARTS } from '../../config/signature.js';
import { lookOf } from '../../vehicles/roster.js';
import { variantLook } from '../../vehicles/boss-variants.js';
import { withBlenderArmor } from '../../vehicles/blender-meshes.js';
import { groupOf } from '../kit/kit-mesh.js';
import { buildPieces, joinGeometry } from '../shapes.js';
import { lendPictures } from '../skins/lend.js';

/** Its owner's look. A part may be lying about before its owner has been built, so its pictures go in here too. */
function machineLook(from, alt, skins) {
  const look = withBlenderArmor(from, alt ? variantLook(from, lookOf(from)) : lookOf(from), alt);
  lendPictures(from, look, skins);
  return look;
}
const ONE = new Vector3(1, 1, 1);
const HALF = Math.PI / 2;
const matrixAt = (p = [0, 0, 0], r = [0, 0, 0]) => new Matrix4().compose(new Vector3(...p),
  new Quaternion().setFromEuler(new Euler(...r)), ONE);

/** Where the pieces that hold the others go. Everything ends up standing on y = 0, handle down. */
const LAYOUT = {
  front: (piece) => matrixAt([piece.car.p[0], piece.name.includes('inner') ? 0.45 : 0.45, 0], piece.car.r),
  engine: () => matrixAt(),
  guns: (piece) => (piece.name.endsWith('L') ? matrixAt([0, 0.5, 0], [-HALF, 0, 0]) : null),
  junk: () => matrixAt(),
  wheels: (piece, n) => (n ? null : matrixAt([0, 0.45, 0])),
  // A pile of plates, not quite straight.
  armor: (piece, n) => (n > 3 ? null : matrixAt([n * 0.09 - 0.12, 0.45, n * 0.1 - 0.15], [0.1 * n - 0.15, n * 0.12,
    n * 0.7])),
};

/** A garage part on its own, joined from the same pieces it was worn as. */
function partOf(id, from, skins, alt) {
  const { model } = machineLook(from, alt, skins);
  const { slot } = PARTS[id];
  const group = fitKit(from, model.parts, { [slot]: id }).groups.at(-1);
  const first = model.parts.length + group.from;
  const places = [];
  const list = [];
  let roots = 0;
  const pieces = groupOf(group, { ...model.colors }, skins);
  group.list.forEach((piece, i) => {
    const host = piece.host === undefined || piece.host < first ? null : places[piece.host - first];
    places[i] = host === null ? LAYOUT[slot](piece, roots) : host && host.clone().multiply(matrixAt(piece.at.p,
      piece.at.r));
    if (host === null) roots++;
    if (!places[i]) return;
    for (const { geo } of [...pieces[i].solid, ...pieces[i].bright]) list.push(geo.clone().applyMatrix4(places[i]));
  });
  return joinGeometry(list);
}

/** What comes off a broken signature part, the way it sits on the car, brought down to the ground. */
function signOf(id, from, skins, alt) {
  const { model } = machineLook(from, alt, skins);
  const group = fitKit(from, model.parts, {}).groups.find(({ key }) => key.endsWith(`/${id}`));
  const first = model.parts.length + group.from;
  const pieces = groupOf(group, { ...model.colors }, skins);
  const places = [];
  const list = [];
  let middle = null;
  group.list.forEach((piece, i) => {
    const host = places[piece.host - first];
    if (piece.when) return;
    if (piece.host !== undefined) {
      if (!host) return;
      places[i] = host.clone().multiply(matrixAt(piece.at.p, piece.at.r));
    } else {
      middle ??= matrixAt(piece.car.p).invert().premultiply(matrixAt([0, 0.45, 0]));
      places[i] = middle.clone().multiply(matrixAt(piece.car.p, piece.car.r));
    }
    if (!piece.breaks && !group.list[piece.host - first]?.breaks) return;
    for (const { geo } of [...pieces[i].solid, ...pieces[i].bright]) list.push(geo.clone().applyMatrix4(places[i]));
  });
  return joinGeometry(list);
}

/** The left arm from the elbow down, stump end up in the air no longer: it is held by the elbow, fist out. */
function armOf(from, skins, alt) {
  const { model, style } = machineLook(from, alt, skins);
  const { fore } = style.rig.arms.L;
  const up = matrixAt([0, 0, 0], [Math.PI, 0, 0]);
  const list = [];
  for (const { bone, axle, bot, shape, side, fold = 1 } of model.parts) {
    if (axle || (bone !== 'foreArmL' && bone !== 'handL')) continue;
    const at = up.clone().multiply(matrixAt([0, bone === 'handL' ? -fore : 0, 0])).multiply(matrixAt(bot.p, bot.r))
      .scale(new Vector3(fold, fold, fold));
    list.push(buildPieces(shape.flat(4), model.colors, skins.layerOf, side < 0).applyMatrix4(at));
  }
  return joinGeometry(list);
}

function wheelOf(from, skins, alt) {
  const { model } = machineLook(from, alt, skins);
  const { parts } = model;
  const wheel = parts.find(({ name }) => name === MOUNTS[from].lostWheels[1][0]);
  // A track unit comes away with its belt and its wheels on it.
  const all = parts.filter((part) => part === wheel || part.on === wheel.name);
  return joinGeometry(all.map((part) => buildPieces(part.shape.flat(4), model.colors, skins.layerOf, part.side < 0)
    .applyMatrix4(matrixAt([0, 0.45, 0]).multiply(part.on ? matrixAt(part.at.p, part.at.r) : matrixAt()))));
}

const keys = new Map(); // kind, then whose it was, to one name

/** The name of what a loose part looks like. Told apart by owner, since everybody's fits differently. */
export function looseName({ kind, from, variant }) {
  let owners = keys.get(kind);
  if (!owners) keys.set(kind, owners = new Map());
  const key=from+(variant===from?'-alt':'');
  if (!owners.has(key)) owners.set(key, `${kind}|${from}|${variant===from?1:0}`);
  return owners.get(key);
}

export const isLoose = ({ kind, spec, from }) => Boolean(from) && (Boolean(spec.part ?? spec.sign) || kind === 'arm'
  || kind === 'wheel');

export function looseModel(name, skins) {
  const [kind, from, variant] = name.split('|');
  const alt=variant==='1';
  if (SIGN_PARTS[kind]) return signOf(kind, from, skins, alt);
  if (kind !== 'arm' && kind !== 'wheel') return partOf(kind, from, skins, alt);
  const geometry = (kind === 'arm' ? armOf : wheelOf)(from, skins, alt);
  skins.follow(lendPictures(from, machineLook(from, alt, skins), skins), geometry);
  return geometry;
}
