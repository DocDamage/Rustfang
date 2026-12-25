// Turns piece measurements into collision: blocks, curves, and the hidden blocks that fill curves in from behind.
import { addBlock } from '../physics/colliders.js';
import { createCurve } from '../physics/curves.js';

const INSET = 0.35; // fill stays this far under the riding surface
const SKIN = 0.9; // thickness of loops and tunnels

/** Collects everything one piece adds. Places are given across (left) and along the piece, from its middle. */
export function createShaper(plan, piece, group) {
  const yaw = (piece.r * Math.PI) / 180;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const part = { piece, group, blocks: [], curves: [], bars: [], ropes: [], zones: [] };
  const world = (across, along) => [piece.x + across * cos + along * sin, piece.z + along * cos - across * sin];

  function block(across, along, hx, hz, y0, y1, extra = {}) {
    const [x, z] = world(across, along);
    const turn = extra.turn ?? 0;
    const spec = { x, z, hx, hz, y0: piece.y + y0, y1: piece.y + y1, yaw: yaw + turn, group, ...extra };
    addBlock(plan.colliders, spec);
    if (!extra.under) part.blocks.push(spec);
  }

  /** `along` is where the profile starts; `turn` swings the curve round from the piece's own heading. */
  function curve(spec, across = 0, along = 0, turn = 0) {
    const [x, z] = world(across, along);
    const c = createCurve({ ...spec, group, x, y: piece.y, z, yaw: yaw + turn });
    plan.colliders.curves.push(c);
    part.curves.push(c);
    return c;
  }

  /** Steps under a sheet, from u0 to u1 along its profile. `height(u)` is the surface. */
  function fillSheet(c, u0, u1, height, slices, place) {
    const step = (u1 - u0) / slices;
    for (let i = 0; i < slices; i++) {
      const from = u0 + i * step;
      const top = Math.min(height(from), height(from + step)) - INSET;
      if (top > 0.25) place(from + step / 2, step / 2, top, c);
    }
  }

  /** Blocks in a ring about the piece, between two radii. */
  function fillRing(under, from, to, y1, sweep, count, visible = false) {
    const mid = (from + to) / 2;
    const step = (sweep * 2) / count;
    for (let i = 0; i < count; i++) {
      const at = -sweep + (i + 0.5) * step;
      block(Math.sin(at) * mid, Math.cos(at) * mid, Math.tan(step / 2) * to, (to - from) / 2, 0, y1,
        { under: visible ? null : under, turn: at });
    }
  }

  /** The shell round a loop or tunnel. `shiftAt(share)` slides it sideways as it goes round. */
  function fillShell(c, radius, half, place, shiftAt = () => 0) {
    const bands = 7;
    for (let i = 0; i < bands; i++) {
      const y0 = radius * 2 * (0.12 + (i / bands) * 0.8);
      const y1 = radius * 2 * (0.12 + ((i + 1) / bands) * 0.8);
      const mid = (y0 + y1) / 2;
      const reach = Math.sqrt(Math.max(0, radius * radius - (mid - radius) ** 2));
      const share = Math.acos(Math.max(-1, Math.min(1, 1 - mid / radius))) / (Math.PI * 2);
      const thick = SKIN * 0.5 + (Math.abs(mid - radius) / radius) * 0.9;
      place(shiftAt(share), reach + INSET + thick, half, thick, y0, y1, c);
      place(shiftAt(1 - share), -reach - INSET - thick, half, thick, y0, y1, c);
    }
    place(shiftAt(0.5), 0, half, radius * 0.5, radius * 2 + INSET, radius * 2 + INSET + SKIN, c);
  }

  function zone(kind, across, along, hx, hz, extra = {}) {
    const [x, z] = world(across, along);
    const item = { kind, x, z, y: piece.y, hx, hz, cos, sin, yaw, readyAt: -100, ...extra };
    plan.zones.push(item);
    part.zones.push(item);
  }

  return {
    part, block, curve, fillSheet, fillRing, fillShell, zone,
    bar(across0, along0, across1, along1, y) {
      const [x0, z0] = world(across0, along0);
      const [x1, z1] = world(across1, along1);
      const half = Math.hypot(x1 - x0, z1 - z0) / 2;
      const bar = { x: (x0 + x1) / 2, y: piece.y + y, z: (z0 + z1) / 2, half, dx: (x1 - x0) / 2 / half,
        dz: (z1 - z0) / 2 / half };
      plan.perches.bars.push(bar);
      part.bars.push(bar);
    },
    rope(across, along, y, length) {
      const [x, z] = world(across, along);
      const rope = { x, y: piece.y + y, z, length };
      plan.perches.ropes.push(rope);
      part.ropes.push(rope);
    },
    home(spar) {
      plan.homes.push({ x: piece.x, y: piece.y, z: piece.z, yaw, spar });
    },
  };
}
