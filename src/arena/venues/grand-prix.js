import { TRACK, station } from '../../config/track.js';

function speedway({ add, course, starts, pickups }) {
  for (let i = 0; i < TRACK.steps; i++) {
    const p = station(i);
    course.push(p);
    if (i % 8 === 2) {
      const q = station(i, i % 16 === 2 ? 5 : -5);
      pickups.push([q.x, q.z]);
    }
    if ([5, 26, 48, 69, 90, 112].includes(i)) starts.push([p.x, p.z, p.yaw]);
    if (i % 2) continue;
    const straight = i % 64 < 16;
    const fence = station(i + 1, straight ? 54 : 40);
    add('block', fence.x, fence.z, straight ? 26.5 : 32, 3, 6, fence.yaw * 180 / Math.PI - 90);
    if (straight) continue;
    // The outer bank rises away from the dirt. Both racing lines stay open below it.
    const edge = station(i + 1, TRACK.width / 2 + 7.5);
    add('wedge', edge.x, edge.z, 31.6, 17, 5.5, edge.yaw * 180 / Math.PI - 90);
  }
  for (const s of [-1, 1]) {
    add('strip', -65 * s, 200 * s, 13, 25, 0, 90 * s);
    add('strip', 73 * s, 190 * s, 10, 21, 0, 90 * s);
    add('block', 0, s * 238, 60, 14, 10, 0, 0, 'stand');
    add('block', s * 103, s * 232, 8, 8, 26, 0, 0, 'scoreboard');
    add('block', s * 86, 16, 4, 4, 22, 0, 0, 'crane');
    add('block', s * 87, -28, 5, 12, 5, 0, 0, 'fuel', 25);
    add('block', s * 54, s * 76, 18, 2, 2, 0, 0, 'barrier', 18);
    // The pit road runs under the roof. The ramps put a second route over it.
    add('block', 63 * s, -238 * s, 36, 13, 2, 0, 7);
    for (const end of [-1, 1]) {
      add('block', 63 * s + end * 16, -238 * s, 3, 12, 7, 0, 0, 'barrier', 27);
      add('wedge', 63 * s + end * 28, -238 * s, 13, 20, 9, -90 * end);
    }
    add('block', 63 * s, -244 * s, 31, 2, 7);
    pickups.push([63 * s, -236 * s]);
    for (const x of [110, 155, 195]) pickups.push([s * x, s * 48]);
    for (const k of [-1, 1]) add('block', -63 * s, s * 200 + k * 23, 2.5, 2.5, 16);
    // The straight has a covered line, a bypass and an elevated lane.
    add('tunnel', 0, s * 208, 0, 48, 16, 90);
    add('block', 0, s * 190, 44, 10, 2, 0, 8, 'bridge');
    add('wedge', -38 * s, s * 190, 10, 32, 10, 90 * s);
    add('wedge', 38 * s, s * 190, 10, 32, 10, -90 * s);
    for (let i = 0; i < 6; i++) {
      const p = station(35 + (s < 0 ? 64 : 0) + i, -10);
      add('hill', p.x, p.z, 12, 12, 1.25, p.yaw * 180 / Math.PI);
    }
  }
}

function badlands({ add, prop }) {
  for (const s of [-1, 1]) {
    // A fast cut across each bend, a jump over the trench and a pair of hairpins.
    add('strip', 205 * s, -125 * s, 14, 20, 0, s < 0 ? 180 : 0);
    add('kicker', 205 * s, -53 * s, 24, 40, 11, s < 0 ? 180 : 0);
    add('hoop', 205 * s, -6 * s, 22, 0, 21);
    add('wedge', 205 * s, 48 * s, 32, 52, 12, s > 0 ? 180 : 0);
    for (let i = -1; i <= 1; i++) {
      add('block', 205 * s + i * 11, 0, 10, 5, 3, 0, 0, 'wreck', 17);
      prop('bus', 205 * s + i * 11, s * 10);
    }
    for (const k of [-1, 1]) {
      add('bank', s * 140, k * 32, 14, 33, 0, k > 0 ? s * 33 : 180 - s * 33);
      add('block', 142 * s, 30 * k, 18, 6, 5, k * s * 30, 0, 'barrier', 23);
      add('block', 253 * s, 11 * k, 6, 9, 13, 0, 0, 'fuel', 24);
      prop('dumpster', 129 * s, 25 * k);
    }
    add('wedge', -65, s * 136, 22, 40, 15, 90);
    add('wedge', 65, s * 136, 22, 40, 15, -90);
    for (const x of [-30, 30]) add('block', x, s * 136, 30, 22, 2, 0, 13, 'bridge');
    add('block', 0, s * 136, 30, 22, 2, 0, 13, 'bridge');
    for (const x of [-43, 43]) add('block', x, s * 136, 4, 18, 13);
    add('bars', 0, s * 136, 28, 14, 10);
    add('kicker', s * 115, s * 111, 18, 32, 12, -90 * s);
    add('pad', s * 68, s * 105, 10, 0, 32, s > 0 ? 180 : 0);
    for (const x of [-100, 100]) prop('bus', x, s * 148);
  }
}

export function circuit(layout) {
  const { add, prop, pickups } = layout;
  speedway(layout);
  badlands(layout);
  for (const s of [-1, 1]) {
    pickups.push([s * 42, s * 72], [s * 96, -s * 40], [s * 18, -s * 23]);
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
  // Cross the infield on the deck, or take the lower line through the two drift gates.
  for (const x of [-47, 47]) {
    add('bars', x, -15, 18, 0, 10, 90);
    add('strip', x, -15, 8, 7, 90);
  }
  add('kicker', 42, -51, 15, 22, 7, 0);
  add('hoop', 42, -23, 15, 0, 13);
  add('wedge', 42, 2, 16, 16, 6, 180);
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
