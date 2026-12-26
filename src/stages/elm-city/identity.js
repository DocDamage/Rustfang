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
    if(s.york||s.coogan||s.passage)continue;
    const {family,eave,ridge,angle,tags}=s.arch;
    if(s.hall||s.church||s.id!==1191443&&!['house','federal','church'].includes(family)
      ||tags['roof:shape']==='flat')continue;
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
    // Register the square to the extrema of the tower-part survey, not the enclosing college.
    const angle=.491,c=Math.cos(angle),t=Math.sin(angle);
    const middle=vs=>(Math.min(...vs)+Math.max(...vs))/2;
    const u=middle(f.geometry.map(([x,z])=>x*c+z*t)),v=middle(f.geometry.map(([x,z])=>z*c-x*t));
    const point=(a,b)=>[(u+a)*c-(v+b)*t,(u+a)*t+(v+b)*c];
    const square=[point(-4.5,-5.2),point(4.5,-5.2),point(4.5,5.2),point(-4.5,5.2)];
    const lantern=Array.from({length:8},(_,i)=>{
      const a=Math.PI/8+i*Math.PI/4;
      return point(4.42*Math.cos(a),4.42*Math.sin(a));
    });
    square.push(square[0]);lantern.push(lantern[0]);
    const ledge=roof-11.8,cap=roof-3.6;
    const shapes=[addPrism(plan.colliders,[f.geometry],base,ledge,group),
      addPrism(plan.colliders,[lantern],ledge,cap,group)];
    for(const [x,z] of lantern.slice(0,-1)){
      const pin=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[x+a*.32,z+b*.32]);
      shapes.push(addPrism(plan.colliders,[pin],cap,roof,group));
    }
    plan.structures.push({id:f.id,group,base,roof,polygons,shapes,carillon:{square,lantern,ledge,cap},
      arch:{name:'Harkness Tower',family:'belltower',eave:roof,ridge:roof,angle:0,tags:{}}});
  }
}
