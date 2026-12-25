/** Listens to every event named in `on`. */
export function listen(world, on) {
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
