// The booth itself: a striped kiosk with a counter, a ticket roll, a bell, a lamp and a roof like a hat.
import { arc, box, lathe, orbit, plate, rod, row, twin } from '../../parts/pieces.js';

export const BOOTH_COLORS = {
  cream: { hex: 0xcfc3a0, shine: 0.05, wear: 0.7, skin: 'scuffs' }, wine: { hex: 0x74343f, shine: 0.1, wear: 0.6 },
  dark: { hex: 0x2a2530, shine: 0.15, wear: 0.3 }, inside: { hex: 0x5b4c49, shine: 0, wear: 0.4 },
  brass: { hex: 0xb38b3e, shine: 0.7, wear: 0.4 }, wood: { hex: 0x74583a, shine: 0.05, wear: 0.7 },
  lamp: { hex: 0xffdf9a }, paper: { hex: 0xe8ddbd, shine: 0, wear: 0.15 },
    ticket: { hex: 0xc98a4a, shine: 0, wear: 0.1 },
  skin: { hex: 0xcb9a7c, shine: 0.05, wear: 0 }, blush: { hex: 0xb9735f, shine: 0.05, wear: 0 },
  white: { hex: 0xe6e0d2, shine: 0, wear: 0.05 }, vest: { hex: 0x74343f, shine: 0.05, wear: 0.15 },
  glass: { hex: 0xcfe0dc, shine: 0.9, wear: 0 }, mouth: { hex: 0x4a1b22, shine: 0, wear: 0 },
  felt: { hex: 0x3a4a3f, shine: 0, wear: 0.3 },
};

const [W, D] = [1.18, 0.98]; // half its width and depth
const stripes = Array.from({ length: 8 }, (_, i) => (
  box(i % 2 ? 'wine' : 'cream', [(W * 2) / 8 - 0.01, 1.36, 0.08], [-W + ((i + 0.5) * W * 2) / 8, 0.76, D],
    { cut: 0.012 })));
const sideStripes = Array.from({ length: 6 }, (_, i) => (
  box(i % 2 ? 'cream' : 'wine', [0.08, 1.36, (D * 2) / 6 - 0.01], [W, 0.76, -D + ((i + 0.5) * D * 2) / 6],
    { cut: 0.012 })));
const scallop = (i) => plate(i % 2 ? 'cream' : 'wine', [[-0.17, 0.16], [0.17, 0.16], ...arc(0, 0, 0.17, 0, -180, 6)],
  [0.03, 0.004, 'z'], [-W - 0.12 + 0.17 + i * 0.326, 3.1, D + 0.3]);

export const BOOTH = [
  box('dark', [W * 2 + 0.3, 0.12, D * 2 + 0.3], [0, 0.06, 0], { cut: 0.03 }),
  stripes, twin(...sideStripes),
  twin(box('wood', [0.16, 3.1, 0.16], [W, 1.6, D], { cut: 0.03 }), box('wood', [0.16, 3.1, 0.16], [W, 1.6, -D],
    { cut: 0.03 })),
  box('inside', [W * 2, 2.9, 0.06], [0, 1.55, -D], { cut: 0 }),
  twin(box('inside', [0.05, 1.7, D * 2 - 0.1], [W - 0.02, 2.3, 0], { cut: 0 })),
  // The counter and everything on it.
  box('wood', [W * 2 + 0.42, 0.1, 0.74], [0, 1.49, D + 0.06], { cut: 0.03 }),
  box('brass', [W * 2 + 0.44, 0.03, 0.05], [0, 1.45, D + 0.42]),
  lathe('brass', [[0.001, 0.17], [0.05, 0.16], [0.12, 0.1], [0.15, 0.02], [0.17, 0]], 'y', [-0.78, 1.54, D + 0.18]),
  rod('dark', [0.02, 0.02, 0.05, 'y', 8], [-0.78, 1.72, D + 0.18]),
  rod('ticket', [0.17, 0.17, 0.12, 'x', 18], [0.82, 1.72, D + 0.1]), rod('dark', [0.05, 0.05, 0.16, 'x', 10],
    [0.82, 1.72, D + 0.1]),
  plate('ticket', [[0, 0], [0.12, 0], [0.12, 0.42], [0, 0.42]], [0.01, 0, 'z'], [0.76, 1.12, D + 0.46],
    { turn: [0.06, 0, 0.1] }),
  row(3, [0, 0.13, 0], box('dark', [0.09, 0.012, 0.014], [0.8, 1.34, D + 0.475], { cut: 0 })),
  // The roof, its lamp and the sign.
  box('wine', [W * 2 + 0.44, 0.12, D * 2 + 0.6], [0, 3.24, 0.08], { cut: 0.03 }),
  box('cream', [W * 2 + 0.2, 0.42, D * 2 + 0.3], [0, 3.5, 0.02], { cut: 0.04, taper: [0.62, 0.62, 0] }),
  box('wine', [W * 1.3, 0.16, D * 1.3], [0, 3.76, 0.02], { cut: 0.04, taper: [0.5, 0.5, 0] }),
  rod('brass', [0.03, 0.05, 0.3, 'y', 8], [0, 3.95, 0]), rod('lamp', [0.09, 0.09, 0.16, 'y', 10], [0, 4.16, 0],
    { glow: true }),
  Array.from({ length: 8 }, (_, i) => scallop(i)),
  box('dark', [1.7, 0.4, 0.06], [0, 3.56, D + 0.18], { cut: 0.02, turn: [-0.16, 0, 0] }),
  box('cream', [1.6, 0.32, 0.02], [0, 3.56, D + 0.22], { cut: 0, turn: [-0.16, 0, 0], decal: 'till-sign' }),
  twin(rod('lamp', [0.05, 0.05, 0.07, 'z', 10], [0.95, 3.56, D + 0.2], { glow: true })),
  // Behind him: hooks with other people's keys, and rolls of tickets.
  row(6, [0.3, 0, 0], rod('brass', [0.03, 0.03, 0.05, 'z', 6], [0, 2.62, -D + 0.06])),
  row(6, [0.3, 0, 0], box('brass', [0.05, 0.16, 0.02], [0, 2.5, -D + 0.07], { cut: 0 })),
  box('wood', [1.9, 0.05, 0.22], [0, 2.1, -D + 0.12]),
  row(5, [0.34, 0, 0], rod('ticket', [0.13, 0.13, 0.12, 'z', 14], [0, 2.26, -D + 0.14])),
  rod('lamp', [0.07, 0.11, 0.14, 'y', 10], [0, 3.02, 0.3], { glow: true }),
  orbit(1, 'y', rod('dark', [0.01, 0.01, 0.2, 'y', 5], [0, 3.14, 0.3])),
];
