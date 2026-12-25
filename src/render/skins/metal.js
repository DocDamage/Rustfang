// Repeating surfaces: plating, castings, machined faces, leather, cloth. Drawn clear, over the piece's own colour.
import {
  DARK, groove, hexBolt, louvres, PALE, rivet, rivets, scratches, shadeStrokes, SHEET, specks, wrapped,
} from './marks.js';

function scuffs(c, rng) {
  scratches(c, rng, 16, 90, 0.34);
  specks(c, rng, 26, DARK, 0.4, 5);
}

/** Interlocking armour plates with a hatch and vents. */
function panels(c, rng) {
  groove(c, [[0, 150], [170, 150], [210, 110], [380, 110], [420, 150], [512, 150]], 6);
  groove(c, [[0, 400], [290, 400], [325, 435], [430, 435], [465, 400], [512, 400]], 6);
  groove(c, [[120, 150], [120, 400]], 6);
  groove(c, [[340, 110], [340, 0]], 6);
  groove(c, [[340, 512], [340, 435]], 6);
  groove(c, [[420, 150], [420, 432]], 6);
  groove(c, [[160, 210], [340, 210], [360, 230], [360, 330], [340, 350], [160, 350], [160, 210]], 5);
  for (const [x, y] of [[180, 230], [338, 236], [180, 330], [336, 326]]) rivet(c, x, y, 7);
  groove(c, [[240, 280], [285, 280]], 9);
  louvres(c, 440, 190, 56, 120, 5);
  rivets(c, 20, 130, 150, 130, 4, 6);
  rivets(c, 20, 420, 270, 420, 6, 6);
  rivets(c, 362, 20, 362, 90, 3, 6);
  rivets(c, 100, 180, 100, 375, 5, 6);
  louvres(c, 40, 20, 110, 60, 3);
  shadeStrokes(c, rng, 128, 156, 60, 9);
  shadeStrokes(c, rng, 428, 340, 40, 6);
  shadeStrokes(c, rng, 220, 440, 70, 8);
  scratches(c, rng, 12, 70, 0.4);
}

function cast(c, rng) {
  specks(c, rng, 190, DARK, 0.45, 7);
  specks(c, rng, 110, PALE, 0.22, 5);
  groove(c, [[40, 40], [472, 40], [472, 472], [40, 472], [40, 40]], 9, 0.8);
  for (const [x, y] of [[92, 92], [420, 92], [92, 420], [420, 420]]) hexBolt(c, x, y, 24);
  for (const x of [170, 256, 342]) groove(c, [[x, 90], [x, 422]], 14, 0.7);
  shadeStrokes(c, rng, 60, 440, 90, 7, DARK, 0.4);
}

function machined(c, rng) {
  for (let y = 6; y < SHEET; y += 13) {
    c.globalAlpha = rng.range(0.05, 0.2);
    c.fillStyle = rng.next() < 0.5 ? DARK : PALE;
    c.fillRect(0, y, SHEET, rng.range(2, 5));
  }
  c.globalAlpha = 1;
  groove(c, [[0, 96], [SHEET, 96]], 8);
  groove(c, [[0, 416], [SHEET, 416]], 8);
  groove(c, [[256, 96], [256, 416]], 7);
  for (const x of [64, 192, 320, 448]) {
    hexBolt(c, x, 50, 17);
    hexBolt(c, x, 462, 17);
  }
  c.globalAlpha = 0.85;
  c.fillStyle = DARK;
  for (const x of [70, 326]) {
    c.beginPath();
    c.roundRect(x, 220, 116, 40, 20);
    c.fill();
  }
  c.globalAlpha = 1;
  scratches(c, rng, 14, 110, 0.4);
}

/** Dark mechanical filler: boxes, pipes and slots picked out in pale line. */
function works(c, rng) {
  const line = '#a79db0';
  c.strokeStyle = line;
  for (const [x, y, w, h] of [[26, 26, 190, 120], [250, 26, 236, 70], [250, 130, 110, 180], [392, 130, 94, 80],
    [26, 180, 190, 90], [26, 306, 90, 180], [150, 306, 66, 80], [250, 346, 236, 140], [392, 246, 94, 64]]) {
    c.globalAlpha = rng.range(0.1, 0.24);
    c.fillStyle = line;
    c.fillRect(x, y, w, h);
    c.globalAlpha = 0.5;
    c.lineWidth = 4;
    c.strokeRect(x, y, w, h);
    groove(c, [[x + w, y], [x + w, y + h], [x, y + h]], 7);
  }
  louvres(c, 48, 48, 146, 80, 4);
  louvres(c, 274, 366, 186, 100, 5);
  rivets(c, 270, 60, 466, 60, 5, 8);
  rivets(c, 46, 224, 196, 224, 4, 8);
  hexBolt(c, 440, 170, 22);
  hexBolt(c, 304, 180, 26);
  hexBolt(c, 304, 260, 26);
  for (const x of [52, 72, 92]) groove(c, [[x, 320], [x, 470]], 8);
}

