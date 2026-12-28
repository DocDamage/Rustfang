// Static world shapes in a spatial hash: boxes and ramps that may face any way, and curved pieces to ride on.
import { SIM } from '../config/sim.js';
import { nearestEdge, prismCovers } from './prisms.js';
import { roofHeight } from './roof-profile.js';

const CELL = 14;
const RISES = { 'z+': 0, 'x+': Math.PI / 2, 'z-': Math.PI, 'x-': -Math.PI / 2 };

const cellOf = v => Math.floor(v / CELL);
const cellKey = (x,z) => x+','+z;
const tidy = (v) => (Math.abs(v) < 1e-9 ? 0 : v); // quarter turns stay exact

/** `limit` is how far the world reaches from its middle, and `land` the ground it stands on. */
export function createColliders(limit = SIM.worldLimit, land = null) {
  const cells = new Map();
  return { list: [], curves: [], cells, stamp: 0, limit, land };
}

/** `room` is where it may get to, for things that move. */
function insert(set, shape, room) {
  shape.index = set.list.length;
  shape.stamp = 0;
  shape.cells = [];
  set.list.push(shape);
  for (let cz = cellOf(room.minZ); cz <= cellOf(room.maxZ); cz++) {
    for (let cx = cellOf(room.minX); cx <= cellOf(room.maxX); cx++) {
      const key=cellKey(cx,cz);
      if(!set.cells.has(key))set.cells.set(key,[]);
      set.cells.get(key).push(shape);
      shape.cells.push(key);
    }
  }
  return shape;
}

/**
 * Adds a solid block about (x, z), reaching `hx` to its left and right and `hz` along its length, turned by `yaw`.
 * A `wedge` climbs along its length. `group` ties shapes together so the camera can fade them at once, and `under`
 * names the curved piece this block fills in, which lets riders through where they are on the curve itself. `room` is
 * how far from there it may ever be moved.
 */
export function addBlock(set, { x, z, y0, y1, hx, hz, yaw = 0, wedge = false, group = -1, under = null, room = 0 }) {
  const cos = tidy(Math.cos(yaw));
  const sin = tidy(Math.sin(yaw));
  const wide = Math.abs(cos) * hx + Math.abs(sin) * hz;
  const deep = Math.abs(sin) * hx + Math.abs(cos) * hz;
  const rise = wedge ? (y1 - y0) / (hz * 2) : 0;
  const shape = {
    cx: x, cz: z, hx, hz, cos, sin, turned: cos !== 0 && sin !== 0,
    minX: x - wide, maxX: x + wide, minZ: z - deep, maxZ: z + deep, minY: y0, maxY: y1,
    rise, slopeX: rise * sin, slopeZ: rise * cos, group, under,
  };
  return insert(set, shape, room ? { minX: shape.minX - room, maxX: shape.maxX + room, minZ: shape.minZ - room,
    maxZ: shape.maxZ + room } : shape);
}

/** A surveyed polygon extruded between two measured elevations. */
export function addPrism(set,rings,minY,maxY,group=-1) {
  const points=rings.flat(),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
  const shape={rings,minX,maxX,minZ,maxZ,minY,maxY,cx:(minX+maxX)/2,cz:(minZ+maxZ)/2,
    hx:(maxX-minX)/2,hz:(maxZ-minZ)/2,cos:1,sin:0,turned:true,rise:0,slopeX:0,slopeZ:0,group};
  return insert(set,shape,shape);
}

/** Adds an upright box from its corners. */
export function addBox(set, minX, minY, minZ, maxX, maxY, maxZ, group = -1) {
  return addBlock(set, { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, y0: minY, y1: maxY,
    hx: (maxX - minX) / 2, hz: (maxZ - minZ) / 2, group });
}

/** Adds a wedge that climbs toward `rise`: 'x+', 'x-', 'z+' or 'z-'. */
export function addRamp(set, minX, minY, minZ, maxX, maxY, maxZ, rise, group = -1) {
  const wide = (maxX - minX) / 2;
  const deep = (maxZ - minZ) / 2;
  const alongX = rise[0] === 'x';
  return addBlock(set, { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, y0: minY, y1: maxY,
    hx: alongX ? deep : wide, hz: alongX ? wide : deep, yaw: RISES[rise], wedge: true, group });
}

/** Where a point sits across (left) and along a shape. */
export const acrossOf = (s, x, z) => (x - s.cx) * s.cos - (z - s.cz) * s.sin;
export const alongOf = (s, x, z) => (x - s.cx) * s.sin + (z - s.cz) * s.cos;

/** True when a point lies over the shape's footprint, grown by `pad`. */
export const covers = (s, x, z, pad) => (
  s.rings ? prismCovers(s,x,z,pad) : Math.abs(acrossOf(s, x, z)) <= s.hx + pad &&
    Math.abs(alongOf(s, x, z)) <= s.hz + pad);

/** Height of a shape's top surface at a point, clamped to its footprint. */
export function surfaceY(shape, x, z) {
  if(shape.roofProfile)return Math.min(shape.maxY,roofHeight(shape.roofProfile,x,z));
  if (!shape.rise) return shape.maxY;
  const along = Math.max(-shape.hz, Math.min(shape.hz, alongOf(shape, x, z)));
  return (shape.deckY ?? shape.minY) + (along + shape.hz) * shape.rise;
}

