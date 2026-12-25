// Draws every blow onto the machine that took it, where it landed.
export function createWearEffects(world, kit, viewOf) {
  const { rng } = kit;
  let marked = null; // a blow says where it landed just before the armor it cost is announced

  world.events.on('hit', ({ target, damage, x, y, z }) => {
    if (target.isDummy) return;
    viewOf(target)?.marks.hurt(x, y, z, damage / target.def.armor);
    marked = target;
  });
  world.events.on('armorLost', ({ target, damage }) => {
    if (target.isDummy) return;
    if (marked === target) {
      marked = null;
      return;
    }
    const { x, y, z } = target.body;
    const high = target.flip.p > 0.5 ? rng.range(0.6, 4) : rng.range(0.4, 1.7);
    viewOf(target)?.marks.hurt(x + rng.range(-1.2, 1.2), y + high, z + rng.range(-1.2, 1.2), damage / target.def.armor);
  });
}
