// A turntable and a cylindrical cyclorama. The marks are painted in world space for a full orbit.
import {
  BackSide, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, RepeatWrapping, SRGBColorSpace,
} from 'three';
import { inked } from '../render/ink/shared.js';

function texture(size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'), size);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function markings(c, size) {
  const r = size / 2;
  c.translate(r, r);
  c.scale(r, r);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, '#829596');
  g.addColorStop(0.8, '#475b5d');
  g.addColorStop(1, '#1e272f');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 96; i++) {
    c.rotate(Math.PI / 48);
    c.fillStyle = '#1c2f36';
    c.fillRect(-0.002, 0.73, 0.004, 0.27);
    if (!(i % 8)) c.fillRect(-0.002, 0.26, 0.004, 0.48);
    c.fillStyle = i % 8 === 0 ? '#fff2cc' : '#f69737';
    c.fillRect(-0.011, 0.84, 0.022, i % 8 ? 0.025 : 0.072);
  }
  for (const [radius, width, color] of [
    [0.73, 0.008, '#22323b'], [0.76, 0.004, '#ffead3'], [0.81, 0.026, '#f87524'],
    [0.95, 0.016, '#2c4145'], [0.985, 0.008, '#ffaf42'],
  ]) {
    c.beginPath();
    c.arc(0, 0, radius, 0, 2 * Math.PI);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
}

function wall(c, size) {
  const g = c.createLinearGradient(0, size, 0, 0);
  for (const [h, color] of [
    [0, '#263942'], [0.09, '#80ada9'], [0.22, '#35565d'], [0.52, '#18252f'], [1, '#0b1019'],
  ]) g.addColorStop(h, color);
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  c.fillStyle = '#19263165';
  for (let i = 0; i < size; i += 128) {
    c.fillRect(i, 0, 7, size);
    c.fillRect(i + 8, 300, 23, size);
  }
  c.fillStyle = '#fff3d668';
  c.fillRect(0, 964, size, 3);
  c.fillStyle = '#09192375';
  c.fillRect(0, 976, size, 18);
  for (let x = 0; x < size; x += 128) {
    c.fillStyle = '#f5dfb4';
    c.fillRect(x + 56, 987, 54, 3);
    c.fillStyle = '#d5fff3';
    c.fillRect(x + 7, 796, 6, 132);
  }
}

export function booth(scene) {
  const map = texture(1024, wall);
  map.wrapS = RepeatWrapping;
  map.repeat.x = 8;
  const cyclorama = new Mesh(new CylinderGeometry(38, 38, 56, 96, 1, true),
    new MeshBasicMaterial({ map, side: BackSide, fog: false }));
  const floor = new Mesh(new CircleGeometry(48, 96), new MeshLambertMaterial({ color: 0x21343b }));
  const plate = new Mesh(new CircleGeometry(5.6, 128), new MeshLambertMaterial({ map: texture(1024, markings) }));
  inked(floor.material, { line: 0 });
  inked(plate.material, { line: 0 });
  floor.rotation.x = plate.rotation.x = -Math.PI / 2;
  floor.receiveShadow = plate.receiveShadow = true;
  floor.position.y = -0.04;
  scene.add(floor, plate, cyclorama);
  const rail = new Mesh(new CylinderGeometry(0.14, 0.14, 10, 16),
    inked(new MeshLambertMaterial({ color: 0xff7a1a })));
  rail.rotation.z = Math.PI / 2;
  rail.position.y = 8;
  const panel = new Mesh(new BoxGeometry(14, 14, 1), inked(new MeshLambertMaterial({ color: 0x778584 })));
  panel.position.set(0, 7, 4.5);
  scene.add(rail, panel);
  return (x, y, z, key) => {
    panel.visible = key === 'wall';
    rail.visible = key === 'bar';
    floor.position.set(x, -0.04, z);
    cyclorama.position.set(x, 27 + Math.max(0, y - 4), z);
    plate.visible = Math.hypot(x, z) < 36;
  };
}
