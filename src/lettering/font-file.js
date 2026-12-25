// Packs glyphs into a font file, table by table, the way browsers expect one.
const NAME = 'Rustfang';

function bytes() {
  const list = [];
  const at = {
    list,
    u8: (...all) => { for (const v of all) list.push(v & 255); return at; },
    u16: (...all) => { for (const v of all) list.push((v >> 8) & 255, v & 255); return at; },
    u32: (...all) => { for (const v of all) at.u16(v >>> 16, v); return at; },
    pad: () => { while (list.length % 4) list.push(0); return at; },
  };
  return at;
}

/** `shapes` are closed runs of [x, y] corners in font units. */
function outline({ shapes }) {
  const out = bytes();
  if (!shapes.length) return out.list;
  const points = shapes.flat();
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  out.u16(shapes.length, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  let last = -1;
  for (const shape of shapes) out.u16(last += shape.length);
  out.u16(0);
  points.forEach((_, i) => out.u8(i ? 1 : 0x41)); // corners only, and the shapes overlap
  for (const line of [xs, ys]) line.forEach((v, i) => out.u16(v - (i ? line[i - 1] : 0)));
  return out.pad().list;
}

function nameTable() {
  const words = [[1, NAME], [2, 'Regular'], [4, NAME], [6, NAME]];
  const out = bytes().u16(0, words.length, 6 + words.length * 12);
  let from = 0;
  for (const [id, word] of words) {
    out.u16(3, 1, 0x409, id, word.length * 2, from);
    from += word.length * 2;
  }
  for (const [, word] of words) for (const ch of word) out.u16(ch.charCodeAt(0));
  return out.list;
}

function sum(list) {
  let total = 0;
  for (let i = 0; i < list.length; i += 4) {
    const [a, b = 0, c = 0, d = 0] = list.slice(i, i + 4);
    total = (total + ((a << 24) | (b << 16) | (c << 8) | d)) >>> 0;
  }
  return total;
}

/** `glyphs` are { codes, wide, shapes }, the first standing in for anything missing. Returns the finished file. */
export function packFont(glyphs, { em, up, down, tall }) {
  const n = glyphs.length;
  const drawn = glyphs.map(outline);
  const all = glyphs.flatMap(({ shapes }) => shapes.flat());
  const [x0, y0] = [0, 1].map((k) => Math.min(...all.map((p) => p[k])));
  const [x1, y1] = [0, 1].map((k) => Math.max(...all.map((p) => p[k])));
  const widest = Math.max(...glyphs.map(({ wide }) => wide));
  const codes = glyphs.flatMap((glyph, i) => glyph.codes.map((code) => [code, i])).sort((a, b) => a[0] - b[0]);

  const loca = bytes().u32(0);
  let end = 0;
  for (const list of drawn) loca.u32(end += list.length);
  const cmap = bytes().u16(0, 1, 3, 10).u32(12).u16(12, 0).u32(16 + codes.length * 12, 0, codes.length);
  for (const [code, i] of codes) cmap.u32(code, code, i);
  const hmtx = bytes();
  for (const { wide, shapes } of glyphs) hmtx.u16(wide, shapes.length ? Math.min(...shapes.flat().map(([x]) => x)) : 0);

  const tables = {
    'OS/2': bytes().u16(4, Math.round(widest / 2), 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0)
      .u8(...Array(10).fill(0)).u32(1, 0, 0, 0).u8(32, 32, 32, 32)
      .u16(0x40, codes[0][0], codes.at(-1)[0], up, down, 0, up, -down).u32(1, 0).u16(tall, tall, 0, 32, 1).list,
    cmap: cmap.list,
    glyf: drawn.flat(),
    head: bytes().u32(0x10000, 0x10000, 0, 0x5f0f3cf5).u16(3, em).u32(0, 0, 0, 0)
      .u16(x0, y0, x1, y1, 0, 8, 2, 1, 0).list,
    hhea: bytes().u32(0x10000).u16(up, down, 0, widest, x0, 0, x1, 1, 0, 0, 0, 0, 0, 0, 0, n).list,
    hmtx: hmtx.list,
    loca: loca.list,
    maxp: bytes().u32(0x10000).u16(n, Math.max(...glyphs.map((g) => g.shapes.flat().length)),
      Math.max(...glyphs.map((g) => g.shapes.length)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0).list,
    name: nameTable(),
    post: bytes().u32(0x30000, 0).u16(-100, 50).u32(0, 0, 0, 0, 0).list,
  };

  const names = Object.keys(tables);
  const power = 2 ** Math.floor(Math.log2(names.length));
  const top = bytes().u32(0x10000).u16(names.length, power * 16, Math.log2(power), (names.length - power) * 16);
  const body = [];
  for (const name of names) {
    top.u8(...[...name.padEnd(4)].map((ch) => ch.charCodeAt(0)))
      .u32(sum(tables[name]), 12 + names.length * 16 + body.length, tables[name].length);
    for (const v of tables[name]) body.push(v);
    while (body.length % 4) body.push(0);
  }
  return new Uint8Array([...top.list, ...body]);
}
