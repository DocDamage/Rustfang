// Shop signs, posters, roof grit and other surfaces that are not walls or windows.
import { fill, frame, hatch, INK, shape, stroke } from './ink.js';

const FULL = 256;

// Name, board colour, letter colour. Kept muddy so the fighters stay the brightest thing on the street.
export const SIGNS = [
  ['RUSTY SPANNER', '#3e4a4c', '#d8cfa6'], ['PAWN KING', '#5a4a6b', '#e3d9b4'],
  ['NOODLE PIT', '#b7a873', '#2a2430'], ['GRIME & SONS', '#55604a', '#d8cfa6'],
  ['LAST TYRE', '#2f2b35', '#b9c08f'], ['HOTEL NULL', '#c4bba0', '#4a3b5c'],
  ['CHEAP TEETH', '#6d8078', '#f0e8cb'], ['BOLT BANK', '#474253', '#c9b56a'],
];

// The other half are neon: name and the colour of the gas. Pale, so that no sign can be taken for a fighter.
export const NEON_SIGNS = [
  ['NIGHT LAUNDRY', '#9fe8dc'], ['FAT RAT DELI', '#ffdf9e'], ['NO REFUNDS', '#d9b8ff'], ['SCRAP 4 CASH', '#c8f0b0'],
  ['EELS! EELS!', '#a9e6c4'], ['TOOTH & NAIL', '#d9b8ff'], ['LUCKY GASKET', '#ffdf9e'], ['SLOW FOOD', '#9fe8dc'],
];

export function paintSign(c, rng, [name, board, letters]) {
  fill(c, board, 0, 0, FULL * 2, 128);
  fill(c, '#00000026', 0, 96, FULL * 2, 32);
  frame(c, rng, 10, 10, 492, 108, 5, letters);
  frame(c, rng, 2, 2, 508, 124, 8);
  c.font = '78px Rustfang, Impact, "Arial Black", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = INK;
  c.fillText(name, 260, 72, 450);
  c.fillStyle = letters;
  c.fillText(name, 256, 67, 450);
  // Chips and rust runs.
  for (let i = 0; i < 9; i++) fill(c, board, rng.range(30, 470), rng.range(24, 96), rng.range(3, 9), rng.range(2, 6));
  for (const x of [20, 486]) fill(c, INK, x, 60, 7, 7);
}

/** Bent glass tubes on a black board, with a dead stretch here and there. */
export function paintNeon(c, rng, [name, gas]) {
  fill(c, '#1b1724', 0, 0, FULL * 2, 128);
  frame(c, rng, 2, 2, 508, 124, 8);
  Object.assign(c, { textAlign: 'center', textBaseline: 'middle', lineJoin: 'round', strokeStyle: gas, lineWidth: 5 });
  c.font = '74px Rustfang, Impact, "Arial Black", sans-serif';
  c.lineWidth = 11;
  c.strokeText(name, 256, 67, 430);
  c.fillStyle = '#1b1724'; // leaves only the outside of each letter
  c.fillText(name, 256, 67, 430);
  c.lineWidth = 5;
  c.strokeRect(17, 17, 478, 94);
  for (let i = 0; i < 3; i++) {
    fill(c, '#1b1724', rng.range(30, 440), rng.next() < 0.5 ? 12 : 104, rng.range(14, 40), 11);
  }
}

function posters(c, rng) {
  const sheets = [[8, 20, 84, 120, '#c9bf9d', 'WANTED'], [98, 8, 74, 104, '#8d7f9c', 'LOST CAT'],
    [180, 28, 70, 116, '#93a083', 'FIGHT'], [30, 148, 90, 96, '#b5ad93', 'EAT'],
    [134, 126, 88, 116, '#7f8f92', 'OBEY?']];
  for (const [x, y, w, h, color, text] of sheets) {
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(rng.range(-0.08, 0.08));
    fill(c, color, -w / 2, -h / 2, w, h);
    fill(c, '#00000055', -w * 0.32, -h * 0.18, w * 0.64, h * 0.46);
    frame(c, rng, -w / 2, -h / 2, w, h, 4);
    c.fillStyle = INK;
    c.font = '24px Rustfang, Impact, sans-serif';
    c.textAlign = 'center';
    c.fillText(text, 0, -h * 0.28, w * 0.86);
    c.restore();
  }
}

