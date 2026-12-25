// Round things: the refinery's tanks, columns and flare, and what is left of the funfair.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { around, band, lid, rod } from './round.js';

const SIDES = 20;
const RIM = 0.97; // drawn just inside the corners of the solid shape
const RUST = 0x86604a;
const CREAM = 0xd8cca6;
const PLUM = 0x6d4f82;
const MUSTARD = 0xb8923f;
const TEAL = 0x4f7a78;

/** A ring standing proud of the wall. */
function hoop(q, x, z, r, y, tall, out, hex, shade = 1) {
  band(q, x, z, r + out, r + out, y, y + tall, SIDES, (i) => [hex, shade * (i % 2 ? 0.94 : 1)]);
  band(q, x, z, r + out, r, y + tall, y + tall, SIDES, () => [hex, shade * 1.15]);
  band(q, x, z, r, r + out, y, y, SIDES, () => [hex, shade * 0.6]);
}

function railing(q, x, z, r, y, hex) {
  for (let i = 0; i < SIDES; i++) {
    const [ax, az] = around(x, z, r, i / SIDES);
    const [bx, bz] = around(x, z, r, (i + 1) / SIDES);
    rod(q, [ax, y, az], [ax, y + 1.1, az], 0.04, hex);
    for (const up of [0.55, 1.1]) rod(q, [ax, y + up, az], [bx, y + up, bz], 0.035, hex);
  }
}

function fuel(q, { x, z, r: wide }, h, rng) {
  const r = wide * RIM;
  const hex = rng.pick([CREAM, LOOK.metal, 0x8f9a86]);
  band(q, x, z, r, r, 0, h * 0.42, SIDES, () => [hex, rng.range(0.82, 1), UV.extra('ribs')]);
  band(q, x, z, r + 0.02, r + 0.02, h * 0.42, h * 0.58, SIDES, () => [0xffffff, 0.92, UV.extra('hazard')]);
  band(q, x, z, r, r, h * 0.58, h, SIDES, () => [hex, rng.range(0.86, 1.05), UV.extra('ribs')]);
  for (const y of [0, h * 0.42 - 0.15, h * 0.58, h - 0.35]) hoop(q, x, z, r, y, 0.3, 0.14, LOOK.metalDark, 1.2);
  // Rust runs down from the rim.
  for (let i = 0; i < 9; i++) {
    const at = rng.next();
    const [ax, az] = around(x, z, r + 0.03, at);
    const [bx, bz] = around(x, z, r + 0.03, at + rng.range(0.004, 0.014));
    const low = h - rng.range(1.5, h * 0.4);
    q.quad([ax, low, az], [bx, low, bz], [bx, h - 0.35, bz], [ax, h - 0.35, az], RUST, 0.8);
  }
  band(q, x, z, r, r * 0.34, h, h + 0.02, SIDES, (i) => [hex, i % 2 ? 1 : 0.92, UV.extra('ribs')]);
  lid(q, x, z, r * 0.36, h + 0.03, SIDES, LOOK.metalDark, 1.1);
  railing(q, x, z, r - 0.25, h, MUSTARD);
  // Stairs wind round it.
  const steps = Math.round(h / 0.42);
  for (let i = 0; i < steps; i++) {
    const at = 0.1 + (i / steps) * 0.42;
    const y = (i / steps) * h;
    const [ax, az] = around(x, z, r + 0.05, at);
    const [bx, bz] = around(x, z, r + 1.05, at);
    rod(q, [ax, y, az], [bx, y, bz], 0.13, LOOK.metal, 1.1);
    if (i % 3 === 0) rod(q, [bx, y, bz], [bx, y + 1.1, bz], 0.035, MUSTARD);
  }
}

