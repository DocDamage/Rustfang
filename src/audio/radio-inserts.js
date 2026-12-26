// Counts actual program transitions. A retune, pause or failed media read never advances a station's break.
const allowable = new Set(['id', 'link', 'weather', 'comedy', 'return', 'ad']);

export function createRadioInserts() {
  const state = new Map();
  let tuned = null;

  function forStation(station) {
    if (!state.has(station)) state.set(station, { programs: 0, pending: null, recent: [], cursor: new Map() });
    return state.get(station);
  }

  return {
    tune(station) {
      if (tuned === station) return;
      if (tuned) forStation(tuned).pending = null;
      tuned = station;
    },
    completed(station) {
      if (!station || station !== tuned) return;
      const record = forStation(station);
      const count = ++record.programs;
      if (count % 4 === 0) record.pending = 'ad';
      else if (count % 2 === 0) {
        record.pending = ['link', 'weather', 'comedy', 'return', 'id'][Math.floor(count / 4) % 5];
      }
    },
    take(entries) {
      if (!tuned) return null;
      const record = forStation(tuned);
      const { pending } = record;
      if (!pending) return null;
      record.pending = null;
      const pool = [...entries].filter(([, clip]) => allowable.has(clip.slot) && clip.slot === pending
        && (pending === 'ad' && !clip.station || clip.station === tuned))
        .sort(([a], [b]) => a.localeCompare(b));
      if (pool.length === 0) return null;
      const open = pool.filter(([id]) => !record.recent.includes(id));
      const preferred = open.length ? open : pool;
      const cursor = record.cursor.get(pending) ?? 0;
      const next = pool.slice(cursor).concat(pool.slice(0, cursor)).find(([id]) =>
        !record.recent.includes(id)) ?? preferred[0];
      const sample = next;
      record.cursor.set(pending, (pool.indexOf(sample) + 1) % pool.length);
      record.recent = [...record.recent.slice(-3), sample[0]];
      return sample[1];
    },
  };
}
