// Who a car has on board, and what it is doing with them.

export const createStore = () => ({
  cargo: [], // numbers of the people caught, which decide what they go on looking like
  at: -100, // when it last fired
  caughtAt: -100,
  whirl: 0, // seconds left of swinging them round
  angle: 0,
  hits: [], // whom that has hit, and when
});

export function emptyStore(f) {
  Object.assign(f.meat, createStore());
}
