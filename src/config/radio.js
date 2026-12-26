import { ALBUMS } from './albums.js';

// Stable station IDs, independent of archive order. Score returns control to the existing adaptive player.
export const DIAL = [
  ['score', 'OFF', 'Game soundtrack', 'Adaptive score'],
  ['velocity', '106.1', 'Midnight Velocity', 'Night drive'],
  ['astral', '106.7', 'Astral Horizons', 'Space fantasy'],
  ['dominion', '107.9', 'Draconic Dominion', 'Dragon kingdom'],
  ['history', '88.1', 'Time Capsule', 'History'],
  ['scifi', '89.5', 'Future Shock', 'Science fiction'],
  ['nature', '90.5', 'Beyond the City', 'Nature'],
  ['science', '91.7', 'Cortex', 'Science'],
  ['travel', '92.5', 'The Long Road', 'Travel'],
  ['technology', '93.7', 'Machine Talk', 'Technology'],
  ['hobbies', '94.3', 'Backlot Radio', 'Hobbies'],
  ['drama', '95.5', 'Rustfang Radio Theatre', 'Radio plays'],
  ['food', '96.1', 'Grease Trap Kitchen', 'Food'],
  ['mystery', '96.6', 'Strange Signals', 'Mystery'],
  ['sports', '97.1', 'The Pit', 'Sports'],
  ['detective', '98.3', 'The Case Files', 'Detective stories'],
  ['horror', '99.3', 'Dead Frequency', 'Horror'],
  ['variety', '100.9', 'Open Channel', 'Variety'],
  ['daily-life', '103.5', 'Street Talk', 'Everyday life'],
  ['comedy', '105.7', 'Rustbelt Laughs', 'Comedy'],
].map(([id, fm, name, genre], index) => ({ id, fm, name, genre, index }));
export const CODES = DIAL.map((s) => s.id);

// Durations measured from the 60 local Vorbis files, in album order. No audio loads to build the dial.
const lengths = [
  [199.76, 167.8, 150.6, 169.24, 184.72, 179.76, 169.8, 229.56, 143.84, 199.2,
    133.64, 127.12, 159.84, 206.28, 146.72, 152.68, 193.88, 139.68, 174.04, 127.32],
  [199.32, 198.56, 214.92, 219.44, 224.88, 159.88, 234.88, 204.8, 84.88, 184.28,
    194.56, 123.28, 224.76, 239.36, 152.4, 207.64, 172.44, 213.72, 168.76, 168.76],
  [177.4, 183.52, 149.52, 132.601, 197.8, 209.6, 189.32, 127.76, 52.4, 148.921,
    166.921, 201.6, 203.8, 194, 157.04, 199.6, 144.2, 207.92, 159.88, 133.16],
];

export function musicChannels() {
  return DIAL.slice(1, 4).map(({ id, name }, i) => ({
    id, name, tracks: ALBUMS[name].map(([title, path], j) => ({
      id: id + j, title, series: name, duration_seconds: lengths[i][j], file: '../music/' + path,
    })),
  }));
}
