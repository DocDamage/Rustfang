// Stock samurai panels must travel between the two bodies, with or without a garage build.
import { PART_IDS, PARTS } from '../src/config/parts.js';
import { fitKit } from '../src/garage/fit.js';
import { AT, POSE_SIZE } from '../src/robots/pose.js';
import { loadLook } from '../src/vehicles/roster.js';
import { createReport } from './harness.mjs';

const { check, finish } = createReport('samurai models');
const suits = {
  sawtooth: ['forkBlade', 'hornGrille', 'sidecarScales', 'chainSkirt'],
  pallbearer: ['moonBlade', 'grilleVeil', 'mourningRail', 'sillDrape', 'moonSeal', 'railShroud'],
  gallows: ['lampGantry', 'towYoke', 'bedBoard', 'toolLatch', 'chainRack', 'outerChains', 'innerChains', 'plumbBob'],
  guttermaw: ['sludgeFin', 'cheekFilter', 'hopperScraper', 'drainSkirt'],
  greasetrap: ['cleaverSign', 'stoveGrille', 'heatShield', 'kilnApron'],
  tombhaul: ['cabTusk', 'crusherBite', 'crashRail', 'ribSkirt'],
};

const point = (p) => p?.length === 3 && p.every(Number.isFinite);
const home = ({ p, r }) => point(p) && point(r);
const distinct = (parts) => new Set(parts.map((p) => p.name)).size === parts.length;

function solid(p, colors) {
  if (!colors[p.color] || !point(p.at) || (p.turn && !point(p.turn))) return false;
  if (!p.size || !p.size.filter((v) => typeof v === 'number').every(Number.isFinite)) return false;
  if (p.kind === 'plate') {
    if (p.outline.length < 3 || !p.outline.flat().every(Number.isFinite)) return false;
    const area = p.outline.reduce((sum, [x, y], i, a) => {
      const [u, v] = a[(i + 1) % a.length];
      return sum + x * v - u * y;
    }, 0);
    return p.size[0] > 0 && Math.abs(area) > 0.00001;
  }
  if (p.kind === 'ring') return p.size[0] > p.size[1] && p.size[1] > 0;
  return ['box', 'rod'].includes(p.kind) && p.size.slice(0, 3).every((v) => v > 0);
}

const crests = new Set();
for (const [id, names] of Object.entries(suits)) {
  const { model: { parts, colors }, style } = await loadLook(id);
  const groups = names.map((name) => parts.filter((p) => [name, name + 'L', name + 'R'].includes(p.name)));
  const [crest, mask, sode, skirt] = groups;
  const all = groups.flat();
  check(id + ' has a complete suit', distinct(parts) && groups.every((group) => group.length));
  check(id + ' crown sits above the mask', crest[0].bot.p[1] > mask[0].bot.p[1]
    && [...crest, ...mask].every((p) => p.bone === 'head'));
  crests.add(JSON.stringify(crest[0].shape));
  check(id + ' shoulder and waist plates follow their bones', sode.every((p) => /^upperArm[LR]$/.test(p.bone))
    && skirt.every((p) => p.bone === 'pelvis')
    && (id === 'greasetrap' ? skirt[0].shape.flat(4).some((p) => p.flip)
      : skirt.length === 2 && skirt[0].bot.p[0] === -skirt[1].bot.p[0]));
  check(id + ' has solid geometry and two homes', all.every((p) =>
    home(p.car) && home(p.bot) && p.delay >= 0 && p.delay <= 0.3 && !p.when
      && p.shape.length && p.shape.flat(4).every((piece) => solid(piece, colors))));
  check(id + ' retains stock armor with every shared part', PART_IDS.every((part) => {
    const kit = fitKit(id, parts, { [PARTS[part].slot]: part });
    return all.every((p) => !kit.hides.has(p.name));
  }));
  const guard = style.base.GUARD;
  check(id + ' can plant both feet in guard', guard.length === POSE_SIZE && guard.every(Number.isFinite)
    && guard[AT.plant] === 1 && guard[AT.footL] > 0 && guard[AT.footR] < 0);
}
check('every crest has its own shape', crests.size === Object.keys(suits).length);
finish();
