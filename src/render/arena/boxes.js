// Straight-edged arena parts: blocks, wedges, posts and beams.
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { TILE } from './arena-atlas.js';

/** Turns places given across, up and along a shape into world points. */
export function framed({ x, z, yaw }) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return (across, y, along) => [x + across * cos + along * sin, y, z + along * cos - across * sin];
}

const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Lays whole tiles of about `size` metres over an upright side. `face(a, y)` gives points along it. */
function tileSide(q, face, long, y0, y1, size, hex, shade, uv) {
  const across = Math.max(1, Math.round(long / size));
  const up = Math.max(1, Math.round((y1 - y0) / size));
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < up; j++) {
      const a0 = -long / 2 + (long * i) / across;
      const a1 = -long / 2 + (long * (i + 1)) / across;
      const low = y0 + ((y1 - y0) * j) / up;
      const high = y0 + ((y1 - y0) * (j + 1)) / up;
      q.quad([face(a0, low), face(a1, low), face(a1, high), face(a0, high)], hex,
        { shade: shade * (1 - ((i * 7 + j * 5) % 3) * 0.05), uv });
    }
  }
}

function sidesOf(place, hx, hz) {
  return SIDES.map(([sx, sz]) => ({
    long: sx ? hz * 2 : hx * 2,
    // Runs left to right as seen from outside.
    face: (a, y, out = 0) => place(sx ? sx * (hx + out) : a * sz, y, sz ? sz * (hz + out) : -a * sx),
  }));
}

// Match every side subdivision. A single quad creates T-junctions on
// long beams. Pair adjacent fan triangles so cap cost grows with perimeter.
function cap(q,place,hx,hz,y,nx,nz,color,bottom){
  const edge=[];
  for(const [i,{long,face}] of sidesOf(place,hx,hz).entries()){
    const n=i%2?nz:nx;
    for(let k=0;k<n;k++)edge.push(face(-long/2+long*k/n,y));
  }
  if(bottom)edge.reverse();
  const opt={shade:bottom?.6:1};
  if(edge.length===4){q.quad(edge,color,opt);return;}
  const center=place(0,y,0);
  for(let i=0;i<edge.length;i+=2)
    q.quad([center,edge[i],edge[i+1],edge[(i+2)%edge.length]],color,opt);
}

/** A block with panelled sides, a painted band under the edge and a tiled roof. */
export function drawBlock(q, spec, { hex = HUE.concrete, size = 4, tile = 'panel', top = hex, band = true } = {}) {
  const { hx, hz, y0, y1 } = spec;
  const place = framed(spec);
  const trim = band && y1 - y0 > 2.5 ? 0.9 : 0;
  sidesOf(place, hx, hz).forEach(({ long, face }, i) => {
    tileSide(q, face, long, y0, y1 - trim, size, hex, i % 2 ? 0.86 : 0.96, TILE[tile]);
    if (trim) tileSide(q, face, long, y1 - trim, y1, size, 0xffffff, 0.92, TILE.hazard);
  });
  const nx = Math.max(1, Math.round((hx * 2) / size));
  const nz = Math.max(1, Math.round((hz * 2) / size));
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const x0 = -hx + (hx * 2 * i) / nx;
      const x1 = -hx + (hx * 2 * (i + 1)) / nx;
      const z0 = -hz + (hz * 2 * j) / nz;
      const z1 = -hz + (hz * 2 * (j + 1)) / nz;
      q.quad([place(x1, y1, z0), place(x0, y1, z0), place(x0, y1, z1), place(x1, y1, z1)], top,
        { shade: 1.04 - ((i + j) % 2) * 0.06, uv: TILE.panel });
    }
  }
  cap(q,place,hx,hz,y0,nx,nz,hex,true);
}

/** A steel post or beam. */
export function drawBeam(q, spec, hex = HUE.steel, tile = 'truss', size = null) {
  const { hx, hz, y0, y1 } = spec;
  const place = framed(spec);
  const cell = size ?? Math.max(0.9, Math.min(hx, hz) * 2.4);
  for (const { long, face } of sidesOf(place, hx, hz)) tileSide(q, face, long, y0, y1, cell, hex, 1, TILE[tile]);
  const nx=Math.max(1,Math.round(2*hx/cell)),nz=Math.max(1,Math.round(2*hz/cell));
  cap(q,place,hx,hz,y1,nx,nz,hex,false);
  cap(q,place,hx,hz,y0,nx,nz,hex,true);
}

/** A straight ramp: planked slope with arrows, dark sides and a striped top edge. */
export function drawWedge(q, spec, rome = false, track = false) {
  const bank=track&&spec.y1-spec.y0<6;
  const faceHue = rome ? 0xb97c46 : track ? bank ? 0x887966 : 0x656260 : HUE.teal;
  const { hx, hz, y0, y1 } = spec;
  const place = framed(spec);
  const height = (k) => y0 + (y1 - y0) * k;
  const at = (across, k, lift = 0) => place(across, height(k) + lift, -hz + hz * 2 * k);
  const rows = Math.max(3, Math.round(Math.hypot(hz * 2, y1 - y0) / 3));
  const cols = Math.max(3, Math.round((hx * 2) / 3) | 1);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const x1 = hx - (hx * 2 * j) / cols;
      const x0 = hx - (hx * 2 * (j + 1)) / cols;
      const last = i === rows - 1&&!bank;
      const arrow = !bank && !last && j === (cols - 1) / 2 && i % 2 === 0;
      q.quad([at(x1, i / rows), at(x0, i / rows), at(x0, (i + 1) / rows), at(x1, (i + 1) / rows)],
        last ? 0xffffff : faceHue, { shade: 1 - ((i + j) % 2) * 0.08,
        uv: TILE[last ? (rome ? 'planks' : 'hazard') : arrow ? 'arrow' : track ? 'panel' : 'planks'] });
    }
  }
  for (const side of [1, -1]) {
    for (let i = 0; i < rows; i++) {
      const [k0, k1] = [i / rows, (i + 1) / rows];
      const low = [place(side * hx, y0, -hz + hz * 2 * k0), place(side * hx, y0, -hz + hz * 2 * k1)];
      const high = [at(side * hx, k0), at(side * hx, k1)];
      q.quad(side > 0 ? [low[1], low[0], high[0], high[1]] : [low[0], low[1], high[1], high[0]], faceHue,
        { shade: i % 2 ? 0.6 : 0.72 });
    }
  }
  for(let j=0;j<cols;j++){
    const x0=hx-2*hx*(j+1)/cols,x1=hx-2*hx*j/cols;
    q.quad([place(x0,y0,hz),place(x1,y0,hz),at(x1,1),at(x0,1)],track?0x544940:HUE.plum,{shade:.9,uv:TILE.panel});
  }
  cap(q,place,hx,hz,y0,cols,rows,faceHue,true);
}
