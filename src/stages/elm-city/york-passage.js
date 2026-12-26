// Two York Street crossings are included in the plan views of adjoining blocks. Split at
// the surveyed corners, retaining the upper spans. Underside heights are gameplay estimates.
import { addFootprint } from '../world/plan.js';
import { addPrism } from '../../physics/colliders.js';

export function addYorkPassage(plan,record){
  const [id,base,roof,samples,polygons]=record;
  if(id===1215943){
    // Air Rights Garage, OSM way 1092342497. The last three clockwise rings are the daylight
    // openings above the carriageway. They were stored separately from the outer ring.
    const r=polygons[3][0],deck=[r,...polygons.slice(4).map(([ring])=>ring)];
    const west=[...r.slice(25,-1),...r.slice(0,7),r[25]],east=[...r.slice(7,25),r[7]];
    addFootprint(plan,[id,base,roof,samples,polygons.slice(0,3)]);
    const soffit=base+6.27;
    addFootprint(plan,[id,soffit,roof,samples,[deck]]);
    const s=plan.structures.at(-1);
    for(const wing of [west,east])s.shapes.push(addPrism(plan.colliders,[wing],base,soffit,s.group));
    s.passage={kind:'garage',base,west,east};
    return true;
  }
  if(id===1215537){
    // The enclosed hospital walk crosses way 17219219. Both courtyard holes stay on the
    // southern building. The northern building and bridge close on the same two cut lines.
    const [[r,...holes]]=polygons;
    const north=[...r.slice(584,-1),...r.slice(0,56),r[584]];
    const south=[...r.slice(60,580),r[60]];
    const walk=[...r.slice(55,61),...r.slice(579,585),r[55]];
    addFootprint(plan,[id,base,roof,samples,[[north],[south,...holes]]]);
    addFootprint(plan,[id,base+8.4,base+13.72,samples,[[walk]]]);
    plan.structures.at(-1).passage={kind:'walk'};
    return true;
  }
  return false;
}
