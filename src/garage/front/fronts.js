// The front of a car is four pieces wide. On the robot the two inner ones cover the knuckles, and the two outer ones
// the backs of the hands.
import { scaled } from '../../parts/pieces.js';

/** `spins` are things that turn on their own, bolted to 'inner' or 'outer'. */
export function fronts({ front }, { inner, outer, spins = [] }) {
  const { k = 1, car, hand, right, hides } = front;
  const piece = (name, shape) => ({ name: `front-${name}`, mirror: true, shape: scaled(k, ...shape.flat(3)),
    car: car[name], ...hand[name], right: right?.[name], delay: name === 'inner' ? 0.05 : 0.12 });
  return {
    hides,
    pieces: [piece('inner', inner), piece('outer', outer), ...spins.map(({ on, p, whirl, shape }, i) => (
      { name: `front-spin${i}`, mirror: true, on: `front-${on}`, at: { p: p.map((v) => v * k) }, whirl,
        shape: scaled(k, ...shape.flat(3)) }))],
  };
}
