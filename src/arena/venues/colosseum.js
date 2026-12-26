// The arena floor sits eight metres above the cells. Four ramps and two lifts work even after a collapse.
export function circus(layout) {
  const { add, prop, starts, pickups, course } = layout;
  const tile = (x, z, w, l, role) => add('block', x, z, w, l, 1, 0, 7, role);
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * Math.PI / 3;
    starts.push([42 * Math.sin(a), 38 * Math.cos(a), a + Math.PI]);
  }
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16;
    const x = Math.sin(a);
    const z = Math.cos(a);
    const yaw = Math.atan2(x * 0.87, z);
    course.push({ x: x * 91, z: z * 79, y: 0 });
    if (i % 8 === 0) {
      add('block', x * 105, z * 94, 17, 2, 8, i * 11.25, 0, 'gate', 36);
      continue;
    }
    for (let j = 0; j < 3; j++) {
      const step = j * 8;
      add('block', x * (105 + step), z * (94 + step), 20 + j, 8, 5 + j * 5,
        yaw * 180 / Math.PI, 0, j === 0 && i % 4 === 2 ? 'stand' : undefined);
    }
    if (i % 4 === 1) add('wedge', x * 98, z * 87, 7, 10, 5, yaw * 180 / Math.PI);
    if (i % 4 === 2) pickups.push([x * 88, z * 76]);
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      tile(34 * side, 29 * end, 48, 42);
      add('block', 29 * side, 24 * end, 3, 3, 7, 0, 8, 'column', 32);
      add('block', 44 * side, 32 * end, 2, 24, 7);
      add('block', 32 * side, 41 * end, 22, 2, 7);
      prop('crates', 35 * side, 34 * end);
      prop('bench', 48 * side, 30 * end, 8, Math.PI / 2);
      prop('lamp', 49 * side, 34 * end, 8);
      pickups.push([side * 22, end * 26]);
    }
    tile(side * 26, 0, 32, 16);
    tile(side * 50, 0, 16, 16, 'lift');
    tile(0, side * 31, 20, 38);
    tile(0, side * 10, 20, 4);
    add('wedge', side * 70, 0, 26, 24, 8, -90 * side);
    add('wedge', 0, side * 62, 28, 24, 8, side > 0 ? 180 : 0);
    add('pad', side * 18, 36, 6, 0, 16, 180, 8);
    add('dummy', side * 16, 2, 0, 0, 0, 180, 8);
    add('block', side * 28, 99, 4, 4, 16, 0, 5, 'column');
    add('wedge', side * 41, 106, 14, 24, 17, -90 * side);
    prop('sign', side * 13, -29, 8);
  }
  tile(0, 0, 20, 16, 'trap');
  add('block', 0, 110, 58, 19, 17);
  add('block', 0, 112, 10, 6, 4, 0, 17);
  add('block', 0, 115, 10, 2, 11, 0, 17);
  add('spar', 0, 105, 0, 0, 0, 180, 17);
  for (const x of [-16, 16]) add('block', x, 104, 3, 3, 14, 0, 17, 'column', 35);
  return layout;
}
