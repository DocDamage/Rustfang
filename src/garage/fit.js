// Works out everything that is bolted onto one fighter: which pieces, where they sit on the car, and where on the
// robot.
//   A piece either has its own way between the two (`car`, `bone`, `bot`), or it is bolted to another part (`on`, `at`)
//   and goes wherever that goes. `on` names one of the fighter's own parts, or another piece in the same list.
//   Pieces of signature parts may also have `work`: where they go while the part is at work, as { car, bot, bone } for
//   the first kind and { at } for the second. Bone 'grip' is whatever both hands are holding.
import { SLOTS } from '../config/parts.js';
import { signOf, SOCKETS } from '../config/signature.js';
import { scaled } from '../parts/pieces.js';
import { decal } from './decal.js';
import { MODELS } from './models.js';
import { MOUNTS } from './mounts.js';
import { clearEngine, forgedMounts } from './mounts/forged.js';
import { SIGN_MODELS } from './signature.js';
import { stumps } from './stumps.js';

const PAIRED = new Set(['upperArm', 'foreArm', 'hand', 'thigh', 'calf', 'foot']);
const NOWHERE = [0, 0, 0];

function place({ p = NOWHERE, r = NOWHERE }, flip) {
  return flip ? { p: [-p[0], p[1], p[2]], r: [r[0], -r[1], -r[2]] } : { p, r };
}

/** One side of a piece. `find` turns the name of a host into its number. */
function side(piece, suffix, find) {
  const flip = suffix === 'R';
  const out = { ...piece, name: piece.name + suffix, side: piece.way ?? (suffix === 'L' ? 1 : flip ? -1 : 0),
    delay: piece.delay ?? 0.1 };
  if (piece.on) {
    out.host = find(piece.on, suffix);
    out.at = place(piece.at ?? {}, flip);
    if (piece.work) out.work = { at: place(piece.work.at ?? piece.at ?? {}, flip) };
    return out;
  }
  const swap = (flip && piece.right) || {};
  const own = (bone) => (PAIRED.has(bone) ? bone + suffix : bone);
  out.bone = own(swap.bone ?? piece.bone);
  out.car = swap.car ?? place(piece.car, flip);
  out.bot = place(swap.bot ?? piece.bot, flip);
  if (piece.work) {
    const { car, bot, bone } = piece.work;
    out.work = { car: car ? place(car, flip) : out.car, bot: bot ? place(bot, flip) : out.bot,
      bone: bone ? own(bone) : out.bone };
  }
  return out;
}

/** `paired` pieces come in twos, the right one a mirror image. */
function spread(pieces, parts, first) {
  const out = [];
  const find = (name, suffix) => {
    const own = out.findIndex((piece) => piece.name === name + suffix || piece.name === name);
    if (own >= 0) return first + own;
    const i = parts.findIndex((part) => part.name === name + suffix);
    return i >= 0 ? i : parts.findIndex((part) => part.name === name);
  };
  for (const piece of pieces) {
    for (const suffix of piece.mirror ? ['L', 'R'] : [piece.only ?? '']) {
      const made = side(piece, suffix, find);
      if (made.host === -1) throw new Error(`Nothing called ${piece.on} to hold ${piece.name}`);
      out.push(made);
    }
  }
  return out;
}

/**
 * Everything on a fighter with these parts. `parts` is its own finished list. Returns the added pieces slot by slot, so
 * that what has been built once can be used again, the names of its own parts that make way, and how it stands.
 * `sticker` is a picture from the paint shop, or 'none'. It is left off panels that are not there.
 */
export function fitKit(id, parts, fit, sticker = 'none') {
  const mounts = parts[0]?.mounts ? forgedMounts(id, parts[0].mounts) : MOUNTS[id];
  const kit = { pieces: [], groups: [], hides: new Set(), lift: 0, rise: 0, still: false };
  const add = (key, made) => {
    for (const name of made.hides ?? []) for (const end of ['', 'L', 'R']) kit.hides.add(name + end);
    kit.lift += made.lift ?? 0;
    kit.rise += made.rise ?? 0;
    kit.still ||= Boolean(made.still);
    const data=parts[0]?.blenderArmor;
    const list = spread(made.pieces, parts, parts.length + kit.pieces.length).map(p=>{
      const addition=p.sign && data?.parts[p.name];
      return addition?{...p,shape:[...p.shape,...addition]}:p;
    });
    kit.groups.push({ key: `${parts[0]?.blenderArmorKey ?? id}/${key}`, from: kit.pieces.length, list });
    kit.pieces.push(...list);
  };
  add('stumps', stumps(mounts));
  for (const socket of SOCKETS) {
    const sign = signOf(id, socket);
    if (!sign) continue;
    add(sign.id, { pieces: SIGN_MODELS[sign.id](mounts, parts)
      .filter(({ name }) => mounts.signs?.[name] !== null)
      .map((piece) => {
        const { extra = [], k, ...own } = mounts.signs?.[piece.name] ?? {};
        const made = { ...piece, ...own, sign: socket, ...(k && { shape: scaled(k, ...piece.shape) }) };
        const fitted = id === 'blacktop' && fit.engine && parts[0]?.mounts ? clearEngine(made) : made;
        return extra.length ? { ...fitted, shape: [...fitted.shape, ...extra] } : fitted;
      }) });
  }
  for (const slot of SLOTS) if (fit[slot]) {
    const mount = slot === 'guns' ? { ...mounts, driver: id } : mounts;
    add(fit[slot], MODELS[fit[slot]](mount, parts));
  }
  if (sticker !== 'none') {
    const pieces = decal(mounts, sticker).pieces.filter(({ on }) => !kit.hides.has(on));
    add(`decal-${sticker}${pieces.map(({ on }) => on)}`, { pieces });
  }
  return kit;
}
