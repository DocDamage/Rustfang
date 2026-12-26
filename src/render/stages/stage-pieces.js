// Architectural finishes for the authored arenas; rendered from the same measured shapes as collision.
import { drawBlock, framed } from '../arena/boxes.js';
import { TILE } from '../arena/arena-atlas.js';

const STYLES = {
  vault: { hex: 0x49454a, top: 0x696168, accent: 0xc59a4b, inset: 0x25232c, spacing: 4, tile: 'panel' },
  shutter: { hex: 0x775638, top: 0xbc925c, accent: 0xe6bd6c, inset: 0x332b32, spacing: 5, tile: 'panel' },
  bullion: { hex: 0x9d7133, top: 0xd8b56b, accent: 0xe8c780, inset: 0x553e2e, spacing: 3, tile: 'panel' },
  ink: { hex: 0x292b3c, top: 0x4b4961, accent: 0xbda7e2, inset: 0x161725, spacing: 5, tile: 'panel' },
  glass: { hex: 0x315c69, top: 0x517984, accent: 0xecd29a, inset: 0x1e3547, spacing: 4, tile: 'plain' },
  mill: { hex: 0x646e64, top: 0x46554c, accent: 0xba8f58, inset: 0x2f3935, spacing: 4, tile: 'panel' },
  timber: { hex: 0x805439, top: 0xbb895c, accent: 0xd2ab77, inset: 0x513e2d, spacing: 2, tile: 'planks' },
  stone: { hex: 0xb4a587, top: 0xd1c6ae, accent: 0x927847, inset: 0x766955, spacing: 5, tile: 'panel' },
  deck: { hex: 0x6c7471, top: 0x929990, accent: 0xb1a77b, inset: 0x404c49, spacing: 3, tile: 'panel' },
  fountain: { hex: 0x3d8f9a, top: 0x6aaab6, accent: 0xf1d2a1, inset: 0x305f72, spacing: 3, tile: 'plain' },
};

export function drawStageBlock(q, spec, style) {
  const s = STYLES[style];
  if (!s) { drawBlock(q, spec); return; }
  drawBlock(q, spec, { hex: s.hex, top: s.top, size: s.spacing, band: false, tile: s.tile });
  const at = framed(spec);
  const { hx, hz, y0, y1 } = spec;
  const height = y1 - y0;
  for (const [sx,sz] of [[0,1],[1,0],[0,-1],[-1,0]]) {
    const width = 2 * (sx ? hz : hx);
    const face = (a,y) => at(sx ? sx*(hx+.025) : a*sz,y,sz ? sz*(hz+.025) : -a*sx);
    const panel = (a,b,low,high,hex,uv=TILE.plain) =>
      q.quad([face(a,low),face(b,low),face(b,high),face(a,high)],hex,{uv});
    if (height < 2.5) continue;
    panel(-width/2,width/2,y1-.28,y1,s.accent);
    const floors = Math.max(1,Math.floor(height/3.7));
    const bays = Math.max(1,Math.floor(width/3.8));
    for(let row=0;row<floors;row++) for(let col=0;col<bays;col++) {
      const x = -width/2+(col+.5)*width/bays;
      const low = y0+row*height/floors+.55;
      const high = y0+(row+1)*height/floors-.67;
      if (high <= low) continue;
      const w = width/bays*.33;
      panel(x-w,x+w,low,high,s.inset);
      panel(x-w,x+w,high-.12,high,s.accent);
      if(style==='glass') panel(x-w,x-w+.16,low,high,s.accent);
    }
    if(style==='shutter') for(let y=y0+.75;y<y1-.5;y+=.75) panel(-width*.46,width*.46,y,y+.12,s.accent);
  }
}
