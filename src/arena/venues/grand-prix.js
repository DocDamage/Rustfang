// An uninterrupted outer lap with a passing lane along the inside of every obstacle.
export function circuit(layout) {
  const { add, prop, course, starts, pickups } = layout;
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24;
    const x = 112 * Math.sin(a);
    const z = 101 * Math.cos(a);
    course.push({ x, z, y: 0 });
    if (i % 4 === 2) pickups.push([x, z]);
    if (i % 8 === 6) starts.push([i === 38 ? -101 : x, z, Math.PI / 2 + a]);
  }
  for (const s of [-1, 1]) {
    add('strip', -34 * s, 101 * s, 11, 18, 0, 90 * s);
    add('block', s * 129, 0, 12, 60, 10, 0, 0, 'stand');
    add('block', s * 118, -48 * s, 8, 8, 26, 0, 0, 'scoreboard');
    add('block', s * 86, 16, 4, 4, 22, 0, 0, 'crane');
    add('block', s * 87, -28, 5, 12, 5, 0, 0, 'fuel', 25);
    add('block', s * 54, s * 76, 18, 2, 2, 0, 0, 'barrier', 18);
    add('wedge', 0, s * 39, 14, 32, 12, s > 0 ? 180 : 0);
    add('block', 0, s * 14, 14, 18, 2, 0, 10);
    add('quarter', 79 * s, 0, 48, 4, 11, 90 * s);
    add('hoop', -42 * s, s * 8, 11, 0, 20);
    add('dummy', 25 * s, -41, 0, 0, 0);
    prop('bus', s * 65, -62);
    prop('dumpster', s * 68, -50);
    for (let i = 0; i < 5; i++) {
      prop('crates', s * 87, -10 + i * 4);
      prop('cone', s * 66, 24 + i * 6);
    }
    for (const k of [-1, 1]) add('bank', s * 43, k * 36, 12, 60, 0, Math.atan2(s, k) * 180 / Math.PI);
  }
  for (let i = 0; i < 5; i++) add('hill', -114, -28 + i * 13, 12, 12, 1.25);
  add('strip', -35, -78, 11, 14);
  add('loop', -29.25, -44, 10, 26, 26, 0, 0, 'loop', 110);
  add('kicker', -23.5, -2, 14, 24, 11);
  add('hoop', -23.5, 36, 13, 0, 25);
  add('halfpipe', 40, 42, 14, 66, 9);
  add('tunnel', 109, 0, 0, 40, 15);
  add('kicker', 97, -34, 9, 22, 9);
  add('block', 97, 0, 10, 46, 2, 0, 7, 'bridge');
  add('wedge', 97, 38, 10, 30, 9, 180);
  add('block', 0, 0, 14, 10, 2, 0, 10, 'bridge');
  add('pad', 35, -72, 9, 0, 33);
  add('bowl', -47, 48, 22, 8, 180);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3 - j; i++) add('block', 28 + i * 6 + j * 3, -21, 6, 3, 2, 0, j * 2, 'wreck', 15);
  }
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    add('wedge', Math.sin(a) * 11, 68 + Math.cos(a) * 11, 8, 5.6, 1, 90 + i * 180 / 7, i);
  }
  return layout;
}
