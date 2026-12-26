// Tiers, sun shades, gatehouses and the imperial box. Angles increase clockwise from the throne.
const STONE = 0xdcb683;
const PALE = 0xffe4ad;
const CLAY = 0x99553f;
const SHADE = 0x482938;
const RED = 0x9e1431;
const BLUE = 0x135568;
const GOLD = 0xffb92e;
const TAU = Math.PI * 2;

function guardian(draw, s) {
  const x = 23 * s;
  const z = 105;
  const gold = 0xd38a29;
  const bronze = 0x795038;
  const part = (dx, y, dz, w, h, l, color, roll = 0) =>
    draw(x + s * dx, 22 + y, z + dz, w, h, l, color, 0, 0, roll * s);
  for (const k of [-1, 1]) {
    part(k * 1.4, 3, 0, 1.9, 6.6, 2.3, bronze, -0.09 * k);
    part(k * 1.45, 1, -0.6, 2.1, 2, 3.4, gold);
    part(k * 2.9, 9, 0, 2, 4.6, 2, bronze, -k * 0.3);
    part(k * 2.9, 11, 0, 3.4, 2, 4, GOLD, -k * 0.25);
  }
  part(0, 9, 0, 5.2, 6.8, 3.6, gold);
  part(0, 7, 0, 6, 1, 4, SHADE);
  part(0, 13.9, 0, 3.9, 4.7, 3.7, GOLD);
  part(0, 13.8, -2, 3.5, 1.1, 0.4, SHADE);
  part(0, 13, -2.2, 0.44, 2.2, 0.42, GOLD);
  part(0, 17.2, 0, 1, 2.7, 6, RED);
  part(4.4, 10, -2, 0.5, 20, 0.5, gold);
  part(4.4, 20, -2, 1.4, 1.4, 1, PALE, Math.PI / 4);
  draw(x - s * 3, 7 + 22, z - 2, 8.6, 0.9, 8.6, GOLD, 0, Math.PI / 2, 0, true);
  draw(x - s * 3, 29, z - 2.4, 7.4, 0.9, 7.4, RED, 0, Math.PI / 2, 0, true);
  part(-3, 7, -3, 3, 3, 1.2, GOLD, 0.785);
}

export function marble(draw) {
  for (let i = 0; i < 64; i++) {
    const a = i * TAU / 64;
    const x = Math.sin(a);
    const z = Math.cos(a);
    const tone = (i >> 3) % 2 ? RED : BLUE;
    const at = (r, y, w, h, l, hue, dx = 0, roll = 0, tilt = 0) =>
      draw(x * r + z * dx, y, z * (r - 11) - x * dx, w, h, l, hue, a, tilt, roll);
    at(130, 9, 13.2, 18, 5, CLAY);
    at(139.8, 6.5, 15, 13, 1, CLAY);
    at(138.5, 13, 15, 0.9, 3.2, STONE);
    at(130, 17, 14, 2.2, 6, STONE);
    at(129, 25, 2.7, 16, 4.5, PALE);
    at(129, 20, 3.6, 1, 5, CLAY);
    at(129, 27, 3.7, 1, 5, GOLD);
    at(130, 33, 14, 4, 5.4, STONE);
    at(130, 35, 14, 0.8, 6, PALE);
    at(130, 35.8, 14, 0.6, 6, GOLD);
    // The voussoirs rise from the pier to the keystone between adjacent piers.
    for (let j = -2; j <= 2; j++) {
      const t = j * 0.57;
      at(129.7, 26 + 5.5 * Math.cos(t), 3.55, 2.1, 4.4, j ? STONE : PALE, 6.2 + Math.sin(t) * 5.1, -t);
    }
    if (i % 16 !== 0) {
      for (let j = 0; j < 3; j++) {
        at(104.8 + j * 8, 5.2 + 5 * j, 11, 0.42, 5, j === 1 ? CLAY : STONE);
        at(108 + j * 8, 6.1 + 5 * j, 11, 0.46, 0.5, SHADE);
      }
    }
    if (i % 4 !== 0) {
      at(120.5, 36.5, 13, 0.48, 25, i % 4 === 2 ? PALE : tone, 0, 0, -0.25);
      at(108.4, 32, 11.2, 3.4, 0.44, tone);
      at(108.4, 30.3, 11.2, 0.45, 0.48, GOLD);
      at(131, 37, 0.65, 10, 0.65, SHADE);
    } else {
      at(126.2, 27, 6.8, 16, 0.44, tone);
      at(126, 19, 4.8, 4.8, 0.5, tone, 0, 0.785);
      at(125.8, 27, 4, 4, 0.45, GOLD, 0, 0.785);
      at(125.5, 27, 2.5, 2.5, 0.45, tone, 0, 0.785);
    }
    if (i % 16 === 0) {
      for (const s of [-1, 1]) {
        at(105, 9, 5.8, 18, 8, STONE, s * 11);
        at(105, 18, 7.4, 2, 9, GOLD, s * 11);
        at(105, 22, 5, 7, 5, tone, s * 11);
      }
      at(105, 21, 23, 4, 8, CLAY);
      at(105, 23.3, 20, 1, 9, PALE);
      at(100.6, 20.8, 3.7, 3.7, 0.9, GOLD, 0, 0.785);
    }
  }
  for (const s of [-1, 1]) {
    guardian(draw, s);
    for (let i = 0; i < 12; i++) draw(s * 33, 3.3, (i - 5.5) * 1.2, 0.26, 6.6, 0.26, SHADE);
    for (const k of [-1, 1]) {
      draw(s * 16, 3.5, k * 16, 2.2, 7, 13.1, CLAY);
      draw(s * 16, 6, k * 16, 2.5, 0.8, 13.5, GOLD);
    }
    draw(0, 8.04, s * 23, 12, 0.08, 6, SHADE);
    draw(s * 34, 8.1, 0, 5, 0.28, 5, 0x572b17, 0, 0, 0, true);
    draw(s * 11, 28, 117, 2, 22, 2, PALE, 0, 0, 0, true);
    draw(s * 11, 38, 117, 4, 1.5, 4, GOLD);
    draw(s * 6.9, 26, 116, 3.9, 16, 1, RED);
    draw(s * 6.9, 28, 115, 2.4, 2.4, 0.7, GOLD, 0, 0, 0.785);
  }
  for (let i = -4; i <= 4; i++) draw(i * 3, 39, 111, 3.1, 1, 20, i % 2 ? RED : PALE, 0, 0.1);
  draw(0, 40, 101, 29, 1, 1, GOLD);
  draw(0, 27, 113.6, 9, 1, 1, GOLD);
  draw(0, 24, 113.4, 6, 7, 1, RED);
  draw(0, 18, 108, 10, 2, 14, RED);
}
