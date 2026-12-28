// The diamond: home plate is 0, 0 and center field is toward -Z, so first base is out to the right.
const { hypot, max, SQRT1_2 } = Math;
const ROOM = 0.3;

/** `field` has the metres between bases, to the mound, and the fence as corners [x, z, height] all the way round. */
export function createDiamond(field) {
  const b = field.base * SQRT1_2, { fence } = field;
  const bases = [{ x: 0, z: 0 }, { x: b, z: -b }, { x: 0, z: -2 * b }, { x: -b, z: -b }, { x: 0, z: 0 }];
  const sides = fence.map((from, i) => {
    const to = fence[(i + 1) % fence.length], x = to[0] - from[0], z = to[1] - from[1], long = hypot(x, z) || 1;
    return { x: from[0], z: from[1], dx: x / long, dz: z / long, long, high: from[2] };
  });

  const inside = (x, z) => {
    let odd = false;
    for (const s of sides) {
      const [az, bz] = [s.z, s.z + s.dz * s.long];
      if ((az > z) !== (bz > z) && x < s.x + (s.dx * s.long * (z - az)) / (bz - az)) odd = !odd;
    }
    return odd;
  };
  /** The nearest stretch of fence and the spot on it. */
  function nearestSide(x, z) {
    let best = null, least = Infinity;
    for (const s of sides) {
      const u = max(0, Math.min(s.long, (x - s.x) * s.dx + (z - s.z) * s.dz));
      const at = { x: s.x + s.dx * u, z: s.z + s.dz * u }, far = hypot(x - at.x, z - at.z);
      if (far < least) [best, least] = [{ ...at, side: s, far }, far];
    }
    return best;
  }
  /** How far the fence is from the plate in a direction, 0 being straight out to center. */
  function deep(angle) {
    const x = Math.sin(angle), z = -Math.cos(angle);
    let far = 20;
    while (far < 160 && inside(x * far, z * far)) far += 1;
    return far;
  }

  return { ...field, bases, inside, nearestSide, deep, center: deep(0),
    mound: { x: 0, z: -field.mound }, catcher: { x: 0, z: 4.7 }, // behind the camera, out of the way of the pitch
    fair: (p) => p.z < 0 && Math.abs(p.x) <= -p.z + 0.1,
    /** Keeps somebody an arm's width off the fence, so that running along it is as smooth as anywhere else. */
    contain(body) {
      const { x, z, far, side } = nearestSide(body.x, body.z), ok = inside(body.x, body.z);
      if (ok && far >= ROOM) return;
      let [nx, nz] = far > 0.01 ? [(body.x - x) / far, (body.z - z) / far] : [-side.dz, side.dx];
      if (far > 0.01 ? !ok : !inside(x + nx * 0.1, z + nz * 0.1)) [nx, nz] = [-nx, -nz];
      body.x = x + nx * ROOM;
      body.z = z + nz * ROOM;
    },
    /** Sends a ball back off the fence. Returns 'over' when it cleared it instead, or 'wall'. */
    bounce(ball, floor) {
      if (inside(ball.x, ball.z)) return '';
      const { side, x, z } = nearestSide(ball.x, ball.z);
      // With no fence there is long grass, which stops a ball that has already landed.
      if (ball.y - floor > side.high && (side.high || !ball.bounces)) return 'over';
      let [nx, nz] = [-side.dz, side.dx];
      if (!inside(x + nx * 0.4, z + nz * 0.4)) [nx, nz] = [-nx, -nz];
      const into = ball.vx * nx + ball.vz * nz;
      if (into < 0) {
        ball.vx = (ball.vx - 2 * into * nx) * 0.4;
        ball.vz = (ball.vz - 2 * into * nz) * 0.4;
      }
      ball.x = x + nx * 0.12;
      ball.z = z + nz * 0.12;
      return 'wall';
    } };
}
export const BASE_NAMES = ['HOME', 'FIRST', 'SECOND', 'THIRD', 'HOME'];
