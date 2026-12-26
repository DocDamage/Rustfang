// Which super and which ultimate each fighter has in each form. The numbers behind them are in the kits folder.
export const KITS = {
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
