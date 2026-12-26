// Shake and rumble. The player feels what happens to their own machine, and anything big that happens close by.
export function createFeel(world, rig, rumble, getLocal = () => null) {
  const near = (x, z) => Math.max(0, 1 - Math.hypot(x - rig.focus.x, z - rig.focus.z) / 60);
  return {
    near, focus: rig.focus,
    /** Something a fighter did or felt. */
    own(f, shake, name) {
      const local = getLocal();
      if (f === local?.fighter) {
        if (shake) local.rig.shake(shake);
        if (name) local.rumble.hit(name);
      }
      if (f !== world.hero) return;
      if (shake && f.tie.kind === 'finish') rig.shake(shake);
      if (name) rumble.hit(name);
    },
    /** Something at a place, felt less the further away it is. */
    at(x, z, shake, name) {
      const local = getLocal();
      if (local?.fighter.alive) {
        const close = Math.max(0, 1 - Math.hypot(x - local.rig.focus.x, z - local.rig.focus.z) / 60);
        if (shake && close > 0) local.rig.shake(shake * close);
        if (name && close > 0) local.rumble.hit(name, close);
      }
      const close = near(x, z);
      if (close <= 0) return;
      if (shake && world.hero?.tie.kind === 'finish') rig.shake(shake * close);
      if (name && world.hero?.alive) rumble.hit(name, close);
    },
  };
}
