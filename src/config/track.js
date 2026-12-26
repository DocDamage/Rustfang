// Two 210 m straights joined by two 200 m radius turns. Each waypoint is about 13 m from the next.
export const TRACK = { radius: 200, half: 105, width: 40, reach: 348, steps: 128 };

export function station(index, offset = 0) {
  const { radius, half, steps } = TRACK;
  const side = index < steps / 2 ? 1 : -1;
  const i = index % (steps / 2);
  const a = Math.max(0, i - 16) * Math.PI / 48;
  const x = (i < 16 ? (i / 8 - 1) * half : half) + Math.sin(a) * (radius + offset);
  return { x: side * x, z: side * Math.cos(a) * (radius + offset), y: 0,
    yaw: Math.PI / 2 + a + (side === 1 ? 0 : Math.PI) };
}

export function outsideOval(x, z) {
  return Math.hypot(Math.max(0, Math.abs(x) - TRACK.half), z) - TRACK.radius;
}
