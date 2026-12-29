// The people sculpted one by one from their realistic turnarounds. They stand in for their drawn selves wherever
// those live, work or play. Whoever is still being worked on can be looked at with ?sculpt=id&folk=id.
const letters = (role, some) => [...some].map((letter) => `rf${role}${letter}`);
const STREET = ['002', '003', '004', '005', '006', '007', '008', '009', '010', '011'];
const BANDS = {
  gilt: ['vesper', 'knox', 'relay'], axle: ['kit', 'grimm', 'rook'], prism: ['mio', 'aza', 'lux'],
  briar: ['june', 'pike', 'wren'], sol: ['alba', 'teo', 'nico'], rites: ['dirge', 'static', 'seance'],
  curb: ['rush', 'jinx', 'brick'], iron: ['morga', 'cairn', 'ash'], sugar: ['kip', 'rio', 'tizzy'],
  venom: ['raven', 'dove', 'ruby'],
};
const SOLO = ['mile-marker', 'cherry-toll', 'fog-index', 'indigo-quill', 'gravel-jack', 'mothbyte'];

const finished = ['rf117a', ...letters('001', 'bcd'), ...STREET.flatMap((role) => letters(role, 'abcd')),
  ...Object.entries(BANDS).flatMap(([band, members]) => members.map((name) => `mu-${band}-${name}`)),
  ...SOLO.map((name) => `mu-${name}`)];
export const inProgress = ['rf001a', 'rf012a', 'rf012b'];
export const sewerIds = letters('011', 'abcd');
export const gasIds = ['rf012a', 'rf012b'];
/** These have an older sculpt under their own name. */
export const renewed = [...inProgress, ...sewerIds];

const query = new URLSearchParams(globalThis.location?.search);
const asked = (query.get('sculpt') || '').split(',');
const shown = query.get('sculpt') === '0' ? [] : [...finished, ...inProgress.filter((id) => asked.includes(id))];
const lookup = new Set(shown);

export const realismIds = [...finished, ...inProgress];
export const REALISTIC = shown;
export const isRealistic = (id) => lookup.has(id);
export const isSewerWorker = (id) => sewerIds.includes(id) && lookup.has(id);
export const isGasWorker = (id) => gasIds.includes(id) && lookup.has(id);
export const realismAsset = (id) => renewed.includes(id) ? `${id}-realism` : id;
/** The file to fetch for somebody in the crowd. */
export const realisticAsset = (id) => lookup.has(id) ? realismAsset(id) : id;
