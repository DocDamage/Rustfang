// The turntable a machine stands on: a worn steel plate let into the ground, with chevrons round its edge.
import { Group, Mesh } from 'three';
import { box, orbit, rod } from '../../parts/pieces.js';
import { createMachineMaterial } from '../machine-material.js';
import { buildPieces } from '../shapes.js';

const COLORS = {
  plate: { hex: 0x5f5a62, shine: 0.3, wear: 0.8, skin: 'cast' },
  rim: { hex: 0x37323c, shine: 0.4, wear: 0.7 },
  mark: { hex: 0xb99a3c, shine: 0.1, wear: 0.9 },
};
const RADIUS = 3.7;

const PIECES = [
  rod('rim', [RADIUS + 0.18, RADIUS + 0.3, 0.06, 'y', 40], [0, 0.03, 0]),
  rod('plate', [RADIUS, RADIUS, 0.03, 'y', 40], [0, 0.066, 0]),
  orbit(20, 'y', box('mark', [0.5, 0.012, 0.16], [0, 0.085, RADIUS - 0.24], { turn: [0, 0.5, 0], cut: 0 })),
  orbit(6, 'y', rod('rim', [0.13, 0.13, 0.03, 'y', 8], [0, 0.08, 1.5])),
  rod('rim', [0.5, 0.55, 0.05, 'y', 20], [0, 0.08, 0]),
];

export function createTurntable(skins, { x, z }) {
  const root = new Group();
  const mesh = new Mesh(buildPieces(PIECES.flat(3), COLORS, skins.layerOf), createMachineMaterial(skins.map));
  mesh.receiveShadow = true;
  root.position.set(x, 0, z);
  root.add(mesh);
  return { root, turn: (yaw) => { root.rotation.y = yaw; } };
}
