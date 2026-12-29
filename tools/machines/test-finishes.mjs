// Exercise the same wheel, glass, lighting and intake geometry the renderer attaches to exported parts.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {decodeMachine} from '../../src/vehicles/forged.js';
import {FORGED} from '../../src/vehicles/forged/index.js';
import {loadLook} from '../../src/vehicles/roster.js';
import {variantLook} from '../../src/vehicles/boss-variants.js';
import {COLORS} from '../../src/garage/colors.js';
import {sortPieces} from '../../src/render/pieces-mesh.js';
import {SURFACE} from '../../src/render/machine-finishes.js';

const releases=Object.keys(FORGED);
const stats={models:0,axles:0,rotors:0,rims:0,tyres:0,windowTrim:0,wipers:0,reflectors:0,intakes:0};
const skins={layerOf:name=>name==='tyre'?23:1};
for(const key of releases){
  const owner=key.replace(/-alt$/,'');
  const native=await loadLook(owner);
  const look=key===owner?native:variantLook(owner,native);
  const file=FORGED[key].file??key;
  const bytes=gunzipSync(readFileSync(new URL('../../assets/machines/'+file+'.rfm',import.meta.url)));
  const m=decodeMachine(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),key);
  const colors={...COLORS,...look.model.colors,...m.colors,...FORGED[key].colors,owner};
  const all=new Set();
  let trim=false;
  for(const part of m.parts){
    if(!part.axle&&!part.shape.some(s=>s.glow||s.color==='glass')&&
        !['blower','intake'].includes(part.name))continue;
    const {solid,bright}=sortPieces(part,colors,skins);
    const name=key+'/'+part.name;
    let rotor=false;
    if(part.axle)stats.axles++;
    for(const {geo,span,finish,sweep} of solid){
      const {position,skin,crease,finish:finishData}=geo.attributes;
      const family=Math.floor(finishData.getX(0)/2);
      assert(Number.isFinite(span)&&span>=0,name);
      assert(Object.values(SURFACE).includes(family),name);
      if(finish)assert.equal(family,SURFACE[finish],name);
      for(const attribute of Object.values(geo.attributes))assert(attribute.array.every(Number.isFinite),name);
      if(family===SURFACE.tyre){
        assert(part.axle,name);
        assert.equal(skin.getZ(0),23,name);
      }
      if(family===SURFACE.disc){
        assert(part.axle&&!rotor,name);
        rotor=true;
        stats.rotors++;
      }
      if(family===SURFACE.wiper){
        assert(sweep&&skin.getY(0)!==0,name);
        assert(Math.abs(crease.getY(0)-sweep.pivot[1])<1e-5,name);
        assert.equal(skin.count,position.count,name);
      }
      if(family===SURFACE.rubberSeal&&!part.axle)trim=true;
      all.add(family);
      geo.dispose();
    }
    for(const {geo} of bright){
      const {skin,finish}=geo.attributes;
      if(finish.getX(0)>0)stats.reflectors++;
      for(let i=0;i<skin.count;i++)assert(Math.abs(skin.getX(i))<=1.001&&Math.abs(skin.getY(i))<=1.001,name);
      geo.dispose();
    }
  }
  if(all.has(SURFACE.tyre))stats.tyres++;
  if(all.has(SURFACE.disc))stats.rims++;
  if(all.has(SURFACE.wiper))stats.wipers++;
  if(trim)stats.windowTrim++;
  if(all.has(SURFACE.butterfly))stats.intakes++;
  if(owner==='hellblock')assert(all.has(SURFACE.disc)&&all.has(SURFACE.butterfly)&&all.has(SURFACE.wiper),key);
  stats.models++;
}
console.log(stats);
assert.equal(stats.models,78);
assert(stats.rotors>=320&&stats.rims>=67&&stats.tyres>=67&&stats.wipers>0&&stats.reflectors>0);
assert.equal(stats.intakes,2);
