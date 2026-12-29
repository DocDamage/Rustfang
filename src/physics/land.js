// The ground itself. In the city it comes in blocks that can drop, with pits dug into some of them; anywhere else it is
// flat, at height 0, and goes on for ever.
import { CITY } from '../config/city.js';

const { cell, across } = CITY;
const SPAN = (cell * across) / 2;

/** The block a point is on, counted west to east and then south to north, or -1 beyond the flood wall. */
export function blockAt(x, z) {
  const col = Math.floor((x + SPAN) / cell);
  const row = Math.floor((z + SPAN) / cell);
  return col < 0 || row < 0 || col >= across || row >= across ? -1 : row * across + col;
}

/** Height of the bare ground at a point. `land` is { drops, pits }, or null for flat ground. */
export function floorOf(land, x, z) {
  if (!land) return 0;
  if(land.heightAt)return land.heightAt(x,z);
  const i = blockAt(x, z);
  if (i < 0) return 0;
  const y = 0 - land.drops[i];
  for (const p of land.pits) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return y - p.deep;
  return y;
}

/** Where anything thrown or dropped ends up at the latest: the ground, or the water where the ground has gone. */
export const waterAt=(land,x,z)=>land?.heightAt ? (land.waterAt?.(x,z)??-Infinity) : land ? CITY.water : -Infinity;
export const bottomAt = ({ land }, x, z, y) => land?.tubeAt?.(x,z,y)?.at(x,z) ?? (land ?
  Math.max(floorOf(land, x, z), waterAt(land,x,z)) : 0);
