// Shorthand for the Nightmares' rows: speeds as the brochure gives them, and moves one to a line.
export const kmh = (value) => value / 3.6;
export const moves = (list) => list.map((row) => row.split('|').map((v) => (v !== '' && Number.isFinite(+v) ? +v : v)));
