// Are the courts, fields and diamonds the games are played on still on the maps, level enough and clear?
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { openVenue, VENUES } from '../src/sports/venues.js';

globalThis.fetch = async (url) => new Response(await readFile(url));
const elm = await import('../src/stages/elm-city/world-data.js');
const { loadRio } = await import('../src/stages/rio/atlas.js');
const { rioWorld } = await import('../src/stages/rio/world.js');
await Promise.all([elm.loadElmWorld(), loadRio()]);
const maps = { rio: rioWorld('Rio · Rocinha'), elm: elm.elmWorld('Yale Bowl') };

for (const venue of VENUES) {
  const place = openVenue(venue.world.startsWith('Rio') ? maps.rio : maps.elm, venue);
  const { x, y, z, yaw, field } = place.venue;
  assert.ok([x, y, z, yaw].every(Number.isFinite), venue.name);
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const spots = venue.sport === 'football' ? [[field.half, 0], [-field.half, 0], [0, field.goal], [0, -field.goal]]
    : venue.sport === 'baseball' ? [[0, 0], [0, -field.mound], [0, -field.base * Math.SQRT2]]
      : [[field.half, 2], [-field.half, 2], [0, field.top]];
  if (!place.venue.flat) {
    for (const [u, v] of spots) {
      const rise = place.colliders.land.heightAt(...at(u, v)) - y;
      assert.ok(Math.abs(rise) < 1.5, venue.name + ' climbs ' + rise.toFixed(2) + ' m at ' + [u, v]);
    }
  }
  const wide = field.half ?? 20, long = field.end ?? 8;
  for (const thing of [...place.props ?? [], ...(place.whSigns ?? []).filter((sign) => sign.outdoor)]) {
    const a = thing.x - x, b = thing.z - z;
    assert.ok(Math.abs(a * c - b * s) > wide || Math.abs(a * s + b * c) > long, venue.name + ' has something on it');
  }
  console.log('PASS', venue.sport, venue.name);
}
