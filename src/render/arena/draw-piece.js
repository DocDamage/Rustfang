// Draws one arena piece from the part the builder made for it.
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { drawBeam, drawBlock, drawWedge } from './boxes.js';
import { CURVED } from './curved-pieces.js';
import { createMeshBuilder } from './mesh-builder.js';
import { drawStageBlock } from '../stages/stage-pieces.js';

const BLOCK_HUES = [HUE.concrete, HUE.teal, HUE.mustard, HUE.plum, HUE.olive];

const STRAIGHT = {
  block: (q, { blocks }, p) => blocks.forEach((b) => (
    drawBlock(q, b, { hex: BLOCK_HUES[Math.abs(Math.round(p.x * 3 + p.z * 7)) % BLOCK_HUES.length],
    top: HUE.concrete }))),
  wedge: (q, { blocks }) => blocks.forEach((b) => drawWedge(q, b)),
};

/** Returns a geometry, or null for pieces that are only pads, hoops or dummies. */
export function drawPiece(part) {
  const { k } = part.piece;
  const draw = CURVED[k] ?? STRAIGHT[k];
  if (!draw && !part.blocks.length) return null;
  const q = createMeshBuilder();
  if (k === 'block' && part.style) part.blocks.forEach(b => drawStageBlock(q, b, part.style));
  else if (draw) draw(q, part, part.piece);
  else part.blocks.forEach((b) => drawBeam(q, b));
  return q.build();
}
