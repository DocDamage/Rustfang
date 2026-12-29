import assert from 'node:assert/strict';
import { ALL_IDS } from '../../src/config/fighters.js';
import { loadLook } from '../../src/vehicles/roster.js';
import { variantLook } from '../../src/vehicles/boss-variants.js';
import { withBlenderArmor } from '../../src/vehicles/blender-meshes.js';
import { fitKit } from '../../src/garage/fit.js';
import { COLORS } from '../../src/garage/colors.js';
import { buildEach } from '../../src/render/shapes.js';
import { MACHINE_MESHES } from '../../src/vehicles/blender-mesh/index.js';
import { readFileSync } from 'node:fs';
const designs=JSON.parse(readFileSync(new URL('./sheet-designs.json',import.meta.url)));
let meshes=0,triangles=0;
assert.equal(Object.keys(MACHINE_MESHES).length,46);
// The midway clowns were only ever forged: test-forged.mjs looks at those.
for(const id of ALL_IDS.filter((id)=>MACHINE_MESHES[id]))for(const alt of [false,true]){
  const key=id+(alt?'-alt':'');const native=alt?variantLook(id,await loadLook(id)):await loadLook(id);
  const look=withBlenderArmor(id,native,alt),base=native.model.parts,parts=look.model.parts;
  assert.equal(parts.length,base.length+7);
  const shells=parts.slice(base.length);
  assert.equal(new Set(shells.map(p=>p.name)).size,7);
  for(const p of shells){
    assert.ok(p.shape.length>=2 && p.shape.every(s=>s.kind==='blenderMesh'));
    assert.ok([...p.car.p,...p.bot.p,...p.car.r,...p.bot.r].every(Number.isFinite));
  }
  if(alt)for(const p of shells.filter(x=>x.role==='Weapon'||x.role==='Mantle')){
    assert.notDeepEqual(p.shape.map(s=>s.positions), MACHINE_MESHES[id].parts[p.name].map(s=>s.positions));
  }
  parts.slice(0,base.length).forEach((part,i)=>{for(const attr of ['name','bone','car',
    'bot','gear','host','delay','axle'])assert.equal(part[attr],base[i][attr],key+' '+attr)});
  const kit=fitKit(id,parts,{}),stock=fitKit(id,base,{});
  assert.equal(kit.pieces.length,stock.pieces.length);
  kit.pieces.forEach((part,i)=>{for(const attr of ['name','bone','sign'])assert.equal(part[attr],stock.pieces[i][attr]);
  assert.equal([...parts,...kit.pieces][part.host]?.name,[...base,...stock.pieces][stock.pieces[i].host]?.name)});
  const all=[...parts,...kit.pieces].filter(p=>p.shape.flat(4).some(s=>s.kind==='blenderMesh'));
  assert.ok(designs[id].armor.every(name=>all.some(p=>p.name===name)));
  assert.ok(designs[id].weapon.every(name=>all.some(p=>p.name===name)));
  for(const p of all)for(const shape of p.shape.flat(4).filter(s=>s.kind==='blenderMesh')){
    assert.ok(shape.indices.length%3===0&&shape.positions.length%3===0);
    assert.ok(shape.indices.every(i=>Number.isInteger(i)&&i>=0&&i<shape.positions.length/3));
    const g=buildEach([shape],{...look.model.colors,...COLORS},()=>0,p.side<0)[0];
    for(const a of ['position','normal','color','skin','crease','finish'])
      assert.ok(g.attributes[a].array.every(Number.isFinite),key+' '+p.name+' '+a);
    meshes++;triangles+=g.attributes.position.count/3;g.dispose();
  }
  console.log('PASS',key,all.length,'enhanced native bones');
}
console.log('Verified',meshes,'Blender mesh layers and',triangles,'triangles on all 46 appearances');
