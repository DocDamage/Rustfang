// The parts of the look that come straight off a comic page: impact frames, panels, and lettered titles.
export const IMPACT = {
  time: 0.09, // seconds one lasts
  apart: 0.45, // least time from one to the next, which keeps them under three a second whatever happens
  near: 0.3, // how close to the camera it has to happen: 1 is right there, 0 is a block away
  share: 0.06, // a blow has to take this much of all somebody's armor
  white: 0,
  black: 1,
  red: 2,
};

/** Corners go round from the top left, across and up the screen from 0 to 1. `until` is the punch that ends it. */
export const PANELS = {
  gutter: 9, // on a 1080 line screen
  line: 5,
  open: 0.13, // seconds a panel takes to slide open
  after: 0.62, // seconds the last one stays once it is over
  leave: 0.2,
  shots: [
    { until: 2, corners: [[0.02, 0.965], [0.555, 0.965], [0.505, 0.475], [0.02, 0.53]],
      eye: [7.4, 2.5, 0.4], look: [0, 2.5, 0], fov: 42 },
    { until: 4, corners: [[0.02, 0.5], [0.502, 0.446], [0.46, 0.035], [0.02, 0.035]],
      eye: [3.1, 1.5, -0.9], look: [0, 3.3, 1.2], fov: 56 },
    { until: 9, corners: [[0.576, 0.965], [0.98, 0.965], [0.98, 0.035], [0.481, 0.035]],
      eye: [3.4, 1.3, 8.2], look: [0, 2.7, 0.2], fov: 50 },
  ],
};

export const TITLE = { time: 1.5, near: 0.12 };
