// Damage to buildings. The simulation only keeps what matters to the fight; the view keeps the holes.

/** Marks everything within `radius` of a point, and counts it against whatever may come down. */
export function scar(world, x, y, z, radius, power, by) {
  if (!['city','world','arena'].includes(world.place.kind) || power <= 0) return;
  world.events.emit('scar', { x, y, z, radius, power, by });
  world.ruin?.hurt(x, y, z, radius, power, by);
  if(world.place.kind==='world')world.props?.hurt(x,y,z,radius,power);
}
