// The arena that comes with the game: a huge open yard with a line for every kind of stunt.
const P = (k, x, z, r = 0, sizes = {}) => ({ k, x, y: 0, z, r, ...sizes });

export const PLAZA = {
  name: 'Rust Bowl',
  spawn: [0, -122, 0],
  pieces: [
    // Straight ahead: a strip, the loop, then the big jump at the north wall.
    P('strip', 0, -100, 0, { w: 9, l: 14 }),
    P('loop', 5.75, -62, 0, { w: 10, h: 26 }),
    P('kicker', 11.5, -14, 0, { w: 15, l: 18, h: 7 }),
    P('hoop', 11.5, 26, 0, { w: 10, h: 21 }),
    // North wall: quarter-pipes shoulder to shoulder, with a tower between them.
    P('quarter', -34, 133, 0, { w: 56, l: 4, h: 10 }),
    P('quarter', 34, 133, 0, { w: 56, l: 4, h: 10 }),
    P('block', 0, 134, 0, { w: 12, l: 12, h: 16 }),
    // West: a long half-pipe with bars over it.
    P('halfpipe', -92, -6, 0, { w: 14, l: 110, h: 9 }),
    P('bars', -92, -32, 0, { w: 34, l: 0, h: 17 }),
    P('bars', -92, 20, 0, { w: 34, l: 0, h: 17 }),
    // East: a tunnel into the bowl, and a hump on the way back.
    P('strip', 94, -92, 0, { w: 8, l: 12 }),
    P('tunnel', 94, -48, 0, { l: 50, h: 17 }),
    P('bowl', 94, 32, 0, { w: 32, h: 10 }),
    // Banked corners keep the outside lap fast.
    P('bank', 96, 96, 45, { w: 14, l: 18 }),
    P('bank', 96, -96, 135, { w: 14, l: 18 }),
    P('bank', -96, -96, 225, { w: 14, l: 18 }),
    P('bank', -96, 96, 315, { w: 14, l: 18 }),
    // Middle west: a climbing yard of towers, bars, ropes and pads.
    P('block', -36, 26, 0, { w: 16, l: 16, h: 14 }),
    P('block', -36, 62, 20, { w: 14, l: 14, h: 22 }),
    P('block', -56, 44, -15, { w: 9, l: 9, h: 9 }),
    P('bars', -36, 44, 0, { w: 12, l: 0, h: 20 }),
    P('bars', -14, 14, 0, { w: 12, l: 28, h: 11 }),
    P('rope', -52, 22, 60, { l: 11, h: 19 }),
    P('rope', -22, 54, -90, { l: 12, h: 20 }),
    P('pad', -36, 8, 0, { w: 6, h: 19 }),
    P('pad', -50, 76, 130, { w: 6, h: 24 }),
    // Middle east: two kickers face to face, far enough apart to trade places in the air.
    P('kicker', 48, -52, 0, { w: 13, l: 13, h: 4.5 }),
    P('kicker', 48, 26, 180, { w: 13, l: 13, h: 4.5 }),
    P('hoop', 48, -13, 0, { w: 9, h: 15 }),
    P('wedge', 52, -88, 90, { w: 12, l: 20, h: 7 }),
    P('block', 66, -88, 0, { w: 8, l: 12, h: 7 }),
    // South side.
    P('quarter', -46, -133, 180, { w: 60, l: 4, h: 8 }),
    P('quarter', 46, -133, 180, { w: 60, l: 4, h: 8 }),
    P('hill', -40, -92, 90, { w: 15, l: 26, h: 3.5 }),
    P('hill', -40, -60, 90, { w: 15, l: 26, h: 3.5 }),
    P('pad', 24, -84, 0, { w: 6, h: 16 }),
    P('bars', 24, -62, 0, { w: 12, l: 24, h: 16 }),
    // Something to hit.
    P('dummy', -12, -34, 180), P('dummy', 28, 62, 200), P('dummy', -14, 88, 120), P('dummy', 94, 32, 180),
    P('spar', -24, -20, 90), P('spar', 34, 84, -120), P('dummy', 60, 92, 180), P('dummy', -64, 82, 90),
    { ...P('pitcher', 0, 134, 180), y: 16 },
  ],
};

export const EMPTY_YARD = { name: 'Empty yard', spawn: [0, -60, 0], pieces: [] };
