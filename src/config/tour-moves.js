import { mapTour, TOUR } from './tour.js';

const ways = ['neutral', 'back', 'ahead', 'air', 'side'];
export const TOUR_MOVES = mapTour(({ car, rush, range, reach, reload }, id) => {
  const distances = [range, reach, 23, 12, 6];
  return Object.fromEntries(car.map(([name, damage, note], i) => {
    const way = ways[i];
    const time = [0.24, 0.55, rush, 0.22, 0.36][i];
    const wait = [0.55, reload, 4, 3, 5][i];
    return [way, { name, note, way, damage, time, wait, id: id + '_' + way,
      wind: [0.06, 0.25, 0.2, 0.07, 0.13][i], reach: distances[i],
      bot: [i === 2 ? 5 : 0, distances[i]], rest: 0.12, miss: i < 2 ? 0.18 : 0.52,
      knock: i ? [12 + damage * 0.6, 6] : [3, 0], stop: i ? 0.07 : 0.02 }];
  }));
});

function specials(ult) {
  return Object.fromEntries(Object.entries(TOUR).flatMap(([id, row]) =>
    (ult ? ['road', 'last'] : ['run', 'kata']).map((key, i) => {
      const name = row.powers[(ult ? 2 : 0) + i];
      const warn = i ? { text: name + '! BACK UP!', reach: 9 } : { text: name + '! MOVE!', lane: 32 };
      return [id + '_' + key, { name, damage: ult ? 60 : row.tempo[i], warn }];
    })));
}

export const TOUR_SUPERS = specials(false);
export const TOUR_ULTS = specials(true);