function column(q, { x, z, r: wide }, h, rng) {
  const r = wide * RIM;
  const levels = Math.round(h / 5.2);
  for (let i = 0; i < levels; i++) {
    const [y0, y1] = [(i / levels) * h, ((i + 1) / levels) * h];
    const hex = i % 2 ? LOOK.metal : LOOK.tank;
    band(q, x, z, r, r, y0, y1, SIDES, () => [hex, rng.range(0.84, 1.08), UV.extra('ribs')]);
    hoop(q, x, z, r, y1 - 0.4, 0.4, 0.55, LOOK.metalDark, 1.3);
    if (i < levels - 1) railing(q, x, z, r + 0.5, y1, MUSTARD);
  }
  hoop(q, x, z, r, 0, 0.9, 0.3, LOOK.pavement, 0.9);
  lid(q, x, z, r, h, SIDES, LOOK.metal, 1.1);
  band(q, x, z, r * 0.5, r * 0.3, h, h + 1.6, SIDES, () => [LOOK.metalDark, 1.2]);
  lid(q, x, z, r * 0.3, h + 1.6, SIDES, 0x17131c);
  for (const [at, hex, out] of [[0.08, RUST, 0.55], [0.13, LOOK.tank, 0.5], [0.61, TEAL, 0.6], [0.83, RUST, 0.45]]) {
    const [px, pz] = around(x, z, r + out, at);
    const top = h * (0.6 + at * 0.35);
    rod(q, [px, 0, pz], [px, top, pz], 0.24, hex);
    const [ix, iz] = around(x, z, r - 0.2, at);
    rod(q, [px, top, pz], [ix, top, iz], 0.24, hex, 0.9);
  }
}

/** A thin stack in a lattice of steel. The flame at its mouth is an effect. */
function flare(q, { x, z, r }, h) {
  band(q, x, z, r * 0.42, r * 0.32, 0, h, 10, (i) => [i % 2 ? LOOK.metal : LOOK.metalDark, 1.1]);
  band(q, x, z, r * 0.32, r * 0.6, h, h + 1.2, 10, (i) => [0x3a2f2c, i % 2 ? 1 : 0.8]);
  const leg = (i, y) => {
    const [px, pz] = around(x, z, r * (0.96 - (y / h) * 0.4), i / 4 + 0.125);
    return [px, y, pz];
  };
  const floors = 9;
  for (let k = 0; k < floors; k++) {
    const [y0, y1] = [(k / floors) * (h - 1), ((k + 1) / floors) * (h - 1)];
    for (let i = 0; i < 4; i++) {
      rod(q, leg(i, y0), leg(i, y1), 0.13, k % 2 ? CREAM : RUST);
      rod(q, leg(i, y1), leg(i + 1, y1), 0.08, LOOK.metal);
      rod(q, leg(i, y0), leg(i + 1, y1), 0.06, LOOK.metal, 0.9);
      rod(q, leg(i + 1, y0), leg(i, y1), 0.06, LOOK.metal, 0.9);
    }
  }
}

function tent(q, { x, z, r: wide }, h) {
  const r = wide * RIM;
  const n = 24;
  const eaves = h * 0.45;
  const stripe = (i) => (i % 2 ? CREAM : PLUM);
  band(q, x, z, r, r, 0, eaves, n, (i) => [stripe(i), 0.86]);
  band(q, x, z, r + 0.5, r * 0.45, eaves, h * 0.78, n, (i) => [stripe(i), 1.05]);
  band(q, x, z, r * 0.45, 0.25, h * 0.78, h, n, (i) => [stripe(i), 1.12]);
  // Scalloped edge.
  for (let i = 0; i < n; i++) {
    const [[ax, az], [bx, bz], [cx, cz]] = [0, 1, 0.5].map((k) => around(x, z, r + 0.52, (i + k) / n));
    q.quad([ax, eaves, az], [cx, eaves - 1.1, cz], [cx, eaves - 1.1, cz], [bx, eaves, bz], i % 2 ? MUSTARD : TEAL);
  }
  const [dx, dz] = around(x, z, r + 0.04, 0.5 / n);
  rod(q, [x, h, z], [x, h + 3, z], 0.09, LOOK.metalDark);
  q.quad([x, h + 1.9, z], [x + 2, h + 2.3, z + 0.3], [x + 2, h + 2.4, z + 0.3], [x, h + 3, z], MUSTARD);
  q.quad([x, h + 3, z], [x + 2, h + 2.4, z + 0.3], [x + 2, h + 2.3, z + 0.3], [x, h + 1.9, z], MUSTARD, 0.8);
  for (let i = 0; i < 3; i++) { // three ways in, all dark
    const [px, pz] = [dx - x, dz - z];
    const turn = (i / 3) * Math.PI * 2;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const at = (side, y) => {
      const [mx, mz] = [px * c + pz * s, pz * c - px * s];
      const long = Math.hypot(mx, mz);
      return [x + mx + (mz / long) * side, y, z + mz - (mx / long) * side];
    };
    q.quad(at(-1.5, 0.15), at(1.5, 0.15), at(0.3, 3.6), at(-0.3, 3.6), 0x17131c);
  }
  for (let i = 0; i < 12; i++) { // guy ropes
    const [ax, az] = around(x, z, r + 0.5, i / 12);
    const [bx, bz] = around(x, z, r + 2.2, i / 12);
    rod(q, [ax, eaves, az], [bx, 0.15, bz], 0.035, CREAM, 0.8);
  }
}

