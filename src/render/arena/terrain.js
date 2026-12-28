import { withPuddles } from '../ink/puddles.js';
// Paint in metres. The track, the battle deck and the buried trap use the same coordinates as their colliders.
import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { TRACK, station } from '../../config/track.js';
import { createRng } from '../../core/rng.js';
import { inked } from '../ink/shared.js';

const TAU = Math.PI * 2;
const SAND = '#e5ad69';
const INK = '#502930';
const GOLD = '#ffcc57';
const IVORY = '#ffedba';

function oval(c, x, z, w, h, tone, line = 0, a = 0, b = TAU) {
  c.beginPath();
  c.ellipse(x, z, w, h, 0, a, b);
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = tone;
    c.stroke();
  } else {
    c.fillStyle = tone;
    c.fill();
  }
}

function shape(c, tone, ...points) {
  c.fillStyle = tone;
  c.beginPath();
  for (const [x, z] of points) c.lineTo(x, z);
  c.fill();
}

function soil(c, w, rng, base) {
  c.fillStyle = base;
  c.fillRect(-w, -w, 2 * w, 2 * w);
  for (let i = 0; i < 1250; i++) {
    const d = rng.range(1, w / 8);
    oval(c, rng.range(-w, w), rng.range(-w, w), d, d * 0.53, i % 2 ? '#ffd1860d' : '#5018320d');
  }
}

function scuff(c, w, rng) {
  for (let i = 0; i < 74; i++) {
    const x = rng.range(-w, w);
    const z = rng.range(-w, w);
    const r = rng.range(6, w * 0.36);
    const a = rng.range(0, TAU);
    const b = a + rng.range(0.3, 3.8);
    for (const s of [-1, 1]) oval(c, x, z, r + s, r + s, '#31172835', 0.32, a, b);
  }
  for (let i = 0; i < 32000; i++) {
    c.fillStyle = i % 2 ? '#40172a30' : '#ffe59c52';
    const s = rng.range(0.08, 0.5);
    c.fillRect(rng.range(-w, w), rng.range(-w, w), s * rng.range(1, 3), s);
  }
}

function seal(c) {
  oval(c, 0, 0, 17, 17, INK);
  oval(c, 0, 0, 16.5, 16.5, '#a32228');
  oval(c, 0, 0, 15.7, 15.7, GOLD, 0.26);
  for (let i = 0; i < 24; i++) {
    c.rotate(TAU / 24);
    shape(c, '#ce4221', [-1, 11], [0, 15.3], [1, 11]);
  }
  oval(c, 0, 0, 11, 11, INK);
  for (const side of [1, -1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 11; i++) {
      c.rotate(0.18);
      shape(c, IVORY, [0, 12.8], [2.9, 14.4], [2.1, 12.7], [0.2, 12.1]);
      shape(c, GOLD, [0, 12.5], [2.4, 12.7], [2.6, 11.5], [1.2, 11.6]);
    }
    c.restore();
    c.save();
    c.scale(side, 1);
    shape(c, GOLD, [0, -8], [5, -6], [6.8, -2], [6, 4], [2.3, 8], [2.7, 2], [5, 0],
      [1.4, 1], [0, 5]);
    shape(c, '#b86522', [0, -4], [5, -3], [4, -2], [0, -1]);
    shape(c, IVORY, [0, -9.5], [2.6, -9], [0, -3]);
    c.restore();
  }
}

function sand(c) {
  oval(c, 0, 0, 56, 46, INK, 2.4);
  oval(c, 0, 0, 56, 46, GOLD, 1);
  oval(c, 0, 0, 52, 42, '#8b5038', 0.48);
  for (let i = 0; i < 48; i++) {
    const a = i * TAU / 48;
    c.save();
    c.translate(54 * Math.sin(a), 44 * Math.cos(a));
    c.rotate(-a);
    shape(c, INK, [-1.35, 0], [0, 0.92], [1.35, 0], [0, -0.92]);
    c.restore();
  }
  for (const s of [-1, 1]) {
    oval(c, s * 34, 0, 4.2, 4.2, INK, 0.7);
    oval(c, s * 34, 0, 5.7, 5.7, '#9d3a27', 0.32);
    for (const k of [-1, 1]) {
      oval(c, 29 * s, 24 * k, 4.5, 4.5, '#7d4330', 0.55);
      c.fillStyle = '#873a28';
      c.fillRect(7 * s, 31 * k - 9, 0.35, 18);
    }
    c.save();
    c.scale(1, s);
    for (const z of [34, 38, 42]) shape(c, IVORY, [-4, z], [0, z - 2], [4, z], [0, z - 0.6]);
    c.restore();
  }
  seal(c);
}

