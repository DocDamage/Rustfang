// Where ball games are played: courts, fields and diamonds that are already part of the maps, found in a built place.
//
// Each venue names the world to load, and `find(place)` reads the real thing out of it. What comes back is a frame:
// the spot on the map that is 0, 0 to the players, its turn (everybody attacks toward -Z) and its measurements.
import { removeShape } from '../physics/colliders.js';
import { HOOP } from './play/basketball/court.js';

const { cos, sin, PI, hypot, min } = Math;
/** A point `u` to the right and `v` along something standing at x, z and turned by `yaw`. */
export const along = ({ x, z, yaw }, u, v) => (
  { x: x + u * cos(yaw) + v * sin(yaw), z: z - u * sin(yaw) + v * cos(yaw) });

/** One end of a court with its middle at `c`. The rim, board and baseline are measured from the half line. */
function hoop(place, c, { rim, board, base, end = 1, y, flat, ...field }) {
  const yaw = c.yaw + (end > 0 ? PI : 0), turned = { ...c, yaw };
  const at = along(turned, 0, -(rim + HOOP.z)), spot = along(turned, 0, -rim);
  const line = HOOP.z - (base - rim);
  return { x: at.x, z: at.z, yaw, y: y ?? place.colliders.land.heightAt(spot.x, spot.z), flat,
    field: { board: HOOP.z - (board - rim), base: line, top: HOOP.z + rim, back: line - 1.1, side: field.half + 1.4,
      corner: field.arc, cornerZ: -99, pole: null, paint: false, ...field } };
}

function hazell(place) {
  const room = place.unhRooms?.find((r) => r.id === 'hazell');
  if (!room) return null;
  const [x, , z] = room.point(0, 0, 28.36);
  return hoop(place, { x, z, yaw: room.yaw }, { rim: 12.729, board: 13.067, base: 14.31, half: 7.64, arc: 6.63,
    corner: 6.6, cornerZ: HOOP.z + 0.63, key: 1.83, y: room.y + 0.012, flat: true, side: 8.9 });
}
function chapel(place) {
  const park = place.chapelPark;
  if (!park) return null;
  const c = { ...along(park.court, 9.12, 0), yaw: park.court.yaw };
  return hoop(place, c, { rim: 11.64, board: 11.99, base: 12.96, half: 7.63, arc: 6.14, key: 1.86, end: -1,
    pole: { z: HOOP.z - 2.31, r: 0.45 } });
}
function edgewood(place) {
  const [a, b] = place.edgewood?.parts.filter((p) => p.kind === 'basket') ?? [];
  if (!b) return null;
  const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, yaw: a.yaw }, rim = hypot(a.x - b.x, a.z - b.z) / 2 - 2.31;
  return hoop(place, c, { rim, board: rim + 0.35, base: 12.39, half: 7.28, arc: 6.02, key: 1.83,
    pole: { z: HOOP.z - 2.31, r: 0.45 } });
}
function rocinha(place) {
  const { list = [] } = place.rio?.courts ?? {};
  const c = list.find((one) => one.kind === 'basketball' && hypot(one.x - 20413, one.z - 7315.6) < 5);
  if (!c) return null;
  const half = c.w / 2 - 0.56, base = c.l / 2 - 0.56;
  return hoop(place, c, { rim: base - 0.9, board: base - 0.6, base, half, arc: 5.15, key: min(half * 0.5, 4),
    paint: true,
    y: place.colliders.land.heightAt(c.x, c.z) + 0.182, flat: true, back: HOOP.z - 1.1, side: half + 0.2,
    pole: { z: HOOP.z - 0.9, r: 0.4 } });
}

/** Gridirons that run along the V of their site, with the sizes they are painted at. */
function dellacamera(place) {
  const field = place.unhSports?.football;
  return field && { ...field, field: { yard: 0.9144, half: 24.384, goal: 45.72, end: 54.86, post: 54.86, bar: 3.05,
    wide: 2.82 } };
}
function bowl(place) {
  const site = place.regional?.find((one) => one.x === -3823 && one.z === -517);
  return site && { x: site.x, z: site.z, y: site.y + 0.11, yaw: -0.64, flat: true, field: { yard: 1, half: 24.5,
    goal: 50, end: 58, post: 59, bar: 4.15, wide: 3.4, lift: 0.075 } };
}

/**
 * A diamond with home plate at `home` and its bases along V and along U, or minus U when `mirror` is -1. The fence is
 * a list of corners [u, v, height] all the way round, foul ground included.
 */
