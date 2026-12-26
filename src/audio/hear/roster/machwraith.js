const own = (f) => f?.def?.id === 'machwraith';

export function hearMachwraith(world, cues) {
  return {
    on: {
      machLaunch: (f) => cues.on('machLance', f, 0.6, 1.3),
      machPass: (f) => cues.on('machPass', f),
      machPunch: (f) => cues.on('machWash', f, 0.8, 1.2),
      swing: ({ by, move }) => own(by) && cues.on(move.heavy ? 'machLance' : 'machWash', by, 0.65),
      carMove: ({ by }) => own(by) && cues.on('machSpool', by),
      carMoveGo({ by, id }) {
        if (!own(by)) return;
        const cue = id === 'jet_wash' ? 'machWash' : id === 'lance_run' ? 'machLance' : 'machPass';
        cues.on(cue, by);
      },
      finishBlow: ({ by, last }) => own(by) && cues.on(last ? 'machWash' : 'machPass', by, 1, last ? 0.58 : 1.3),
    },
    tick() {
      for (const f of world.fighters) {
        if (!own(f) || !f.alive) continue;
        if (f.arms.hot) cues.on('machHeat', f);
        if (f.car.boosting || f.gear.on) cues.on('machSpool', f, 0.8);
      }
    },
  };
}