function speedway(c, rng) {
  function line(offset, width, tone, dash = []) {
    c.setLineDash(dash);
    c.strokeStyle = tone;
    c.lineWidth = width;
    c.beginPath();
    const r = TRACK.radius + offset;
    c.arc(TRACK.half, 0, r, -Math.PI / 2, Math.PI / 2);
    c.arc(-TRACK.half, 0, r, Math.PI / 2, Math.PI * 1.5);
    c.closePath();
    c.stroke();
    c.setLineDash([]);
  }
  line(0, 48, '#55272a');
  line(0, 44, '#ec9a45');
  line(0, TRACK.width, '#a64827');
  line(0, 35, '#bf5929');
  line(0, 19, '#ce7039');
  for (let i = 0; i < 155; i++) {
    const d = rng.range(-19, 19);
    line(d, rng.range(0.15, 0.68), i % 3 ? '#3c16202d' : '#ffd98952', [rng.range(26, 95), rng.range(4, 50)]);
  }
  line(0, 0.44, '#fee6a5', [7, 6]);
  for (const s of [-1, 1]) {
    line(s * 20, 2.6, '#a2181a');
    line(s * 20, 2.6, IVORY, [6, 6]);
    line(s * 22, 0.7, INK);
    for (let i = 0; i < 32; i++) {
      const { x, z, yaw } = station(i * 4, s * 13);
      c.save();
      c.translate(x, z);
      c.rotate(Math.PI / 2 - yaw);
      shape(c, IVORY, [-3, -3], [1, 0], [-3, 3], [0, 3], [4, 0], [0, -3]);
      c.restore();
    }
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) {
      c.fillStyle = (i + j) % 2 ? '#302536' : IVORY;
      c.fillRect(-63 * s + j * 2.5, s * 200 + i * 2.5 - 20, 2.55, 2.55);
    }
    c.fillStyle = '#784333';
    c.fillRect(205 * s - 16, -153, 32, 306);
    c.fillRect(-118, s * 136 - 13, 236, 26);
    for (const d of [-1, 1]) {
      c.fillStyle = '#422329';
      c.fillRect(205 * s + d * 1.4, -152, 0.8, 304);
      c.fillRect(-118, s * 136 + d * 1.4, 236, 0.8);
      oval(c, 140 * s, 31 * d, 31, 31, '#8b4733', 13);
      oval(c, 140 * s, 31 * d, 31, 31, '#4c2c2c', 1.2);
    }
    for (const x of [155, 205, 255]) {
      for (const z of [-1, 1]) oval(c, x * s, z * 82, 13, 13, '#592e2388', 0.9);
    }
  }
  c.fillStyle = '#703a2c';
  c.fillRect(-44, -181, 18, 118);
  c.fillStyle = '#eece72';
  for (const x of [-44, -26]) c.fillRect(x, -181, 1, 118);
}

function circuit(c, rng, rome) {
  if (!rome) speedway(c, rng);
  else chariots(c, rng);
  if (rome) return;
  for (const side of [-1, 1]) {
    oval(c, side * 39, 0, 39, 62, '#522837', 13);
    oval(c, side * 39, 0, 39, 62, '#88503c', 11);
    c.setLineDash([4, 5]);
    oval(c, side * 39, 0, 39, 62, '#ffe089', 0.6);
    c.setLineDash([]);
    for (const d of [-1, 1]) oval(c, side * 39, 0, 39 + d, 62 + d, '#3e2227', 0.4);
  }
  c.fillStyle = '#253f42';
  c.fillRect(-42, -87, 14, 40);
  c.fillStyle = '#ffad19';
  for (const x of [-42, -28]) c.fillRect(x - 0.5, -87, 1, 40);
  for (let i = 0; i < 5; i++) {
    const y = -73 + i * 4;
    shape(c, IVORY, [-40, y], [-35, y + 3], [-30, y], [-35, y + 1]);
  }
}

function chariots(c, rng) {
  const x = 91;
  const z = 79;
  oval(c, 0, 0, x, z, '#53313a', 21);
  oval(c, 0, 0, x, z, '#bf8044', 18);
  for (let i = 0; i < 180; i++) {
    const r = rng.range(-8.5, 8.5);
    const a = rng.range(0, TAU);
    oval(c, 0, 0, x + r, z + r, i % 3 ? '#561c214a' : '#ffc17033', rng.range(0.12, 0.57), a,
      a + rng.range(0.4, 2.4));
  }
  for (const d of [-9, 9]) {
    oval(c, 0, 0, x + d, z + d, INK, 1.5);
    c.setLineDash([5, 5]);
    oval(c, 0, 0, x + d, z + d, GOLD, 1.5);
    c.setLineDash([]);
  }
  for (let i = 0; i < 32; i++) {
    const a = i * TAU / 32;
    c.save();
    c.translate(x * Math.sin(a), z * Math.cos(a));
    c.rotate(-a);
    for (const d of [-2, 1]) shape(c, IVORY, [d, -3], [d + 2, 0], [d, 3], [d + 0.8, 0]);
    c.restore();
  }
}

function painted(rome, deck) {
  const width = deck ? 128 : rome ? 292 : 710;
  const el = document.createElement('canvas');
  el.width = el.height = deck ? 1536 : rome ? 2048 : 3072;
  const c = el.getContext('2d');
  const rng = createRng(983);
  c.setTransform(el.width / width, 0, 0, el.height / width, el.width / 2, el.height / 2);
  soil(c, width / 2, rng, deck ? SAND : rome ? '#865137' : '#bd794b');
  if (deck) sand(c);
  else circuit(c, rng, rome);
  scuff(c, width / 2, rng);
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return inked(withPuddles(new MeshLambertMaterial({ map, vertexColors: deck }),!rome));
}

export function makeDeck() {
  return painted(true, true);
}

export function dressDeck({ attributes: { uv, position, color, normal } }) {
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / 128, 0.5 - position.getZ(i) / 128);
    if (normal.getY(i) > 0.9) color.setXYZ(i, 1, 1, 1);
  }
}

export function surface(rome) {
  const width = rome ? 292 : 710;
  const mesh = new Mesh(new PlaneGeometry(width, width), painted(rome, false));
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  // Continue the earth under the skyline beyond the track. The boundary walls contain play.
  const apron = new Mesh(new PlaneGeometry(2300, 2300),
    inked(new MeshLambertMaterial({ color: rome ? 0x9a6339 : 0xa15130 })));
  apron.position.z = -0.15;
  mesh.add(apron);
  return mesh;
}
