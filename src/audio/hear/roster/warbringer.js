export function hearWarbringer(world, cues) {
  const owns = (f) => f.def.id === 'warbringer';
  return {
    on: {
      siegeFire: ({ by }) => cues.on('siegeGun', by),
      mineOut: ({ by }) => cues.on('breech', by),
      coaxRound: ({ by }) => cues.on('coax', by),
      batteryMark: ({ x, y, z }) => cues.at('incoming', x, y, z),
      shrugged: ({ f }) => owns(f) && cues.on('plating', f),
      carMove: ({ by }) => owns(by) && cues.on('breech', by, 0.8, 0.8),
      ultimate: ({ by }) => owns(by) && cues.on('orders', by),
      finishBlow: ({ by, step, last }) => owns(by) && cues.on(last ? 'siegeGun' : step === 1 ? 'orders' : 'breech', by),
    },
    tick() {
      for (const f of world.fighters) {
        if (owns(f) && f.alive && f.form === 'car' && Math.hypot(f.body.vx, f.body.vz) > 3) cues.on('treads', f);
      }
    },
  };
}
