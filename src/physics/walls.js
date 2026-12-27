// Keeps upright bodies out of blocks and wedges that may face any way.
import { clamp } from '../core/maths.js';
import { acrossOf, alongOf, covers, queryArea, surfaceY } from './colliders.js';
import { inPolygon, nearestEdge } from './prisms.js';
import { ridesOver } from './ride.js';

const near = [];

function noteWall(b, nx, nz, speed, shape) {
  const w = b.wall;
  if (w.hit && speed <= w.speed) return;
  w.hit = true;
  w.nx = nx;
  w.nz = nz;
  w.speed = Math.max(speed, 0);
  w.shape = shape;
}

/** Pushes along (nx, nz). The wall itself is reported as its flat face (fx, fz), which is what climbing needs. */
function pushOut(b, nx, nz, depth, fx, fz, shape) {
  b.x += nx * depth;
  b.z += nz * depth;
  const into = -(b.vx * nx + b.vz * nz);
  noteWall(b, fx, fz, into, shape);
  if (into > 0) {
    b.vx += nx * into;
    b.vz += nz * into;
  }
}

/** Same, with the direction given across and along the shape. */
function pushFrom(b, s, across, along, depth) {
  const nx = across * s.cos + along * s.sin;
  const nz = along * s.cos - across * s.sin;
  const wide = Math.abs(across) > Math.abs(along);
  const fx = wide ? Math.sign(across) * s.cos : Math.sign(along) * s.sin;
  const fz = wide ? -Math.sign(across) * s.sin : Math.sign(along) * s.cos;
  pushOut(b, nx, nz, depth, fx + 0, fz + 0, s);
}

function resolveCircle(b, s, ox, oz) {
  if(s.rings){
    if(surfaceY(s,b.x+ox,b.z+oz)<=b.y+b.step||s.minY>=b.y+b.height)return;
    const x=b.x+ox,z=b.z+oz,inside=inPolygon(s.rings,x,z);
    const e=nearestEdge(s.rings,x,z);
    if(!e||(!inside&&e.distance>=b.radius))return;
    const sign=inside?-1:1,d=e.distance;
    const nx=d>1e-8?(x-e.x)/d*sign:e.nx,nz=d>1e-8?(z-e.z)/d*sign:e.nz;
    pushOut(b,nx,nz,inside?b.radius+d:b.radius-d,e.nx,e.nz,s);
    return;
  }
  const across = acrossOf(s, b.x + ox, b.z + oz);
  const along = alongOf(s, b.x + ox, b.z + oz);
  if (Math.abs(across) > s.hx + b.radius || Math.abs(along) > s.hz + b.radius) return;
  // The front axle spans several short treads. Test a stair at the same footprint as footingAt.
  if(s.stairTread&&b.axle>0&&!covers(s,b.x,b.z,b.radius*.45))return;
  // A long car's nose reaches up a slope before its centre does, so ramps are judged at the centre.
  const top = s.rise ? surfaceY(s, b.x, b.z) : s.maxY;
  // A tyre can straddle small differences between overlapping sloped interchange decks.
  const rise=s.merge&&b.axle>0&&b.grounded?Math.max(.75,b.step):b.step;
  if (top <= b.y + rise || s.minY >= b.y + b.height) return;
  const dx = across - clamp(across, -s.hx, s.hx);
  const dz = along - clamp(along, -s.hz, s.hz);
  const d2 = dx * dx + dz * dz;
  if (d2 >= b.radius * b.radius || (s.under && b.rides && ridesOver(s.under, b))) return;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    pushFrom(b, s, dx / d, dz / d, b.radius - d);
    return;
  }
  if (s.minY > b.y + 1) {
    // Something overhead, such as a bridge met by a growing robot: duck under it.
    b.y = s.minY - b.height;
    b.vy = Math.min(b.vy, 0);
    return;
  }
  // The centre is inside: leave through the nearest side.
  const left = s.hx - across;
  const right = s.hx + across;
  const front = s.hz - along;
  const back = s.hz + along;
  const least = Math.min(left, right, front, back);
  if (least === left) pushFrom(b, s, 1, 0, left + b.radius);
  else if (least === right) pushFrom(b, s, -1, 0, right + b.radius);
  else if (least === front) pushFrom(b, s, 0, 1, front + b.radius);
  else pushFrom(b, s, 0, -1, back + b.radius);
}

