// Stencils for the frequency ring.
const marks = {
  'score': 'M12 2v10M6 5a9 9 0 1 0 12 0',
  'velocity': 'M2 18h20M5 18v-5l3-6h8l3 6v5M4 12h16M8 15h1m6 0h1M2 8l3 1m17-1-3 1',
  'astral': 'M12 2l2 7 7 3-7 2-2 8-2-8-8-2 8-3zM19 2v4m-2-2h4',
  'dominion': 'M3 6l5 4 4-7 4 7 5-4-2 11H5zM6 21h12M12 11v2',
  'history': 'M3 9l9-6 9 6zM5 18h14M3 21h18M7 9v9m5-9v9m5-9v9',
  'scifi': 'M2 13q10-8 20 0-10 8-20 0M7 10a5 5 0 0 1 10 0M8 18l-2 3m6-3v3m4-3 2 3',
  'nature': 'M4 18Q1 5 21 3q-1 18-16 15M3 21L16 9',
  'science': 'M8 3h8m-6 0v7L3 20h18l-7-10V3M7 15h10',
  'travel': 'M3 22L9 2m12 20L15 2m-3 17v-4m0-4V9m0-4V4',
  'technology': 'M6 6h12v12H6zM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M10 10h4v4h-4z',
  'hobbies': 'M3 21l9-9A7 7 0 0 1 20 3l-5 5 2 2 5-4a7 7 0 0 1-8 8l-8 8z',
  'drama': 'M3 4q9 4 18 0 0 14-9 17Q3 18 3 4M7 10l3 1m4 0 3-1m-8 5q3-2 6 0',
  'food': 'M3 13a9 9 0 0 1 18 0zM2 16h20M4 19h16M9 8h.3m4 1h.3',
  'mystery': 'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  'sports': 'M8 3h8v7a4 4 0 0 1-8 0zM8 6H3q0 6 5 6m8-6h5q0 6-5 6m-4 3v5m-4 1h8',
  'detective': 'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0m-1 5 6 6M8 9l1-1',
  'horror': 'M8 21v-4a8 8 0 1 1 8 0v4zM8 11v2m8-2v2m-4 6v2',
  'variety': 'M4 8Q1 12 4 16m16-8q3 4 0 8M8 5q-7 7 0 14M16 5q7 7 0 14M12 11v2',
  'daily-life': 'M3 4h18v13h-9l-6 4v-4H3zM7 9h10M7 13h5',
  'comedy': 'M4 6v5a8 8 0 1 0 16 0V6M7 6l2-2 2 2m2 0 2-2 2 2M7 11h10q-5 9-10 0',
};
export function emblem(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const pen = document.createElementNS(ns, 'path');
  pen.setAttribute('d', marks[id]);
  svg.append(pen);
  return svg;
}
