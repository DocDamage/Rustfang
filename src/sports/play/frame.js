// Between the map and the field. Rules and players work in metres from the middle of the field, attacking toward -Z;
// everybody else needs to know where on the map that is.
export function createFrame(world, { x, z, y, yaw, flat }) {
  const { land } = world.colliders;
  let cos = Math.cos(yaw), sin = Math.sin(yaw);
  const frame = {
    x, y, z, yaw,
    /** Turns the whole field round its middle, so that the other end is now -Z. */
    turnRound() {
      frame.yaw += Math.PI;
      [cos, sin] = [-cos, -sin];
    },
    /** How far the ground at a spot on the field is above its middle. */
    floor: flat || !land ? () => 0 : (u, v) => land.heightAt(x + u * cos + v * sin, z - u * sin + v * cos) - y,
    /** A spot on the field, on the map. */
    out: (p) => ({ x: x + p.x * cos + p.z * sin, y: y + (p.y ?? 0), z: z - p.x * sin + p.z * cos }),
    /** Takes a fighter from the map to the field, and back when `way` is 1. */
    enter(f) {
      shift(f.body, -1);
      shift(f.prev, -1);
      turn(f.body, -1);
      f.yaw -= frame.yaw;
      f.prev.yaw -= frame.yaw;
    },
    leave(f) {
      for (const p of [f.body, f.prev]) {
        p.y = frame.floor(p.x, p.z);
        shift(p, 1);
      }
      turn(f.body, 1);
      f.body.vy = 0;
      f.yaw += frame.yaw;
      f.prev.yaw += frame.yaw;
    },
  };
  function shift(p, way) {
    const a = way > 0 ? p.x : p.x - x, b = way > 0 ? p.z : p.z - z;
    p.x = a * cos + b * sin * way + (way > 0 ? x : 0);
    p.z = b * cos - a * sin * way + (way > 0 ? z : 0);
    p.y += y * way;
  }
  function turn(b, way) {
    [b.vx, b.vz] = [b.vx * cos + b.vz * sin * way, b.vz * cos - b.vx * sin * way];
  }
  return frame;
}
