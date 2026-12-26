// The big wheel. Its gondolas are solid, so they can be stood on, climbed and hit with somebody.
import { FERRIS } from '../config/city.js';
import { addBlock, slideBlock } from '../physics/colliders.js';
import { blockAt } from '../physics/land.js';

const HANG = 1.7; // a gondola hangs this far below the rim
const CLING = 1.7;
const ROOM = FERRIS.radius * 2 + 2;

export function createFerris(world) {
  const at = world.place.ferris;
  if (!at) return null;
  const [hx, hy, hz] = FERRIS.car;
  const block = blockAt(at.x, at.z);
  const wheel = { ...at, angle: 0, turned: 0, cars: [], tick };
  const spot = (i) => {
    const angle = wheel.angle + (i / FERRIS.cars) * Math.PI * 2;
    const side = Math.sin(angle) * FERRIS.radius;
    const yaw = wheel.yaw ?? 0;
    return { x: at.x + side * Math.cos(yaw), z: at.z - side * Math.sin(yaw),
      y: FERRIS.axle - Math.cos(angle) * FERRIS.radius - HANG };
  };
  for (let i = 0; i < FERRIS.cars; i++) {
    const { x, y } = spot(i);
    wheel.cars.push({ x, y, z: at.z, shape: addBlock(world.colliders, { x, z: at.z, y0: y - hy, y1: y + hy, hx, hz,
      room: ROOM }) });
  }

  /** Whoever stands on one, or hangs from its side, goes along. */
  function carry(shape, dx, dy, dz) {
    for (const f of world.fighters) {
      const { body: b, climb } = f;
      if (!f.alive || Math.abs(b.x - shape.cx) > hx + CLING || Math.abs(b.z - shape.cz) > hz + CLING) continue;
      const on = b.grounded && Math.abs(b.y - shape.maxY) < 0.3;
      const hung = climb.active && b.y < shape.maxY + 0.5 && b.y > shape.minY - b.height;
      if (!on && !hung) continue;
      b.x += dx;
      b.y += dy;
      b.z += dz;
    }
  }

  function tick(dt) {
    const round = world.bout?.story?.number;
    if (round && world.hero) {
      const h = world.hero.body;
      const aim = Math.atan2(h.x - at.x, h.z - at.z);
      const turn = aim - (wheel.yaw ?? 0);
      wheel.yaw = (wheel.yaw ?? 0) + Math.sin(turn) * dt * round * 0.16;
      wheel.haunted = round >= 4;
    }
    wheel.turned = FERRIS.rate * dt;
    wheel.angle += wheel.turned;
    const drop = world.colliders.land?.drops[block] ?? 0;
    wheel.cars.forEach((car, i) => {
      const next = spot(i);
      const [dx, dy] = [next.x - car.x, next.y - drop - (car.shape.minY + hy)];
      const dz = next.z - car.z;
      carry(car.shape, dx, dy, dz);
      slideBlock(car.shape, dx, dz);
      car.shape.minY += dy;
      car.shape.maxY += dy;
      Object.assign(car, next);
    });
  }
  return wheel;
}
