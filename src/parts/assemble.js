// Turns a fighter's part files into the finished list, with right-hand copies of every mirrored part.
const PAIRED_BONES = new Set(['upperArm', 'foreArm', 'hand', 'thigh', 'calf', 'foot']);
const NOWHERE = [0, 0, 0];

function place(source, flip) {
  const [x, y, z] = source.p;
  const [rx, ry, rz] = source.r ?? NOWHERE;
  return flip ? { p: [-x, y, z], r: [rx, -ry, -rz] } : { p: [x, y, z], r: [rx, ry, rz] };
}

const onSide = (bone, suffix) => (PAIRED_BONES.has(bone) ? bone + suffix : bone);

function side(part, suffix, flip, shift) {
  const car = place(part.car, flip);
  car.p = car.p.map((v, i) => v + shift[i]);
  return {
    ...part,
    name: part.name + suffix,
    side: suffix === 'L' ? 1 : suffix === 'R' ? -1 : 0,
    bone: onSide(part.bone, suffix),
    car,
    bot: place(part.bot, flip),
    // Where the part goes while the signature traversal gear is out, if it moves at all.
    ...(part.gear && { gear: { ...place(part.gear, flip), bone: onSide(part.gear.bone ?? part.bone, suffix) } }),
  };
}

/** `shift` moves the vehicle's centre line, for machines that are not the same on both sides. */
export const assemble = (lists, shift = NOWHERE) => lists.flat().flatMap((part) => (
  part.mirror ? [side(part, 'L', false, shift), side(part, 'R', true, shift)] : [side(part, '', false, shift)]
));
