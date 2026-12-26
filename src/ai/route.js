// Finds the way to a goal along the streets and hands out the next point to steer at.
import { followWide } from './wide-route.js';
import { STEPS, SIZE, indexOf, lost, middleOf, openNear, spread, straight } from './streets.js';

const AHEAD = 9; // cells looked ahead along the way

export const createRoute = () => ({ far: new Int16Array(SIZE * SIZE), goal: -2, at: -100, x: 0, z: 0, direct: false,
  found: false });

/** Writes the next point toward (x, z) into `route.x, route.z`. */
export function follow(route, streets, b, x, z, now) {
  if(streets.wide)return followWide(route,streets,b,x,z,now);
  route.direct = straight(streets, b.x, b.z, x, z);
  if (route.direct) {
    route.x = x;
    route.z = z;
    route.found = true;
    return route;
  }
  const goal = openNear(streets, x, z);
  if (goal !== route.goal || now - route.at > 1.2) {
    route.found = spread(streets, goal, route.far);
    route.goal = goal;
    route.at = now;
  }
  let at = openNear(streets, b.x, b.z, 4);
  route.x = x;
  route.z = z;
  if (!route.found || at < 0 || lost(route.far[at])) {
    route.found = false;
    return route;
  }
  for (let i = 0; i < AHEAD; i++) {
    const next = downhill(streets, route.far, at);
    if (next < 0) break;
    const nx = middleOf(next % SIZE, streets.cell);
    const nz = middleOf(Math.floor(next / SIZE), streets.cell);
    if (i > 0 && !straight(streets, b.x, b.z, nx, nz)) break;
    at = next;
    route.x = nx;
    route.z = nz;
  }
  return route;
}

function downhill(streets, far, at) {
  const cx = at % SIZE;
  const cz = (at - cx) / SIZE;
  let best = -1;
  let least = far[at];
  for (const [dx, dz] of STEPS) {
    const nx = cx + dx;
    const nz = cz + dz;
    if (nx < 0 || nz < 0 || nx >= SIZE || nz >= SIZE) continue;
    const next = nz * SIZE + nx;
    if (far[next] >= least) continue;
    if (dx && dz && (streets.shut[cz * SIZE + nx] || streets.shut[nz * SIZE + cx])) continue;
    least = far[next];
    best = next;
  }
  return best;
}

/** Forgets the way, after the city has changed. */
export function forget(route) {
  route.goal = -2;
  route.path=null;
}

export { indexOf };