function park(home, mirror, { base, mound, fence }) {
  const turn = (mirror > 0 ? -0.75 : 0.75) * PI, c = cos(turn), s = sin(turn);
  return { ...home, yaw: home.yaw + turn, field: { base, mound,
    fence: fence.map(([u, v, h]) => [u * c - v * s, u * s + v * c, h]) } };
}
const tall = (h, list) => list.map(([u, v]) => [u, v, h]);
const vieira = ({ unhSports: s }) => s && park(s.baseball, 1, { base: 27.432, mound: 18.44, fence: [
  ...tall(7.38, [[-15.21, 5], [-15.21, -5], [-7, -15], [5, -15]]),
  ...tall(2.48, [[18, -15], [68, -14], [76, -16], [101, -13], [103, 12], [101, 55], [98, 68], [93, 79], [87, 85],
    [75, 90], [44, 97], [-2, 105], [-12, 101]]), ...tall(1.27, [[-14.7, 78], [-13.23, 72], [-13, 19]])] });
const softball = ({ unhSports: s }) => s && park(s.softball, -1, { base: 18.288, mound: 13.1, fence: [
  ...tall(6.72, [[7.6, 5.9], [7.6, -2.6], [3, -7.2], [-6, -7.2]]),
  ...tall(1.86, [[-19, -8], [-55, -8], [-58, 1], [-60, 14], [-59, 25], [-54, 37], [-46, 47], [-36, 54], [-27, 58],
    [-17, 60], [-2, 59], [10, 55], [10, 24]])] });
/** No fence out here, so the ball is gone when it clears an arc across the grass. */
const chapelPlate = ({ chapelPark: p, colliders }) => p && park({ ...p.plate, y: colliders.land.heightAt(p.plate.x,
  p.plate.z) }, -1, { base: 18.288, mound: 14, fence: [...tall(5.68, [[6, 6], [6, -3], [3, -6], [-6, -6]]),
  ...Array.from({ length: 13 }, (_, i) => {
    const a = -0.06 + (i / 12) * (PI / 2 + 0.12);
    return [-cos(a) * 58, sin(a) * 58, 0];
  })] });

export const VENUES = [
  { id: 'hazell', sport: 'basketball', name: 'Hazell Athletics Center', where: 'University of New Haven',
    world: 'DellaCamera Stadium', indoors: true, find: hazell },
  { id: 'chapel', sport: 'basketball', name: 'Chapel Park', where: 'Fair Haven', world: 'Chapel Park', find: chapel },
  { id: 'edgewood', sport: 'basketball', name: 'Edgewood Park', where: 'New Haven', world: 'Edgewood Park',
    find: edgewood },
  { id: 'rocinha', sport: 'basketball', name: 'Quadra da Rocinha', where: 'Rio de Janeiro', world: 'Rio · Rocinha',
    find: rocinha },
  { id: 'dellacamera', sport: 'football', name: 'DellaCamera Stadium', where: 'University of New Haven',
    world: 'DellaCamera Stadium', find: dellacamera },
  { id: 'bowl', sport: 'football', name: 'Yale Bowl', where: 'New Haven', world: 'Yale Bowl', find: bowl },
  { id: 'vieira', sport: 'baseball', name: 'Vieira Field', where: 'University of New Haven',
    world: 'DellaCamera Stadium', find: vieira },
  { id: 'softball', sport: 'baseball', name: 'New Haven Softball Field', where: 'University of New Haven',
    world: 'DellaCamera Stadium', find: softball },
  { id: 'chapelplate', sport: 'baseball', name: 'Chapel Park Diamond', where: 'Fair Haven', world: 'Chapel Park',
    find: chapelPlate },
];
export const venuesOf = (sport) => VENUES.filter((v) => v.sport === sport);
export const venueOf = (sport, id) => venuesOf(sport).find((v) => v.id === id) ?? venuesOf(sport)[0];

/** Crates and map signs that stand about on the field are put away before a game. */
function clearField(place, { x, z, yaw, field }) {
  const wide = field.half ? field.half + 4 : 70, long = field.end ?? field.top ?? 110;
  const inside = (p) => {
    const a = p.x - x, b = p.z - z, v = Math.abs(a * sin(yaw) + b * cos(yaw));
    return Math.abs(a * cos(yaw) - b * sin(yaw)) < wide && v < long + 2;
  };
  place.props = place.props?.filter((p) => !inside(p));
  const signs = new Set(place.whSigns?.filter((s) => s.outdoor && inside(s)));
  if (!signs.size) return;
  place.whSigns = place.whSigns.filter((s) => !signs.has(s));
  place.destructibleFixtures = place.destructibleFixtures.filter(({ object, shapes }) => {
    if (signs.has(object)) for (const shape of shapes) removeShape(place.colliders, shape);
    return !signs.has(object);
  });
}

/** Marks a place as the home of a game. Throws if the map no longer has the court in it. */
export function openVenue(place, venue) {
  const frame = venue.find(place);
  if (!frame) throw Error(`${venue.name} is missing from ${place.name}`);
  place.venue = { ...venue, ...frame };
  clearField(place, place.venue);
  return place;
}
