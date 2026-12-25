// The painted sky. It goes wherever the camera goes.
import { BackSide, CanvasTexture, Mesh, MeshBasicMaterial, SphereGeometry, SRGBColorSpace } from 'three';
import { createRng } from '../core/rng.js';
import { paintSky } from './sky-paint.js';

const RADIUS = 480;
const DOWN = 0.565; // how far past straight ahead it reaches, as a share of half a turn

export function createSky() {
  const map = new CanvasTexture(paintSky(createRng(4)));
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const geo = new SphereGeometry(RADIUS, 48, 20, 0, Math.PI * 2, 0, Math.PI * DOWN);
  const mesh = new Mesh(geo, new MeshBasicMaterial({ map, side: BackSide, fog: false, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}
