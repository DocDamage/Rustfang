// Everything a player owns: which parts, and five builds for each fighter. Kept between visits, and never trusted:
// whatever cannot be read, or makes no sense, is quietly left out.
import { DEEDS } from '../config/signature.js';
import { ALL_IDS } from '../config/fighters.js';
import { FACTORY } from '../config/paint.js';
import { PART_IDS, SLOTS, STARTERS } from '../config/parts.js';
import { openedBy, tidySign } from './signature.js';
import { tidyParts } from './builds.js';
import { tidyPaint } from './paint-job.js';

export const LOCKER_KEY = 'rustfang.garage.v1';
export const BUILDS = 5;

const isPlain = ({ parts, paint, sign }) => (!sign || sign === 'crest') && SLOTS.every((slot) => !parts[slot])
  && Object.keys(FACTORY).every((key) => paint[key] === FACTORY[key]);

const listOf = (raw) => (Array.isArray(raw) ? raw : []);

/** A sound copy of whatever was saved. Starting parts are always there. */
export function tidyLocker(raw) {
  const owned = new Set([...STARTERS, ...listOf(raw?.owned).filter((id) => PART_IDS.includes(id))]);
  const fighters = Object.fromEntries(ALL_IDS.map((id) => {
    const from = raw?.fighters?.[id];
    const deeds = Number.isSafeInteger(from?.deeds) && from.deeds > 0 ? from.deeds : 0;
    const at = Number.isInteger(from?.at) && from.at >= 0 && from.at < BUILDS ? from.at : 0;
    const saves = Array.from({ length: BUILDS }, (_, i) => {
      const save = listOf(from?.saves)[i];
      const parts = tidyParts(save?.parts);
      for (const slot of SLOTS) if (!owned.has(parts[slot])) parts[slot] = null;
      return { parts, paint: tidyPaint(save?.paint), sign: tidySign(id, save?.sign, deeds) };
    });
    return [id, { at, saves, deeds }];
  }));
  return { owned, fighters };
}

/** `store` has recall(key) and remember(key, value). */
export function createLocker(store) {
  const { owned, fighters } = tidyLocker(store.recall(LOCKER_KEY));
  let keptIn = store.keptIn ?? 'browser';

  /** Untouched builds and starting parts are left out, so that it fits in an address when it has to. */
  function keep() {
    const used = Object.entries(fighters).map(([id, { at, saves, deeds }]) => (
      [id, { at, deeds, saves: saves.map((save) => (isPlain(save) ? null : save)) }]));
    keptIn = store.remember(LOCKER_KEY, { owned: [...owned].filter((id) => !STARTERS.includes(id)),
      fighters: Object.fromEntries(used.filter(([, { at, saves, deeds }]) => at || deeds || saves.some(Boolean))) });
  }

  return {
    has: (id) => id === null || owned.has(id),
    count: (slot, partsIn) => partsIn(slot).filter((id) => owned.has(id)).length,
    /** Where it is all kept: 'browser', 'address' or 'page'. */
    get keptIn() { return keptIn; },
    get total() { return owned.size; },
    /** Which of a fighter's builds is in use, from 0. */
    at: (id) => fighters[id].at,
    choose(id, at) {
      fighters[id].at = ((at % BUILDS) + BUILDS) % BUILDS;
      keep();
    },
    /** The build in use: { parts, paint }. */
    build: (id) => fighters[id].saves[fighters[id].at],
    /** Keeps a build. Parts nobody has earned yet are left off it. */
    put(id, { parts, paint, sign }) {
      const safe = tidyParts(parts);
      for (const slot of SLOTS) if (!owned.has(safe[slot])) safe[slot] = null;
      const entry = fighters[id];
      const socket = tidySign(id, sign ?? entry.saves[entry.at].sign, entry.deeds);
      entry.saves[entry.at] = { parts: safe, paint: tidyPaint(paint), sign: socket };
      keep();
    },
    deeds: (id) => fighters[id].deeds,
    master(id) {
      fighters[id].deeds = Math.max(fighters[id].deeds, ...Object.values(DEEDS));
      keep();
    },
    finish(id) {
      fighters[id].deeds += 1;
      keep();
      return openedBy(id, fighters[id].deeds);
    },
    /** Returns false for one that was already here. */
    earn(id) {
      if (!PART_IDS.includes(id) || owned.has(id)) return false;
      owned.add(id);
      keep();
      return true;
    },
  };
}
