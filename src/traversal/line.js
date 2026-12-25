// Where somebody's hook is, for whoever has one. It is out for a moment at a time: stop calling this and it comes home.
export const createLine = () => ({ x: 0, y: 0, z: 0, until: -100 });

export function castLine(f, x, y, z, world, seconds = 0.06) {
  Object.assign(f.line, { x, y, z, until: world.time + seconds });
}
