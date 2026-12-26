export function hearBlacktop(world, cues) {
  const owns = (f) => f.def.id === 'blacktop';
  return { on: {
    bothBarrels: ({ by }) => cues.on('bothBarrels', by),
    hotAir: ({ by }) => cues.on('coupePop', by),
    carMove: ({ by }) => owns(by) && cues.on('shift', by),
    carMoveGo: ({ by }) => owns(by) && cues.on('coupePop', by),
    super: (f) => owns(f) && cues.on('coupePop', f, 0.75, 0.8),
    ultGo: ({ by }) => owns(by) && cues.on('coupePop', by, 1.2, 1.15),
    finishBlow: ({ by, last }) => owns(by) && cues.on(last ? 'bothBarrels' : 'shift', by),
  } };
}
