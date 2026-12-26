// A match: everybody has a few lives, and the last one with any left wins.
export const BOUT = {
  rivals: 5, // how many of the others turn up
  lives: 4,
  back: 4, // seconds a wreck waits before its next life
  guard: 3, // seconds nothing can hurt somebody who has just come back
  drop: 26, // metres above the street they come back at
  countdown: 2.6, // seconds before anyone may move
  ending: 2.4, // seconds between the last wreck and the results
  credit: 6, // a wreck counts for whoever hurt it within this many seconds
  spread: 62, // how far from the middle fighters start in an arena without marked spots
};

export const LEVELS = ['Easy', 'Normal', 'Hard'];
