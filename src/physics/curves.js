// Curved surfaces as formulas. Each one can say how far a point is above it, which way it faces and how tightly it
// bends. A profile is the outline seen from the side; a kind says how that outline fills space.
const HALF_TURN = Math.PI;
const FULL_TURN = Math.PI * 2;

/** Profiles write { inside, d, nu, ny, k } for a point u along and y above the start. k is 1/radius, + for hollows. */
const PROFILES = {
  /** A hollow arc that starts flat at u = 0 and climbs through `angle`. */
  arc(p, u, y, o) {
    const r = Math.hypot(u, p.radius - y);
    const at = Math.atan2(u, p.radius - y);
    o.inside = at >= 0 && at <= p.angle && r > p.radius * 0.35;
    o.d = p.radius - r;
    o.nu = -u / r;
    o.ny = (p.radius - y) / r;
    o.k = 1 / p.radius;
  },
  /** Two arcs facing each other across a flat floor. */
  valley(p, u, y, o) {
    PROFILES.arc(p, Math.abs(u) - p.floor, y, o);
    if (u < 0) o.nu = -o.nu;
  },
  /** A full pipe seen from the end. */
  circle(p, u, y, o) {
    const r = Math.hypot(u, p.radius - y);
    o.inside = r > p.radius * 0.35;
    o.d = p.radius - r;
    o.nu = -u / r;
    o.ny = (p.radius - y) / r;
    o.k = 1 / p.radius;
  },
  /** A smooth hill between u = -length and u = length. */
  hill(p, u, y, o) {
    const w = HALF_TURN / p.length;
    const slope = -p.height * 0.5 * w * Math.sin(w * u);
    const steep = Math.hypot(1, slope);
    o.inside = Math.abs(u) <= p.length;
    o.d = (y - p.height * 0.5 * (1 + Math.cos(w * u))) / steep;
    o.nu = -slope / steep;
    o.ny = 1 / steep;
    o.k = (-p.height * 0.5 * w * w * Math.cos(w * u)) / steep ** 3;
  },
};

const flat = { inside: false, d: 0, nu: 0, ny: 0, k: 0 };

/** Turns out.nx/nz and the along direction from the piece's own axes to the world's. */
function face(c, o, nx, ny, nz, tx, tz, ty) {
  o.nx = nx * c.cos + nz * c.sin;
  o.nz = nz * c.cos - nx * c.sin;
  o.ny = ny;
  o.tx = tx * c.cos + tz * c.sin;
  o.tz = tz * c.cos - tx * c.sin;
  o.ty = ty;
  o.d = flat.d;
  o.k = flat.k;
  o.side = 0;
}

const KINDS = {
  /** The profile pulled sideways: ramps, quarter-pipes, half-pipes, hills and tunnels. */
  sheet(c, x, y, z, o) {
    PROFILES[c.profile](c, z, y, flat);
    o.inside = flat.inside && Math.abs(x) <= c.half;
    face(c, o, 0, flat.ny, flat.nu, 0, flat.ny, -flat.nu);
  },
  /** The profile spun round an upright axis: bowls and banked turns. */
  ring(c, x, y, z, o) {
    const out = Math.hypot(x, z) || 1e-6;
    PROFILES[c.profile](c, out - c.inner, y, flat);
    const at = Math.atan2(x, z);
    o.inside = flat.inside && Math.abs(at) <= c.sweep;
    const ux = x / out;
    const uz = z / out;
    face(c, o, flat.nu * ux, flat.ny, flat.nu * uz, flat.ny * ux, flat.ny * uz, -flat.nu);
    o.side = -flat.nu / out; // going round the axis also presses the body into the wall
  },
  /** A loop whose way out sits beside its way in. `turn` is how far round the body already is. */
  loop(c, x, y, z, o, turn) {
    PROFILES.circle(c, z, y, flat);
    let at = Math.atan2(z, c.radius - y);
    if (turn >= 0) {
      while (at - turn > HALF_TURN) at -= FULL_TURN;
      while (at - turn < -HALF_TURN) at += FULL_TURN;
    } else if (at < 0) at += FULL_TURN;
    let across = x - c.shift * (at / FULL_TURN);
    if (turn < 0 && Math.abs(across) > c.half && at > FULL_TURN - 0.4) {
      at -= FULL_TURN;
      across = x - c.shift * (at / FULL_TURN);
    }
    o.inside = flat.inside && at >= 0 && at <= FULL_TURN && (turn >= 0 || Math.abs(across) <= c.half);
    face(c, o, 0, flat.ny, flat.nu, 0, flat.ny, -flat.nu);
    o.turn = at;
    o.across = across;
  },
};

export const createReading = () => ({
  inside: false, d: 0, nx: 0, ny: 1, nz: 0, tx: 0, ty: 0, tz: 1, k: 0, side: 0, turn: 0, across: 0,
});

/** Reads a curve at a world point into `out`. (t is the unit direction along the profile.) */
export function readCurve(c, x, y, z, out, turn = -1) {
  const dx = x - c.x;
  const dz = z - c.z;
  KINDS[c.kind](c, dx * c.cos - dz * c.sin, y - c.y, dx * c.sin + dz * c.cos, out, turn);
  if(out.inside&&c.cuts)for(const q of c.cuts){
    if(Math.abs(x-q.x)<q.hx&&Math.abs(z-q.z)<q.hz&&y>=q.y0&&y<=q.y1){
      out.inside=false;break;
    }
  }
  return out;
}

const REACH = {
  sheet: (c) => [Math.hypot(c.half, c.long), c.tall],
  ring: (c) => [c.inner + c.long, c.tall],
  loop: (c) => [Math.hypot(c.radius, c.half + Math.abs(c.shift)), c.radius * 2],
};

/**
 * Finishes a description into a curve the physics can use. `long` and `tall` say how far the profile reaches.
 * { kind, profile, x, y, z, yaw, half | inner, sweep | radius, shift, ...profile numbers }
 */
export function createCurve(spec) {
  const c = { yaw: 0, long: 0, tall: 0, ...spec };
  c.cos = Math.cos(c.yaw);
  c.sin = Math.sin(c.yaw);
  const [wide, tall] = REACH[c.kind](c);
  Object.assign(c, { minX: c.x - wide, maxX: c.x + wide, minZ: c.z - wide, maxZ: c.z + wide, minY: c.y - 1,
    maxY: c.y + tall + 1 });
  return c;
}

export const nearCurve = (c, x, y, z, pad) => (
  x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad && y > c.minY - pad && y < c.maxY + pad);
