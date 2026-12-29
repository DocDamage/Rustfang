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

/** A part bolted to an earlier one: `at` says where on it, and it goes wherever that goes. */
function onto(part, suffix, flip) {
  return { ...part, name: part.name + suffix, side: flip ? -1 : 1, on: part.on + suffix, at: place(part.at, flip) };
}

/** Finds what each of those is bolted to. Hosts are never turned on the vehicle, so adding up is enough there. */
function hosted(part, i, parts) {
  if (part.column) {
    const host = parts.findIndex(({ name }) => name === part.column);
    if (host < 0 || host >= i) throw new Error("Missing steering column for " + part.name);
    const { car } = parts[host];
    return { ...part, host, at: { p: part.car.p.map((v, j) => v - car.p[j]), r: part.car.r } };
  }
  if (!part.on) return part;
  const host = parts.findIndex(({ name }) => name === part.on);
  const { car, bone, bot, delay } = parts[host];
  return { ...part, host, bone, bot, delay, car: { p: car.p.map((v, k) => v + part.at.p[k]), r: car.r } };
}

/** `shift` moves the vehicle's centre line, for machines that are not the same on both sides. */
export const assemble = (lists, shift = NOWHERE) => lists.flat().flatMap((part) => {
  if (part.on) return [onto(part, 'L', false), onto(part, 'R', true)];
  return part.mirror ? [side(part, 'L', false, shift), side(part, 'R', true, shift)] : [side(part, '', false, shift)];
}).map(hosted);
