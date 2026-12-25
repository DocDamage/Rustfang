// Everything that can be placed in a stunt arena. Sizes are [least, most, usual] in metres: w across, l along, h high.
const HALF_PI = Math.PI / 2;
const DECK = 3;

/** An arc that starts flat, runs `l` metres and rises `h`. */
function arcOver(l, h) {
  const radius = (l * l + h * h) / (2 * h);
  return { radius, angle: Math.atan2(l, radius - h) };
}

const arcHeight = (radius) => (u) => radius - Math.sqrt(Math.max(0, radius * radius - u * u));
const slicesFor = (length) => Math.max(4, Math.min(12, Math.round(length / 1.2)));

export const PIECES = {
  block: { name: 'Block', sizes: { w: [2, 60, 10], l: [2, 60, 10], h: [1, 40, 6] },
    build: (s, p) => s.block(0, 0, p.w / 2, p.l / 2, 0, p.h) },
  wedge: { name: 'Straight ramp', sizes: { w: [4, 40, 12], l: [4, 60, 18], h: [1, 20, 6] },
    build: (s, p) => s.block(0, 0, p.w / 2, p.l / 2, 0, p.h, { wedge: true }) },
  kicker: { name: 'Kicker', sizes: { w: [5, 40, 12], l: [6, 40, 15], h: [1.5, 18, 6] },
    build(s, p) {
      const { radius, angle } = arcOver(p.l, p.h);
      const c = s.curve({ kind: 'sheet', profile: 'arc', radius, angle, half: p.w / 2, long: p.l, tall: p.h }, 0,
        -p.l / 2);
      s.fillSheet(c, 0, p.l, arcHeight(radius), slicesFor(p.l), (at, half, top, under) => (
        s.block(0, at - p.l / 2, p.w / 2, half, 0, top, { under })));
    } },
  quarter: { name: 'Quarter-pipe', sizes: { w: [6, 80, 24], l: [2, 20, 4], h: [4, 18, 9] },
    build(s, p) {
      const start = -(p.h + p.l) / 2;
      const c = s.curve({ kind: 'sheet', profile: 'arc', radius: p.h, angle: HALF_PI, half: p.w / 2, long: p.h,
        tall: p.h }, 0, start);
      s.fillSheet(c, 0, p.h, arcHeight(p.h), slicesFor(p.h), (at, half, top, under) => (
        s.block(0, start + at, p.w / 2, half, 0, top, { under })));
      s.block(0, start + p.h + p.l / 2, p.w / 2, p.l / 2, 0, p.h, { under: c });
    } },
  halfpipe: { name: 'Half-pipe', sizes: { w: [4, 40, 12], l: [10, 140, 50], h: [4, 18, 8] },
    build(s, p) {
      const floor = p.w / 2;
      const c = s.curve({ kind: 'sheet', profile: 'valley', radius: p.h, angle: HALF_PI, floor, half: p.l / 2,
        long: floor + p.h, tall: p.h }, 0, 0, HALF_PI);
      for (const side of [1, -1]) {
        s.fillSheet(c, 0, p.h, arcHeight(p.h), slicesFor(p.h), (at, half, top, under) => (
          s.block(side * (floor + at), 0, half, p.l / 2, 0, top, { under })));
        s.block(side * (floor + p.h + DECK / 2), 0, DECK / 2, p.l / 2, 0, p.h, { under: c });
      }
    } },
  bowl: { name: 'Bowl', sizes: { w: [10, 60, 24], h: [4, 16, 8] },
    build(s, p) {
      const inner = p.w / 2;
      const sweep = Math.PI - Math.min(0.9, 6 / inner);
      const c = s.curve({ kind: 'ring', profile: 'arc', radius: p.h, angle: HALF_PI, inner, sweep, long: p.h,
        tall: p.h });
      const height = arcHeight(p.h);
      const slices = 5;
      for (let i = 1; i < slices; i++) {
        const from = (i / slices) * p.h;
        const top = height(from) - 0.35;
        if (top > 0.25) s.fillRing(c, inner + from, inner + from + p.h / slices, top, sweep, 20);
      }
      s.fillRing(c, inner + p.h, inner + p.h + DECK, p.h, sweep, 20);
    } },
  bank: { name: 'Banked turn', sizes: { w: [6, 24, 12], l: [6, 60, 16] },
    build(s, p) {
      const angle = 1.0;
      const radius = p.w / Math.sin(angle);
      const c = s.curve({ kind: 'ring', profile: 'arc', radius, angle, inner: p.l, sweep: Math.PI / 4, long: p.w,
        tall: radius * (1 - Math.cos(angle)) });
      const height = arcHeight(radius);
      const slices = 6;
      for (let i = 1; i < slices; i++) {
        const from = (i / slices) * p.w;
        const top = height(from) - 0.35;
        if (top > 0.25) s.fillRing(c, p.l + from, p.l + from + p.w / slices, top, Math.PI / 4, 7);
      }
    } },
  loop: { name: 'Loop', sizes: { w: [7, 16, 10], h: [14, 40, 24] },
    build(s, p) {
      const radius = p.h / 2;
      const shift = p.w + 1.5;
      const c = s.curve({ kind: 'loop', radius, half: p.w / 2, shift }, -shift / 2);
      s.fillShell(c, radius, p.w / 2, (across, along, hx, hz, y0, y1, under) => (
        s.block(across - shift / 2, along, hx, hz, y0, y1, { under })), (share) => shift * share);
    } },
  tunnel: { name: 'Tunnel', sizes: { l: [10, 120, 40], h: [10, 26, 14] },
    build(s, p) {
      const radius = p.h / 2;
      const c = s.curve({ kind: 'sheet', profile: 'circle', radius, half: p.l / 2, long: radius, tall: p.h }, 0, 0,
        HALF_PI);
      s.fillShell(c, radius, p.l / 2, (across, along, hx, hz, y0, y1, under) => (
        s.block(along, across, hz, hx, y0, y1, { under })));
    } },
  hill: { name: 'Hump', sizes: { w: [6, 60, 14], l: [10, 80, 26], h: [1, 14, 4] },
    build(s, p) {
      const length = p.l / 2;
      const c = s.curve({ kind: 'sheet', profile: 'hill', height: p.h, length, half: p.w / 2, long: length,
      tall: p.h });
      const height = (u) => (p.h / 2) * (1 + Math.cos((Math.PI * u) / length));
      s.fillSheet(c, -length, length, height, slicesFor(p.l) + 4, (at, half, top, under) => (
        s.block(0, at, p.w / 2, half, 0, top, { under })));
    } },
  pad: { name: 'Launch pad', sizes: { w: [3, 12, 5], h: [6, 45, 18] },
    build: (s, p) => s.zone('pad', 0, 0, p.w / 2, p.w / 2, { height: p.h }) },
  strip: { name: 'Boost strip', sizes: { w: [4, 20, 8], l: [4, 40, 12] },
    build: (s, p) => s.zone('strip', 0, 0, p.w / 2, p.l / 2) },
  hoop: { name: 'Hoop', sizes: { w: [6, 24, 11], h: [4, 40, 12] },
    build: (s, p) => s.zone('hoop', 0, 0, p.w / 2, 0, { middle: p.y + p.h }) },
  bars: { name: 'Swing bars', sizes: { w: [6, 30, 12], l: [0, 60, 14], h: [6, 40, 11] },
    build(s, p) {
      const count = 1 + Math.round(p.l / 12);
      for (let i = 0; i < count; i++) {
        const along = count === 1 ? 0 : -p.l / 2 + (i * p.l) / (count - 1);
        const high = p.h + (i % 2) * 2;
        s.bar(-p.w / 2, along, p.w / 2, along, high);
        for (const side of [-1, 1]) s.block(side * (p.w / 2 + 0.35), along, 0.35, 0.35, 0, high + 0.8);
      }
    } },
  rope: { name: 'Rope swing', sizes: { l: [5, 24, 10], h: [9, 40, 16] },
    build(s, p) {
      s.block(0, 0, 0.45, 0.45, 0, p.h + 1);
      s.block(0, 3.5, 0.3, 3.4, p.h, p.h + 0.7);
      s.rope(0, 6.4, p.h, Math.min(p.l, p.h - 2.5));
    } },
  dummy: { name: 'Dummy', sizes: {}, build: (s) => s.home('') },
  spar: { name: 'Sparring dummy', sizes: {}, build: (s) => s.home('swing') },
  pitcher: { name: 'Tyre thrower', sizes: {}, build: (s) => s.home('pitch') },
};

export const KINDS = Object.keys(PIECES);

const tidy = (v, least, most, usual) => (Number.isFinite(v) ? Math.max(least, Math.min(most, v)) : usual);

/** A safe copy of a piece: known kind, sizes within limits, inside the arena. Returns null for anything else. */
export function tidyPiece(raw, reach) {
  if (!raw || !Object.hasOwn(PIECES, raw.k)) return null;
  const piece = { k: raw.k, x: tidy(raw.x, -reach, reach, 0), y: tidy(raw.y, 0, 60, 0), z: tidy(raw.z, -reach, reach,
  0),
    r: tidy(raw.r, -3600, 3600, 0) % 360 };
  for (const [size, [least, most, usual]] of Object.entries(PIECES[raw.k].sizes)) {
    piece[size] = tidy(raw[size], least, most, usual);
  }
  return piece;
}
