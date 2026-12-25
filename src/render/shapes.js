// Turns piece descriptions into one coloured, finished geometry.
import * as THREE from 'three';
import { wrapPiece } from './skins/wrap.js';
import { SOLIDS } from './solids.js';

const NAMES = [['position', 3], ['normal', 3], ['color', 3], ['finish', 2], ['skin', 3], ['crease', 3]];
const euler = new THREE.Euler();
const move = new THREE.Matrix4();
const spin = new THREE.Matrix4();
const SPINS = { x: 'makeRotationX', y: 'makeRotationY', z: 'makeRotationZ' };

/** Reflects a non-indexed geometry across x = 0, keeping it facing outward. */
function mirror(geo) {
  for (const name of ['position', 'normal', 'skin', 'crease']) {
    const data = geo.attributes[name].array;
    for (let i = 0; i < data.length; i += 9) {
      for (let k = 0; k < 3; k++) {
        const swap = data[i + 3 + k];
        data[i + 3 + k] = data[i + 6 + k];
        data[i + 6 + k] = swap;
      }
    }
    if (name === 'skin' || name === 'crease') continue;
    for (let i = 0; i < data.length; i += 3) data[i] = -data[i];
  }
}

/** `look` is a palette entry: { hex, shine, wear, skin }. */
function paint(geo, look) {
  const color = new THREE.Color(look.hex);
  const { count } = geo.attributes.position;
  const colors = new Float32Array(count * 3);
  const finish = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    color.toArray(colors, i * 3);
    finish[i * 2] = look.shine ?? 0;
    finish[i * 2 + 1] = look.wear ?? 0;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('finish', new THREE.BufferAttribute(finish, 2));
}

function buildPiece(piece, palette, mirrored, layerOf) {
  const geo = SOLIDS[piece.kind](piece);
  wrapPiece(geo, piece, palette[piece.color], mirrored !== Boolean(piece.flip), layerOf);
  move.identity();
  if (piece.turn) move.makeRotationFromEuler(euler.set(...piece.turn));
  move.setPosition(...piece.at);
  if (piece.spin) move.premultiply(spin[SPINS[piece.spin[0]]](piece.spin[1]));
  geo.applyMatrix4(move);
  if (piece.flip) mirror(geo);
  paint(geo, palette[piece.color]);
  return geo;
}

/** Joins finished geometries, and frees the originals unless `free` is false. */
export function joinGeometry(list, free = true) {
  const total = list.reduce((n, geo) => n + geo.attributes.position.count, 0);
  const out = new THREE.BufferGeometry();
  for (const [name, size] of NAMES) {
    const data = new Float32Array(total * size);
    let at = 0;
    for (const geo of list) {
      data.set(geo.attributes[name].array, at);
      at += geo.attributes[name].array.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(data, size));
  }
  if (free) for (const geo of list) geo.dispose();
  return out;
}

/** Builds each piece on its own, for callers that want to sort or tie them before joining. */
export function buildEach(pieces, palette, layerOf, mirrored = false) {
  return pieces.map((piece) => {
    const geo = buildPiece(piece, palette, mirrored, layerOf);
    if (mirrored) mirror(geo);
    return geo;
  });
}

/** Builds a list of pieces as one geometry, or returns null for an empty list. */
export function buildPieces(pieces, palette, layerOf, mirrored = false) {
  return pieces.length ? joinGeometry(buildEach(pieces, palette, layerOf, mirrored)) : null;
}
