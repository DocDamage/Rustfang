// Finds a fighter's model and style. Hellblock is always ready; the others load the first time they are picked.
import { nightly } from '../config/nightmares.js';
import { STYLE } from '../robots/styles/hellblock.js';
import { MODEL } from './hellblock/model.js';
import { prepareForged } from './forged.js';

async function nightmare(id) {
  const [{ MODELS }, { STYLES }] = await Promise.all([import('./nightmares/models.js'),
    import('../robots/styles/nightmares.js')]);
  return [{ MODEL: MODELS[id] }, { STYLE: STYLES[id] }];
}

const LOADERS = {
  ...nightly((row, id) => () => nightmare(id)),
  'punchline': () => Promise.all([import('./punchline/model.js'), import('../robots/styles/punchline.js')]),
  'highwire': () => Promise.all([import('./highwire/model.js'), import('../robots/styles/highwire.js')]),
  'till': () => Promise.all([import('./till/model.js'), import('../robots/styles/till.js')]),
  'earthmover': () => Promise.all([import('./earthmover/model.js'), import('../robots/styles/earthmover.js')]),
  'railreaper': () => Promise.all([import('./railreaper/model.js'), import('../robots/styles/railreaper.js')]),
  'frostbite': () => Promise.all([import('./frostbite/model.js'), import('../robots/styles/frostbite.js')]),
  'backdraft': () => Promise.all([import('./backdraft/model.js'), import('../robots/styles/backdraft.js')]),
  'skyhook': () => Promise.all([import('./skyhook/model.js'), import('../robots/styles/skyhook.js')]),
  'undertow': () => Promise.all([import('./undertow/model.js'), import('../robots/styles/undertow.js')]),
  'lowblow': () => Promise.all([import('./lowblow/model.js'), import('../robots/styles/lowblow.js')]),
  'graveworm': () => Promise.all([import('./graveworm/model.js'), import('../robots/styles/graveworm.js')]),
  'iron-tithe': () => Promise.all([import('./iron-tithe/model.js'), import('../robots/styles/iron-tithe.js')]),
  'prismwrit': () => Promise.all([import('./prismwrit/model.js'), import('../robots/styles/prismwrit.js')]),
  sawtooth: () => Promise.all([import('./sawtooth/model.js'), import('../robots/styles/sawtooth.js')]),
  pallbearer: () => Promise.all([import('./pallbearer/model.js'), import('../robots/styles/pallbearer.js')]),
  gallows: () => Promise.all([import('./gallows/model.js'), import('../robots/styles/gallows.js')]),
  guttermaw: () => Promise.all([import('./guttermaw/model.js'), import('../robots/styles/guttermaw.js')]),
  greasetrap: () => Promise.all([import('./greasetrap/model.js'), import('../robots/styles/greasetrap.js')]),
  machwraith: () => Promise.all([import('./machwraith/model.js'), import('../robots/styles/machwraith.js')]),
  warbringer: () => Promise.all([import('./warbringer/model.js'), import('../robots/styles/warbringer.js')]),
  tombhaul: () => Promise.all([import('./tombhaul/model.js'), import('../robots/styles/tombhaul.js')]),
  skidrift: () => Promise.all([import('./skidrift/model.js'), import('../robots/styles/skidrift.js')]),
  skyreaver: () => Promise.all([import('./skyreaver/model.js'), import('../robots/styles/skyreaver.js')]),
  blacktop: () => Promise.all([import('./blacktop/model.js'), import('../robots/styles/blacktop.js')]),
};

const ready = new Map([['hellblock', { model: MODEL, style: STYLE }]]);

/** A fighter that is already loaded, or undefined. */
export const lookOf = (id) => ready.get(id);

export async function loadLook(id) {
  await Promise.all([prepareForged(id), prepareForged(`${id}-alt`)]);
  if (!ready.has(id)) {
    const [model, style] = await LOADERS[id]();
    ready.set(id, { model: model.MODEL, style: style.STYLE });
  }
  return ready.get(id);
}