/** Half the shape's size in a direction that matches one of its sides. */
export const reachToward = (s, nx, nz) => (Math.abs(nx * s.cos - nz * s.sin) > 0.7 ? s.hx : s.hz);

/** How far a point is in front of the side facing (nx, nz). */
export const gapToSide = (s, nx, nz, x, z) => s.rings ? (nearestEdge(s.rings,x,z,nx,nz)?.gap ?? Infinity)
  : (x - s.cx) * nx + (z - s.cz) * nz - reachToward(s, nx, nz);

/** How far a point is beyond the ends of that side, or less than 0 when it is alongside it. */
export const pastEnds = (s, nx, nz, x, z) => {
  if(s.rings){
    const e=nearestEdge(s.rings,x,z,nx,nz);
    return e?Math.max(-e.t,e.t-1)*e.length:Infinity;
  }
  return Math.abs((x - s.cx) * nz - (z - s.cz) * nx) - reachToward(s, nz, -nx);
};

/** Fills `out` with shapes near a rectangle and returns how many. */
export function queryArea(set, minX, minZ, maxX, maxZ, out) {
  set.ensureArea?.(minX, minZ, maxX, maxZ);
  const stamp = ++set.stamp;
  let n = 0;
  const x1 = cellOf(maxX);
  const z1 = cellOf(maxZ);
  for (let cz = cellOf(minZ); cz <= z1; cz++) {
    for (let cx = cellOf(minX); cx <= x1; cx++) {
      const cell = set.cells.get(cellKey(cx,cz));
      if(!cell)continue;
      for (let i = 0; i < cell.length; i++) {
        const s = cell[i];
        if (s.stamp === stamp) continue;
        s.stamp = stamp;
        if (s.maxX < minX || s.minX > maxX || s.maxZ < minZ || s.minZ > maxZ) continue;
        out[n++] = s;
      }
    }
  }
  return n;
}

/** Takes a shape out of the world. */
export function removeShape(set, shape) {
  const last = set.list.pop();
  if (last !== shape) {
    set.list[shape.index] = last;
    last.index = shape.index;
  }
  for (const key of shape.cells) {
    const cell=set.cells.get(key);
    const at=cell.indexOf(shape);
    if(at>=0)cell.splice(at,1);
    if(!cell.length)set.cells.delete(key);
  }
}

/** Slides a block sideways a little. It has to stay within the `room` it was added with. */
export function slideBlock(s, dx, dz) {
  s.cx += dx;
  s.cz += dz;
  s.minX += dx;
  s.maxX += dx;
  s.minZ += dz;
  s.maxZ += dz;
}

// Preserve the object bound to the destruction system while moving a bridge leaf.
export function reindexDeck(set,shape,[x,z,h],[X,Z,H]){
 const length=Math.hypot(X-x,Z-z),dir=h>H?-1:1;
 const sin=dir*(X-x)/length,cos=dir*(Z-z)/length,hz=length/2+.08;
 const cx=(x+X)/2,cz=(z+Z)/2,rise=Math.abs(H-h)/(2*hz);
 const w=Math.abs(cos)*shape.hx+Math.abs(sin)*hz,d=Math.abs(sin)*shape.hx+Math.abs(cos)*hz;
 removeShape(set,shape);
 Object.assign(shape,{cx,cz,hz,sin,cos,turned:true,minX:cx-w,maxX:cx+w,minZ:cz-d,maxZ:cz+d,
  minY:Math.min(h,H)-.72,maxY:Math.max(h,H),deckY:Math.min(h,H),rise,slopeX:rise*sin,slopeZ:rise*cos});
 insert(set,shape,shape);
}

// A rigid cabin can cross cell boundaries while keeping its damage and contact identity.
export function moveCabin(set,s,x,y,z,yaw){
  s.mobile=true;
  const half=(s.maxY-s.minY)/2,cos=Math.cos(yaw),sin=Math.sin(yaw);
  const w=Math.abs(cos)*s.hx+Math.abs(sin)*s.hz,d=Math.abs(sin)*s.hx+Math.abs(cos)*s.hz;
  const changed=cellOf(s.minX)!==cellOf(x-w)||cellOf(s.maxX)!==cellOf(x+w)||
    cellOf(s.minZ)!==cellOf(z-d)||cellOf(s.maxZ)!==cellOf(z+d);
  // The original seat remains the ride's transform and boarding reference.
  // Only the surviving fragments participate in the spatial hash.
  if(s.fragments){
    for(const q of s.fragments){
      const {u,v,w}=q.offset;
      moveCabin(set,q,x+u*cos+w*sin,y+v,z-u*sin+w*cos,yaw);
    }
  }else if(changed)removeShape(set,s);
  s.cx=x;s.cz=z;s.cos=cos;s.sin=sin;s.turned=true;
  s.minX=x-w;s.maxX=x+w;s.minZ=z-d;s.maxZ=z+d;s.minY=y-half;s.maxY=y+half;
  if(changed&&!s.fragments)insert(set,s,s);
}