/**
 * A wall thinner than a car is long can end up between its axles. The whole car then goes to the side its middle is
 * on. Returns true when it moved.
 */
function unstraddle(b, s, fx, fz) {
  if (s.maxY <= b.y + b.step || s.minY >= b.y + b.height) return false;
  const alongX = s.thin === 'x';
  const [at, tip, half, along, long] = alongX ? [b.x - s.cx, fx, s.hx, b.z - s.cz, s.hz]
    : [b.z - s.cz, fz, s.hz, b.x - s.cx, s.hx];
  if (Math.abs(along) > long || Math.abs(at) > half + Math.abs(tip)) return false;
  const way = at < 0 ? -1 : 1;
  const depth = half + b.radius + Math.abs(tip) - at * way;
  if (depth < b.radius * 0.6) return false; // no more than a nose against it
  pushOut(b, alongX ? way : 0, alongX ? 0 : way, depth, alongX ? way : 0, alongX ? 0 : way, s);
  return true;
}

/** Pushes the body out of every wall it touches. */
export function resolveWalls(set, b) {
  const reach = b.radius + b.axle + 0.1;
  const fx = Math.sin(b.yaw) * b.axle;
  const fz = Math.cos(b.yaw) * b.axle;
  for (let pass = 0; pass < 2; pass++) {
    const n = queryArea(set, b.x - reach, b.z - reach, b.x + reach, b.z + reach, near);
    for (let i = 0; i < n; i++) {
      if (near[i].thin && b.axle > 0 && unstraddle(b, near[i], fx, fz)) continue;
      resolveCircle(b, near[i], fx, fz);
      if (b.axle > 0) resolveCircle(b, near[i], -fx, -fz);
    }
  }
  const minX=(set.bounds?.minX??-set.limit)+b.radius,maxX=(set.bounds?.maxX??set.limit)-b.radius;
  const minZ=(set.bounds?.minZ??-set.limit)+b.radius,maxZ=(set.bounds?.maxZ??set.limit)-b.radius;
  const cut=set.bounds?.cut;
  if(cut&&b.x>cut.x-b.radius&&b.z<cut.z+b.radius){
    const dx=b.x-cut.x+b.radius,dz=cut.z+b.radius-b.z;
    if(dx<dz)pushOut(b,-1,0,dx,-1,0,null);
    else pushOut(b,0,1,dz,0,1,null);
  }
  if (b.x > maxX) pushOut(b, -1, 0, b.x - maxX, -1, 0, null);
  if (b.x < minX) pushOut(b, 1, 0, minX - b.x, 1, 0, null);
  if (b.z > maxZ) pushOut(b, 0, -1, b.z - maxZ, 0, -1, null);
  if (b.z < minZ) pushOut(b, 0, 1, minZ - b.z, 0, 1, null);
}

/** Stops the body under anything overhead. Returns true when it bumped. */
export function hitCeiling(set, b) {
  let bumped = false;
  const r = b.radius * 0.5;
  const n = queryArea(set, b.x - r, b.z - r, b.x + r, b.z + r, near);
  for (let i = 0; i < n; i++) {
    const s = near[i];
    if (b.y >= s.minY || b.y + b.height <= s.minY || (s.under && b.rides && ridesOver(s.under,
    b))) continue;
    if (!covers(s,b.x,b.z,r)) continue;
    b.y = s.minY - b.height;
    b.vy = 0;
    bumped = true;
  }
  return bumped;
}
