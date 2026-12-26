// What a car can do besides driving into people. One button, and the stick says which: nothing held, ahead, back, to
// one side, or in the air. A fighter without an entry has none.
import { HAULER_CAR } from './car-moves/tombhaul.js';
import { SIEGE_CAR } from './car-moves/warbringer.js';

export const CAR_MOVES = {
  tombhaul: HAULER_CAR,
  warbringer: SIEGE_CAR,
};

export const STICK = { ahead: 0.5, side: 0.7, straight: 0.5 }; // how far over counts, and how level a side has to be

/** Every move by its own name. */
export const CAR_SPECS = Object.fromEntries(Object.values(CAR_MOVES).flatMap((set) => Object.values(set))
  .map((spec) => [spec.id, spec]));
