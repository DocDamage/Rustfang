// Fictional showroom armaments. The pierce multiplier applies only to machine weak points.
const item = (name, type, frames, damage, reach, drive, lift, machine, color, notes, cells = 0) => ({
  name, type, frames, damage, reach, drive, lift, machine, color, notes, cells,
  kind: type === 'gun' ? 'firearm' : 'weapon',
});

const SHARED = {
  bumperBar: item('Bumper Bar', 'melee', [15, 4, 21], 19, 2.85, 3, 2, 1.32, 0xaab1c5,
    'Wide strike with extra reach against chassis seams.'),
  signalBuckler: item('Signal Buckler', 'melee', [10, 5, 19], 14, 2.15, 6, 1, 1.1, 0xf5bb55,
    'Guarding before the strike converts it into a quick shield shove.'),
  pitStinger: item('Pit Stinger', 'gun', [8, 1, 17], 8, 17, 0, 0, 1.05, 0xffda83,
    'Quick pulse for midrange pressure.', 8),
  flarePopper: item('Flare Popper', 'gun', [15, 1, 25], 16, 27, 0, 1, 1.22, 0xff773e,
    'Longer windup and a bright single tracer.', 4),
};

export const ARMORIES = {
  mara: {
    ropeMitts: item('Rope Mitts', 'melee', [9, 4, 14], 16, 1.92, 5, 1, 1.24, 0xffaf72,
      'Short armored-glove strike. Cashes in Read for a sharper stagger.'),
    bellClapper: item('Bell Clapper', 'melee', [18, 5, 25], 25, 2.7, 4, 4, 1.58, 0xf4b965,
      'Slow bell hammer for exposed joints and parked-chassis seams.'),
    countNine: item('Count Nine', 'gun', [10, 1, 19], 12, 23, 0, 0, 1.2, 0xff844d,
      'Compact punchy pulse pistol.', 6),
    lastCall: item('Last Call', 'gun', [15, 2, 25], 21, 11, -2, 1, 1.52, 0xffbe83,
      'Short cone blast that clears space when a machine closes in.', 4),
    ...SHARED,
  },
  luz: {
    railBlades: item('Rail Blades', 'melee', [8, 4, 16], 14, 2.4, 9, 1, 1.16, 0xec698c,
      'Twin blades pass along the target. Carry extends the travel.'),
    hairpinHook: item('Hairpin Hook', 'melee', [13, 5, 22], 19, 2.8, 7, 3, 1.48, 0x7ce1cf,
      'Curved hook for a flanking pass or wrist punish.'),
    laneLaser: item('Lane Laser', 'gun', [9, 1, 16], 9, 24, 2, 0, 1.14, 0xff7db9,
      'Fast beam that preserves some sliding momentum.', 9),
    slipstream: item('Slipstream', 'gun', [13, 2, 23], 16, 19, 4, 1, 1.4, 0x70efed,
      'A double-line tracer and a sharp exit from the shot.', 5),
    ...SHARED,
  },
};

export function makeArmory(id) {
  const items = ARMORIES[id];
  return { items, ids: Object.keys(items), slot: -1,
    cells: Object.fromEntries(Object.entries(items).map(([key, spec]) => [key, spec.cells])), recharge: {} };
}

export function equipped(human) {
  return human.armory.ids[human.armory.slot] ?? null;
}

export function cycleWeapon(human, direction) {
  const armory = human.armory;
  const total = armory.ids.length + 1;
  armory.slot = (armory.slot + 1 + direction + total) % total - 1;
  return equipped(human);
}

export function chargeWeapons(h, world) {
  const { items, cells, recharge } = h.armory;
  for (const key of Object.keys(recharge)) {
    if (world.time < recharge[key]) continue;
    cells[key] += 1;
    if (cells[key] >= items[key].cells) delete recharge[key];
    else recharge[key] = world.time + 0.85;
  }
}

export function ammo(h, key, world) {
  const { cells, items, recharge } = h.armory;
  if (!items[key].cells) return true;
  if (cells[key] <= 0) return false;
  cells[key]--;
  recharge[key] = world.time + 2.0;
  return true;
}
