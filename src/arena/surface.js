// Points on curved pieces, for drawing them. The formulas match src/physics/curves.js.
const FULL = Math.PI * 2;

/** Each writes { u, y, nu, ny } for a share `s` (0 to 1) of the way along the profile. */
const PROFILES = {
  arc(c, s, o) {
    const a = c.angle * s;
    o.u = c.radius * Math.sin(a);
    o.y = c.radius * (1 - Math.cos(a));
    o.nu = -Math.sin(a);
    o.ny = Math.cos(a);
  },
  valley(c, s, o) {
    const arc = c.radius * c.angle;
    const at = (s * 2 - 1) * (arc + c.floor);
    const past = Math.max(0, Math.abs(at) - c.floor);
    PROFILES.arc(c, past / arc, o);
    const side = at < 0 ? -1 : 1;
    o.u = side * (Math.min(Math.abs(at), c.floor) + o.u);
    o.nu *= side;
  },
  circle(c, s, o) {
    const a = FULL * s;
    o.u = c.radius * Math.sin(a);
    o.y = c.radius * (1 - Math.cos(a));
    o.nu = -Math.sin(a);
    o.ny = Math.cos(a);
  },
  hill(c, s, o) {
    const w = Math.PI / c.length;
    o.u = (s * 2 - 1) * c.length;
    o.y = c.height * 0.5 * (1 + Math.cos(w * o.u));
    const slope = -c.height * 0.5 * w * Math.sin(w * o.u);
    const steep = Math.hypot(1, slope);
    o.nu = -slope / steep;
    o.ny = 1 / steep;
  },
};

const flat = { u: 0, y: 0, nu: 0, ny: 1 };

/** How long the profile is, for spacing panels evenly. */
export function profileLength(c) {
  if (c.profile === 'valley') return (c.radius * c.angle + c.floor) * 2;
  if (c.profile === 'hill') return c.length * 2.1;
  return c.radius * (c.kind === 'loop' || c.profile === 'circle' ? FULL : c.angle);
}

/**
 * The world point `s` (0 to 1) along the profile and `t` (-1 to 1) across the piece, raised by `lift` along the
 * surface's own up. Returns [x, y, z, nx, ny, nz].
 */
export function surfacePoint(c, s, t, lift = 0) {
  PROFILES[c.kind === 'loop' ? 'circle' : c.profile](c, s, flat);
  let x;
  let z;
  let nx = 0;
  let nz = flat.nu;
  if (c.kind === 'ring') {
    const at = t * c.sweep;
    const out = c.inner + flat.u;
    x = Math.sin(at) * out;
    z = Math.cos(at) * out;
    nx = flat.nu * Math.sin(at);
    nz = flat.nu * Math.cos(at);
  } else {
    x = t * c.half + (c.kind === 'loop' ? c.shift * s : 0);
    z = flat.u;
  }
  x += nx * lift;
  z += nz * lift;
  return [c.x + x * c.cos + z * c.sin, c.y + flat.y + flat.ny * lift, c.z + z * c.cos - x * c.sin,
    nx * c.cos + nz * c.sin, flat.ny, nz * c.cos - nx * c.sin];
}
