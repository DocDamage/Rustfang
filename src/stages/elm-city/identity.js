// Named public landmarks whose CT footprint is merged with adjacent buildings are annotated by source ID.
// The source OSM outlines are retained for landmark-specific treatment; no invented footprint locations.
import { addPrism } from '../../physics/colliders.js';
import { makeRoof } from '../../physics/roof-profile.js';
const MERGED={
  1215415:['New Haven City Hall','gothic'],1215539:['New Haven Union Station','station'],
  1191450:['Woolsey Hall','classical'],1191371:['Phelps Hall','gothic'],
  1215371:['New Haven Free Public Library','classical'],1215385:['Shubert Performing Arts Center','theatre'],
};
export function architectureOf(row,id,base,roof){
  const [eave,ridge,angle,tags]=row??[roof,roof,0,{}];
  const [name,special]=MERGED[id]??[tags.name,''];
  const n=name??'',type=tags.building??'';
  const family=special||(n.includes('Beinecke')?'marble':n.includes('Trinity Episcopal')?'gothic':
    n.includes('Church on the Green')?'federal':type==='church'?'church':
    type==='university'?'gothic':type==='industrial'||type==='warehouse'?'industrial':
    roof-base>36?'tower':roof-base<11?'house':'urban');
  return {name:n,family,eave,ridge,angle,tags};
}
export function annotateElm(plan,rows,osm){
  const index=new Map(rows.map(([id,...rest])=>[id,rest]));
  for(const s of plan.structures){
    s.arch=architectureOf(index.get(s.id),s.id,s.base,s.roof);
    const {family,eave,ridge,angle,tags}=s.arch;
    if(s.hall||s.church||!['house','federal','church'].includes(family)||tags['roof:shape']==='flat')continue;
    if(ridge-eave<1.5||eave<s.base+2||ridge-eave>8)continue;
    for(const shape of s.shapes){
      if(!shape.rings)continue;
      const profile=makeRoof(shape.rings,eave,ridge,angle);
      if(profile){shape.roofProfile=profile;shape.maxY=ridge;}
    }
  }
  // Harkness is a documented 216-foot masonry tower. The source footprint is a component of the
  // much larger CT polygon, so a separate tower volume is added above the shared lower mass.
  const f=osm.features.find(f=>f.id===800042604);
  const parent=plan.structures.find(s=>s.id===1215395);
  if(f?.geometry&&parent){
    const base=parent.roof,roof=parent.base+216*.3048,polygons=[[f.geometry]],group=900001;
    const shapes=polygons.map(p=>addPrism(plan.colliders,p,base,roof,group));
    plan.structures.push({id:f.id,group,base,roof,polygons,shapes,
      arch:{name:'Harkness Tower',family:'belltower',eave:roof,ridge:roof,angle:0,tags:{}}});
  }
}
