// Small side-view drawings of each piece for the palette.
const PATHS = {
  block: 'M5 7h22v16H5z',
  wedge: 'M3 23h26V8z',
  kicker: 'M3 23q15 0 22-14v14z',
  quarter: 'M3 23q15 0 16-16h9v16z',
  halfpipe: 'M3 23V8h3q1 11 10 11T26 8h3v15z',
  bowl: 'M2 10q14 8 28 0l-5 13H7z M4 9q12-6 24 0-12 6-24 0',
  bank: 'M4 23Q6 7 26 6v7Q14 13 12 23z',
  loop: 'M2 23h28v-3H20a9 9 0 1 0-8 0H2z M16 8a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  tunnel: 'M16 5a10 9 0 1 0 0 18 10 9 0 0 0 0-18z M16 9a6 5 0 1 1 0 10 6 5 0 0 1 0-10z',
  hill: 'M2 23q8 0 11-9t6 0 11 9z',
  pad: 'M4 19h24v4H4z M16 4l7 8h-4v5h-6v-5H9z',
  strip: 'M3 21l6-8h20l-6 8z M11 9l3-4h12l-3 4z',
  hoop: 'M16 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M16 6a5 5 0 1 1 0 10 5 5 0 0 1 0-10z M15 19h2v5h-2z',
  bars: 'M5 6h22v3h-2v15h-3V9H10v15H7V9H5z',
  rope: 'M6 4h17v3h-1v11h2v5h-5v-5h1V7H9v17H6z',
  dummy: 'M16 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M10 12h12v8h-4v4h-4v-4h-4z',
  spar: 'M13 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M7 12h21v4H18v4h-3v4h-4v-4H7z',
  pitcher: 'M11 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M5 13h12v7h-4v4H9v-4H5z M24 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
};
const NS = 'http://www.w3.org/2000/svg';

export function pieceIcon(k) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 28');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', PATHS[k]);
  path.setAttribute('fill-rule', 'evenodd');
  svg.append(path);
  return svg;
}