function polish(c, rng) {
  for (let i = 0; i < 5; i++) {
    const [x, y] = [rng.range(0, 460), rng.range(0, 440)];
    wrapped(c, () => shadeStrokes(c, rng, x, y, 70, 6, DARK, 0.34));
  }
  specks(c, rng, 44, '#5a4636', 0.6, 7);
  scratches(c, rng, 12, 140, 0.4);
}

function grit(c, rng) {
  specks(c, rng, 130, '#8d8590', 0.4, 6);
  scratches(c, rng, 20, 60, 0.26);
}

function quilt(c) {
  for (let i = -2; i <= 4; i++) {
    groove(c, [[i * 128, 0], [i * 128 + 512, 512]], 6, 0.8);
    groove(c, [[i * 128 + 512, 0], [i * 128, 512]], 6, 0.8);
  }
  c.setLineDash([9, 9]);
  c.strokeStyle = '#d9c9a4';
  c.lineWidth = 3;
  c.globalAlpha = 0.55;
  for (let i = -2; i <= 4; i++) {
    c.beginPath();
    c.moveTo(i * 128 + 10, 0);
    c.lineTo(i * 128 + 522, 512);
    c.moveTo(i * 128 + 522, 0);
    c.lineTo(i * 128 + 10, 512);
    c.stroke();
  }
  c.setLineDash([]);
  c.globalAlpha = 1;
}

function mesh(c) {
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const [px, py] = [x * 64 + (y % 2) * 32, y * 64];
      c.fillStyle = DARK;
      wrapped(c, () => {
        c.beginPath();
        c.arc(px + 32, py + 32, 23, 0, 7);
        c.fill();
      });
    }
  }
}

/** Raised diamond plate. */
function tread(c) {
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const lean = (x + y) % 2 ? 1 : -1;
      const [cx, cy] = [x * 64 + 32, y * 64 + 32];
      const points = [[cx - 22, cy - 22 * lean], [cx + 22, cy + 22 * lean]];
      groove(c, points.map(([a, b]) => [a + 3, b + 4]), 13, 0.8);
      c.globalAlpha = 0.55;
      c.strokeStyle = PALE;
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(...points[0]);
      c.lineTo(...points[1]);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}

function hazard(c, rng) {
  c.fillStyle = '#e2b13a';
  c.fillRect(0, 0, SHEET, SHEET);
  c.fillStyle = DARK;
  for (let i = -4; i < 4; i++) {
    c.beginPath();
    [[i * 128, 512], [i * 128 + 64, 512], [i * 128 + 576, 0], [i * 128 + 512, 0]].forEach(([x, y]) => c.lineTo(x, y));
    c.fill();
  }
  c.globalCompositeOperation = 'destination-out';
  specks(c, rng, 120, '#000', 1, 14);
  c.globalCompositeOperation = 'source-over';
}

function cloth(c, rng) {
  for (let i = 0; i < SHEET; i += 16) {
    c.globalAlpha = rng.range(0.1, 0.24);
    c.fillStyle = DARK;
    c.fillRect(0, i, SHEET, 4);
    c.fillRect(i, 0, 4, SHEET);
  }
  for (let i = 0; i < 9; i++) {
    const [x, y, r] = [rng.range(0, SHEET), rng.range(0, SHEET), rng.range(18, 60)];
    c.fillStyle = i % 2 ? '#4c3d2e' : '#5c5a3a';
    c.globalAlpha = 0.2;
    wrapped(c, () => {
      c.beginPath();
      c.ellipse(x, y, r, r * 0.7, i, 0, 7);
      c.fill();
    });
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 4; i++) shadeStrokes(c, rng, 40 + i * 120, 60 + (i % 2) * 220, 70, 8, DARK, 0.42);
}

function rust(c, rng) {
  for (let i = 0; i < 16; i++) {
    const [x, y, w, h] = [rng.range(0, SHEET), rng.range(0, SHEET), rng.range(8, 40), rng.range(40, 190)];
    c.fillStyle = i % 3 ? '#8a4f2a' : '#4d2f24';
    c.globalAlpha = rng.range(0.3, 0.6);
    wrapped(c, () => {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w, y + rng.range(0, 8));
      c.lineTo(x + w * 0.55, y + h);
      c.fill();
    });
  }
  c.globalAlpha = 1;
  specks(c, rng, 80, '#6b3d25', 0.7, 13);
  scratches(c, rng, 14, 90, 0.4);
}

/** `size` is how many metres one sheet covers. */
export const SURFACES = {
  scuffs: { size: 1.1, paint: scuffs }, panels: { size: 1.05, paint: panels }, cast: { size: 0.44, paint: cast },
  machined: { size: 0.46, paint: machined }, works: { size: 0.62, paint: works }, polish: { size: 0.8, paint: polish },
  grit: { size: 0.4, paint: grit }, quilt: { size: 0.3, paint: quilt }, mesh: { size: 0.22, paint: mesh },
  tread: { size: 0.42, paint: tread }, hazard: { size: 0.44, paint: hazard }, cloth: { size: 0.7, paint: cloth },
  rust: { size: 1, paint: rust },
};
