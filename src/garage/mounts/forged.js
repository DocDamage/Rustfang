// The RFMs still carry some sockets from the older procedural models. Mount kit
// on the finished panels in these five builds, leaving the fallback rigs alone.
const back = -Math.PI / 2;

// The fork steers and the front wheel projects well beyond the sidecar.
// Carry the four sections as one narrow blade across the sidecar's bow.
const bike = {
  k: .58, rail: true,
  car: {
    inner: { p: [-.22, .42, .96] },
    outer: { p: [.02, .42, .94], r: [0, .12, 0] },
  },
  hand: {
    inner: { bone: 'hand', bot: { p: [0, -.39, .02], r: [Math.PI / 2, 0, 0] } },
    outer: { bone: 'hand', bot: { p: [.17, -.18, .02], r: [0, Math.PI / 2, 0] } },
  },
  // Right robot panels ride on the chainsaw housing, clear of its moving blade.
  right: {
    inner: { car: { p: [-.46, .42, .96], r: [0, 0, 0] }, bone: 'foreArm', bot: { p: [0, -.42, .30] } },
    outer: { car: { p: [-.70, .42, .94], r: [0, -.12, 0] }, bone: 'foreArm',
      bot: { p: [.22, -.40, 0], r: [0, Math.PI / 2, 0] } },
  },
};

const engines = {
  // Both side fans belong to the hopper. Fit the motor to the rear louvre.
  guttermaw: {
    car: { p: [0, 1.01, -2.01], r: [back, 0, 0] },
    bot: { p: [0, .60, -.77], r: [back - .55, 0, 0] },
  },
  // The roof vent and its rotor come off together. Leave the chimney and sign clear.
  greasetrap: {
    hides: ['fanBox', 'fan'],
    car: { p: [.23, 3.01, -1.64] },
    bot: { p: [0, .02, -.56], r: [back, 0, 0] },
  },
  // Neither forged bonnet has a separate stock blower. Follow the slope of
  // each bonnet, then mount on Tombhaul's breast or Blacktop's back.
  tombhaul: {
    car: { p: [0, 2.77, 1.42], r: [.08, 0, 0] },
    bot: { p: [0, -.31, .53], r: [1.15, 0, 0] },
  },
  blacktop: {
    car: { p: [0, 1.06, 1.37], r: [.08, 0, 0] },
    bot: { p: [0, .18, -.22], r: [back, 0, 0] },
  },
};

// Move Blacktop's blade towards the fender and the gyro towards the grille
// when the centre of the bonnet holds a motor. Its broken stub follows too.
export function clearEngine(piece) {
  const blade = piece.name.startsWith('iaido');
  if (!blade && !piece.name.startsWith('gyro')) return piece;
  const shift = ({ p: [x, y, z], r }, car) => {
    const p = car ? (blade ? [x + .28, y - .04, z] : [x, y - .05, z + .33])
      : [x, y - .28, z];
    return { p, r };
  };
  const move = (pose) => ({
    ...pose, car: shift(pose.car, true), bot: blade ? pose.bot : shift(pose.bot, false),
  });
  return { ...move(piece), ...(piece.work && { work: move(piece.work) }) };
}

export function forgedMounts(id, mounts) {
  if (id === 'sawtooth') return { ...mounts, front: bike };
  if (!engines[id]) return mounts;
  const { k, bone, delay } = mounts.engine;
  return { ...mounts, engine: { k, bone, delay, ...engines[id] } };
}