function distantWindows(c, rng) {
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      const roll = rng.next();
      const color = roll < 0.1 ? '#d9c98a' : rng.pick(['#474650', '#3f434c', '#525058']);
      fill(c, color, col * 42.6 + 10, row * 42.6 + 9, 24, 27);
    }
    fill(c, '#00000022', 0, row * 42.6 + 40, FULL, 3);
  }
}

const EXTRA = {
  plain: () => {},
  far: distantWindows,
  posters: (c, rng) => {
    fill(c, '#8f8a80', 0, 0, FULL, FULL);
    posters(c, rng);
  },
  gravel: (c, rng) => {
    for (let i = 0; i < 420; i++) {
      const size = rng.range(2, 6);
      fill(c, rng.pick(['#0000001c', '#00000010', '#0000002c']), rng.range(0, FULL), rng.range(0, FULL), size, size);
    }
    // Tar seams between strips of felt.
    for (const at of [0, 128]) fill(c, '#00000040', 0, at, FULL, 6);
    fill(c, '#00000030', 90, 0, 5, 128);
    fill(c, '#00000030', 190, 128, 5, 128);
    fill(c, '#00000020', 150, 30, 70, 54);
  },
  grille: (c, rng) => {
    fill(c, '#94959a', 0, 0, FULL, FULL);
    c.fillStyle = '#2d2a33';
    c.beginPath();
    c.arc(128, 128, 104, 0, 7);
    c.fill();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      shape(c, '#6f7077', [[128, 128], [128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98],
        [128 + Math.cos(a + 0.62) * 98, 128 + Math.sin(a + 0.62) * 98]]);
    }
    c.strokeStyle = INK;
    c.lineWidth = 5;
    for (const r of [26, 52, 78, 104]) {
      c.beginPath();
      c.arc(128, 128, r, 0, 7);
      c.stroke();
    }
    for (const [x, y] of [[14, 14], [232, 14], [14, 232], [232, 232]]) fill(c, INK, x, y, 10, 10);
    frame(c, rng, 3, 3, 250, 250, 8);
  },
  ribs: (c, rng) => {
    for (let x = 0; x < FULL; x += 32) {
      fill(c, '#00000030', x, 0, 8, FULL);
      fill(c, '#00000012', x + 8, 0, 8, FULL);
    }
    for (let i = 0; i < 7; i++) fill(c, '#5a42343c', rng.range(0, 230), rng.range(0, 120), rng.range(5, 14), 130);
    hatch(c, rng, 20, 200, 160, 12, '#00000040');
  },
  hazard: (c, rng) => {
    fill(c, '#b8a04e', 0, 0, FULL, FULL);
    for (let x = -256; x < FULL; x += 64) shape(c, '#2a262e', [[x, 256], [x + 32, 256], [x + 288, 0], [x + 256, 0]]);
    for (let i = 0; i < 40; i++) fill(c, '#8a826e', rng.range(0, 250), rng.range(0, 250), rng.range(3, 14), 4);
    stroke(c, rng, 0, 4, FULL, 4, 8);
    stroke(c, rng, 0, 252, FULL, 252, 8);
  },
  graffiti: (c, rng) => {
    c.font = '120px Rustfang, Impact, "Arial Black", sans-serif';
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 16;
    c.strokeStyle = INK;
    c.strokeText('GRR', 128, 150, 230);
    c.fillStyle = '#a99ac0';
    c.fillText('GRR', 128, 150, 230);
    for (const x of [60, 134, 196]) fill(c, '#a99ac0', x, 148, 6, rng.range(20, 70));
    stroke(c, rng, 24, 196, 232, 178, 9, '#8fa07a');
  },
};

export function paintExtra(c, rng, name) {
  EXTRA[name](c, rng);
}
