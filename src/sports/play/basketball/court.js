// Half a court and a hoop the ball can hit from anywhere. The rim is always at the same spot to the players and the
// baseline is behind it, toward -Z; how wide the floor is and where its lines run depends on the court (see venues.js).
export const HOOP = { x: 0, y: 3.05, z: -3.925 };
const RING = 0.2286, TUBE = 0.012, BOARD = { half: 0.9, low: 2.9, high: 3.97 };
const PLACES = [{ x: 0, z: 3.6 }, { x: 5.4, z: 0.9 }, { x: -5.4, z: 0.9 }, { x: 6.9, z: -3.6 },
  { x: -6.9, z: -3.6 }, { x: 2.2, z: -2.2 }, { x: -2.2, z: -2.2 }];

export const fromRim = (p) => Math.hypot(p.x - HOOP.x, p.z - HOOP.z);

/** What the rules ask of a court. `field` has half, base, top, arc, corner, cornerZ, board, back, side and pole. */
export function createCourt(field) {
  const wide = field.half - 0.5;
  return { ...field,
    /** Good places to stand: just outside the arc where there is room for it, and either side of the rim. */
    spots: PLACES.map(({ x, z }) => ({ x: Math.max(-wide, Math.min(wide, x)), z })),
    /** Outside the arc, where a basket counts double. */
    beyond: (p) => (p.z < field.cornerZ ? Math.abs(p.x) > field.corner : fromRim(p) > field.arc),
    outside: (p, spare = 0) => Math.abs(p.x) > field.half + spare || p.z < field.base - spare
      || p.z > field.top + spare,
    /** Keeps a man inside the fence and off the post. */
    contain(b) {
      b.x = Math.max(-field.side, Math.min(field.side, b.x));
      b.z = Math.max(field.back, Math.min(Math.min(field.top, 6) + 1.6, b.z));
      const { pole } = field, x = b.x, z = pole ? b.z - pole.z : 9, far = Math.hypot(x, z);
      if (!pole || far >= pole.r) return;
      b.x = (x / (far || 1)) * pole.r;
      b.z = pole.z + (far ? z / far : 1) * pole.r;
    },
    hit: (ball, beforeY) => hitHoop(ball, beforeY, field.board),
  };
}

/** Lets the ball hit iron and glass. Returns 'in' as it drops through, 'rim' or 'board' for a hit, or ''. */
function hitHoop(ball, beforeY, glass) {
  const { radius } = ball.spec, x = ball.x - HOOP.x, z = ball.z - HOOP.z, flat = Math.hypot(x, z);
  if (beforeY >= HOOP.y && ball.y < HOOP.y && flat < RING - 0.03) {
    ball.vx *= 0.25;
    ball.vz *= 0.25;
    ball.vy = Math.max(ball.vy * 0.5, -3.4);
    return 'in';
  }
  let hit = '';
  if (flat > 1e-4) {
    const dx = x - (x / flat) * RING, dy = ball.y - HOOP.y, dz = z - (z / flat) * RING;
    const far = Math.hypot(dx, dy, dz), over = radius + TUBE - far;
    if (over > 0 && far > 1e-4) hit = reflect(ball, dx / far, dy / far, dz / far, over, 0.52) ? 'rim' : '';
  }
  const level = ball.y > BOARD.low - radius && ball.y < BOARD.high + radius && Math.abs(ball.x) < BOARD.half + radius;
  const deep = ball.z - glass;
  if (level && Math.abs(deep) < radius) {
    if (reflect(ball, 0, 0, deep >= 0 ? 1 : -1, radius - Math.abs(deep), 0.6)) hit = 'board';
  }
  return hit;
}

function reflect(ball, nx, ny, nz, over, spring) {
  ball.x += nx * over;
  ball.y += ny * over;
  ball.z += nz * over;
  const into = ball.vx * nx + ball.vy * ny + ball.vz * nz;
  if (into >= 0) return false;
  ball.vx -= (1 + spring) * into * nx;
  ball.vy -= (1 + spring) * into * ny;
  ball.vz -= (1 + spring) * into * nz;
  return into < -0.4;
}
