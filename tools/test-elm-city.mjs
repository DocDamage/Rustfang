// Pure Node data-integrity test, no browser, network or third-party JS dependency.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { decodeTerrain } from '../src/stages/elm-city/load.js';

const directory = new URL('../assets/stages/elm-city/',import.meta.url);
const read = name => readFileSync(new URL(name,directory));
const manifest=JSON.parse(read('manifest.json'));
const verified = meta => {
  const raw=read(meta.file);
  assert.equal(createHash('sha256').update(raw).digest('hex'),meta.sha256,meta.file);
  return JSON.parse(gunzipSync(raw));
};
const ids=new Set(),roads=new Set(),grids=new Map();
let buildings=0,measured=0;
assert.equal(manifest.crs,'EPSG:6433');
assert.equal(manifest.units,'m');
assert.equal(manifest.boundsEN[2]-manifest.boundsEN[0],6800);
assert.equal(manifest.boundsEN[3]-manifest.boundsEN[1],5400);
for(const entry of manifest.tiles){
  const data=verified(entry);
  assert.equal(data.buildings.length,entry.buildings);
  assert.equal(data.roads.length,entry.roads);
  const grid=decodeTerrain(data.terrain);
  assert.equal(grid.step,4);
  assert.ok(grid.samples.every(Number.isFinite));
  grids.set(entry.x+','+entry.z,grid);
  for(const [id,base,roof,samples,polygons] of data.buildings){
    assert.ok(!ids.has(id));ids.add(id);buildings++;
    if(samples){assert.ok(Number.isFinite(base)&&Number.isFinite(roof)&&roof>base);measured++;}
    else assert.ok(base===null&&roof===null);
    for(const rings of polygons)for(const ring of rings){
      assert.ok(ring.length>=4);
      assert.deepEqual(ring[0],ring.at(-1));
      assert.ok(ring.every(p=>p.length===2&&p.every(Number.isFinite)));
    }
  }
  for(const [id,,lines] of data.roads){
    assert.ok(!roads.has(id));roads.add(id);
    assert.ok(lines.every(line=>line.length>=2&&line.every(p=>p.length===2&&p.every(Number.isFinite))));
  }
}
// 800 m tiles share the last sample row/column with their neighbour; no terrain seam drift.
for(const tile of manifest.tiles){
  const a=grids.get(tile.x+','+tile.z), east=grids.get((tile.x+1)+','+tile.z),
    south=grids.get(tile.x+','+(tile.z+1));
  if(east)for(let r=0;r<a.rows;r++)assert.equal(a.samples[r*a.cols+a.cols-1],east.samples[r*east.cols]);
  if(south)for(let c=0;c<a.cols;c++)assert.equal(a.samples[(a.rows-1)*a.cols+c],south.samples[c]);
}
assert.equal(buildings,manifest.buildingCount);
assert.equal(measured,manifest.measuredRoofCount);
assert.equal(roads.size,manifest.roadCount);
const osm=verified(manifest.osm);
const names=new Set(osm.features.map(f=>f.tags.name));
for(const name of manifest.osm.requiredNames)assert.ok(names.has(name),name);
assert.equal(osm.features.length,manifest.osm.features);
console.log('Elm City: '+buildings+' footprints, '+measured+' measured roof estimates, '+roads.size+
  ' roads, '+osm.features.length+' OSM features, '+manifest.tiles.length+' verified geographic tiles');
