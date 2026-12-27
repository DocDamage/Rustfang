// Which super and which ultimate each fighter has in each form. The numbers behind them are in the kits folder.
import { nightly } from './nightmares.js';

export const KITS = {
  ...nightly((row, id) => ({ car: `${id}_run`, robot: `${id}_kata`, carUlt: `${id}_road`, robotUlt: `${id}_last` })),
  'punchline': { car: 'punchline_run', robot: 'punchline_kata',
    carUlt: 'punchline_road', robotUlt: 'punchline_last' },
  'highwire': { car: 'highwire_run', robot: 'highwire_kata',
    carUlt: 'highwire_road', robotUlt: 'highwire_last' },
  'till': { car: 'till_run', robot: 'till_kata',
    carUlt: 'till_road', robotUlt: 'till_last' },
  'earthmover': { car: 'earthmover_run', robot: 'earthmover_kata',
    carUlt: 'earthmover_road', robotUlt: 'earthmover_last' },
  'railreaper': { car: 'railreaper_run', robot: 'railreaper_kata',
    carUlt: 'railreaper_road', robotUlt: 'railreaper_last' },
  'frostbite': { car: 'frostbite_run', robot: 'frostbite_kata',
    carUlt: 'frostbite_road', robotUlt: 'frostbite_last' },
  'backdraft': { car: 'backdraft_run', robot: 'backdraft_kata',
    carUlt: 'backdraft_road', robotUlt: 'backdraft_last' },
  'skyhook': { car: 'skyhook_run', robot: 'skyhook_kata',
    carUlt: 'skyhook_road', robotUlt: 'skyhook_last' },
  'undertow': { car: 'undertow_run', robot: 'undertow_kata',
    carUlt: 'undertow_road', robotUlt: 'undertow_last' },
  'lowblow': { car: 'lowblow_run', robot: 'lowblow_kata',
    carUlt: 'lowblow_road', robotUlt: 'lowblow_last' },
  'graveworm': { car: 'graveworm_run', robot: 'graveworm_kata',
    carUlt: 'graveworm_road', robotUlt: 'graveworm_last' },
  'iron-tithe': { car: 'iron-tithe_run', robot: 'iron-tithe_kata',
    carUlt: 'iron-tithe_road', robotUlt: 'iron-tithe_last' },
  'prismwrit': { car: 'prismwrit_run', robot: 'prismwrit_kata',
    carUlt: 'prismwrit_road', robotUlt: 'prismwrit_last' },
  hellblock: { car: 'nitro', robot: 'rush', carUlt: 'wheels', robotUlt: 'round' },
  sawtooth: { car: 'ripper', robot: 'cyclone', carUlt: 'buzzsaw', robotUlt: 'cuts' },
  pallbearer: { car: 'casket', robot: 'reaping', carUlt: 'procession', robotUlt: 'grave' },
  gallows: { car: 'repo', robot: 'whirl', carUlt: 'impound', robotUlt: 'wrecking' },
  guttermaw: { car: 'returns', robot: 'vortex', carUlt: 'cleaning', robotUlt: 'swallow' },
  greasetrap: { car: 'cooker', robot: 'greasefire', carUlt: 'dinner', robotUlt: 'special' },
  tombhaul: { car: 'highway', robot: 'sixfeet', carUlt: 'crusher', robotUlt: 'crawl' },
  skidrift: { car: 'pinwizard', robot: 'thousandone', carUlt: 'skidlanes', robotUlt: 'skidchain' },
  skyreaver: { car: 'funeral', robot: 'fallingstar', carUlt: 'protocol', robotUlt: 'judgement' },
  blacktop: { car: 'boulevard', robot: 'eightcount', carUlt: 'lastlap', robotUlt: 'lastcount' },
  machwraith: { car: 'mach_madness', robot: 'twin_turbine', carUlt: 'redline_run', robotUlt: 'redline_dive' },
  warbringer: { car: 'barrage', robot: 'suppression', carUlt: 'opzero', robotUlt: 'firingline' },
};

const ULTS = new Set(Object.values(KITS).flatMap((kit) => [kit.carUlt, kit.robotUlt]));

export const isUltimate = (kind) => ULTS.has(kind);

/** `form` is 'car' or 'robot'. */
export const superOf = (id, form) => KITS[id][form];
export const ultimateOf = (id, form) => KITS[id][`${form}Ult`];
