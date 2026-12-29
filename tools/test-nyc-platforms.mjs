import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {nycWorld} from '../src/stages/nyc/world.js';
import {rideTrain} from '../src/stages/nyc/subway.js';
import {enterHall} from '../src/stages/nyc/concourse.js';

import {parts,damage} from '../src/stages/nyc/station-parts.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadNYC();
const p=nycWorld(),stops=[...p.stations.values(),...p.commuter.values()];
assert.equal(stops.length,536);
let mezzanines=0,decks=0,objects=0,legs=0,areas=0,lines=0,peak=0;
for(const r of stops){
  for(const h of [...r.decks,...r.mezzanines]){
    const a={ride:r};
    enterHall(a,h);
    assert(a.pose.every(Number.isFinite),r.id);
    assert(h.mezzanine?h.length>0&&h.ids.length:h.length>8&&h.polygons.length,r.id);
    const items=parts(h);
    assert.equal(new Set(items.map(o=>o.id)).size,items.length);
    let area=0,total=0;
    const outlines=h.mezzanine?[h.ring,...h.holes].map((ring,i)=>[i,true,ring]):h.polygons;
    for(const [id,closed,ring] of outlines){
      if(!h.mezzanine){if(closed)areas++;else lines++;}
      let sum=0;
      for(let i=1;i<ring.length;i++)sum+=ring[i][0]*ring[i-1][1]-ring[i][1]*ring[i-1][0];
      area+=(h.mezzanine&&id>0?-1:1)*Math.abs(sum)/2;
    }
    for(const o of items){
      assert(Number.isFinite(o.x+o.y+o.z+o.w+o.b+o.d),r.id);
      if(o.kind==='slab'){
        const [a,b,c,d]=o.args;
        total+=(c[0]-b[0]+d[0]-a[0])*(b[2]-a[2])/2;
      }
    }
    assert(Math.abs(total-area)<.1,r.id+' '+total+' '+area);
    const target=items.find(o=>o.kind==='slab');
    damage(h,target.x,target.y,target.z,false);
    assert.deepEqual(h.state.broken,new Set([target.id]),r.id);
    damage(h,target.x,target.y,target.z,false);
    assert.equal(h.state.broken.size,2,r.id);
    if(h.mezzanine)mezzanines++;else decks++;
    objects+=items.length;
  }
  for(const [option,l] of r.options.entries()){
    const trip={ride:r,option,boarding:0};
    rideTrain(trip,0);
    assert(trip.pose.every(Number.isFinite),r.id);
    const length=l.arc.at(-1);
    assert(Math.abs(l.grade(0).y-(l.source??r).deck.floor-2.8)<.001,[r.id,l.target.id,
      r.deck.floor,l.target.deck.floor,l.grade(0).y].join(","));
    assert(Math.abs(l.grade(length).y-l.target.deck.floor-2.8)<.001,[r.id,l.target.id,
      r.deck.floor,l.target.deck.floor,l.grade(0).y].join(","));
    let prev=l.grade(0).y;
    const n=Math.ceil(length/10);
    for(let i=1;i<=n;i++){
      const y=l.grade(i*length/n).y;
      assert(Number.isFinite(y),r.id);
      const slope=Math.abs(y-prev)*n/length;
      assert(slope<=Math.max(.045,Math.abs(l.target.deck.floor-(l.source??r).deck.floor)/length)+1e-6);
      if(slope>peak+.000001&&slope>.045001)console.log('Steep anchors',r.id,l.target.id,slope);
      peak=Math.max(peak,slope);prev=y;
    }
    if(!l.source||l.source===r)legs++;
  }
}
assert.equal(mezzanines,46);
console.log({mezzanines,decks,objects,areas,lines,legs,peak});
console.log('PASS: polygon areas, unique IDs, isolated damage, finite poses and grade endpoints');