function horse(q, x, z, r, share, y, hex) {
  const [px, pz] = around(x, z, r, share);
  const [fx, fz] = around(0, 0, 1, share + 0.25); // which way it gallops
  const at = (along, up) => [px + fx * along, y + up, pz + fz * along];
  rod(q, at(-0.95, 0), at(0.85, 0.05), 0.36, hex);
  rod(q, at(0.7, 0.1), at(1.25, 1), 0.22, hex, 1.1);
  rod(q, at(1.1, 1), at(1.75, 0.75), 0.17, hex, 1.1);
  for (const [from, to] of [[0.65, 1.5], [0.5, 0.95], [-0.8, -1.5], [-0.65, -0.9]]) {
    rod(q, at(from, -0.2), at(to, -1.1), 0.09, hex, 0.9);
  }
  rod(q, at(-0.9, 0.2), at(-1.5, -0.4), 0.09, LOOK.metalDark);
  rod(q, at(-0.2, 0.36), at(0.3, 0.4), 0.3, MUSTARD);
  rod(q, [px, 0.5, pz], [px, 6, pz], 0.06, 0xd9b45a, 1.2);
}

/** Drawn about its own middle, because it turns. */
function carousel(q, { r: wide }, h) {
  const r = wide * RIM;
  const n = 16;
  band(q, 0, 0, r, r, 0, 0.7, n, (i) => [i % 2 ? PLUM : MUSTARD, 1]);
  lid(q, 0, 0, r, 0.7, n, 0x9a7d57, 1.05);
  band(q, 0, 0, 2.6, 2.6, 0.7, 6, n, (i) => [i % 2 ? 0xa9c6cc : CREAM, 1.05]);
  for (const y of [1.2, 3.3, 5.4]) hoop(q, 0, 0, 2.6, y, 0.2, 0.08, 0xd9b45a, 1.1);
  lid(q, 0, 0, r, 5.6, n, 0x5a4a6b, 0.8, false);
  band(q, 0, 0, r, r, 5.6, 6.6, n, (i) => [i % 2 ? CREAM : TEAL, 1.05]);
  band(q, 0, 0, r + 0.3, 0.4, 6.6, h, n, (i) => [i % 2 ? CREAM : PLUM, 1.1]);
  for (let i = 0; i < n; i++) {
    const [ax, az] = around(0, 0, r + 0.05, (i + 0.5) / n);
    rod(q, [ax, 5.95, az], [ax, 6.25, az], 0.15, i % 3 ? 0xffe3a0 : 0x4a4752, 1.2);
  }
  for (let i = 0; i < 9; i++) horse(q, 0, 0, i % 2 ? 4.3 : 5.7, i / 9, 2.2 + (i % 3) * 0.5,
    [CREAM, 0x7a6a8a, 0x6d5a48][i % 3]);
}

const DRAW = { fuel, column, flare, tent, carousel };

export function drawDrum(q, b) {
  DRAW[b.kind](q, b.round, b.y1, createRng(Math.round(b.x0 * 91 + b.z0 * 17 + 4000)));
}
