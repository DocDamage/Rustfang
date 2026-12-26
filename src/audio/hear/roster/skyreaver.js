const own = (f) => f?.def?.id === 'skyreaver';

export function hearSkyreaver(world, cues) {
  return {
    on: {
      skyShot: ({ by }) => cues.on('plasma', by),
      skyPass: (f) => cues.on('skyDive', f),
      skyBurn: ({ by }) => cues.on('skyBeam', by),
      skyMissile: ({ by }) => cues.on('skyMissile', by),
      skyLock: ({ target }) => cues.on('lockTone', target),
      skyMark: ({ x, y, z }) => cues.at('lockTone', x, y, z, 0.8, 0.85),
      skyLanding: ({ by }) => cues.on('thud', by),
      starfall: ({ by }) => cues.on('thud', by, 1.2),
      swing: ({ by, move }) => own(by) && cues.on(move.id === 'gravity_drop' ? 'skyDive' : 'wingCut', by),
      carMove: ({ by, id }) => own(by) && cues.on(id === 'skyfall' ? 'skyDive' : 'plasmaCharge', by),
      finishBlow: ({ by, last }) => own(by) && cues.on(last ? 'thud' : 'turbine', by),
    },
    tick() {
      for (const f of world.fighters) {
        if (own(f) && f.alive && (f.car.boosting || !f.body.grounded)) cues.on('turbine', f, 0.7);
      }
    },
  };
}
