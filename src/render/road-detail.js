// Low-tier road pass only. Collapse subpixel features within each rigid part.
// Keep per-corner lighting, paint and joint attributes, including live recolors.
import {BufferGeometry} from 'three';
const cache=new WeakMap();

function simplify(source,limit){
  const {position,skinIndex}=source.attributes;
  const cells=new Map(),corners=[],indices=[];
  const p=position.clone(),round=v=>Math.round(v/.068);
  for(let i=0;i<limit;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const key=skinIndex.getX(i)+':'+round(x)+':'+round(y)+':'+round(z);
    let cell=cells.get(key);
    if(!cell){cell={x:0,y:0,z:0,n:0};cells.set(key,cell);}
    cell.x+=x;cell.y+=y;cell.z+=z;cell.n++;
    corners.push(cell);
  }
  for(let i=0;i<limit;i+=3){
    const a=corners[i],b=corners[i+1],c=corners[i+2];
    if(a===b||b===c||c===a)continue;
    for(let j=i;j<i+3;j++){
      const v=corners[j];
      p.setXYZ(j,v.x/v.n,v.y/v.n,v.z/v.n);
      indices.push(j);
    }
  }
  const geo=new BufferGeometry();
  geo.attributes={...source.attributes,position:p};
  geo.setIndex(indices);
  source.addEventListener('dispose',()=>{geo.dispose();cache.delete(source);});
  cache.set(source,geo);
  return geo;
}

// Never expose the simplified mesh to armor picking, fracture or pose updates.
export function drawRoad(models,renderer,scene,camera){
  try{
    for(const m of models){
      if(!m.limit||m.body.geometry!==m.source||m.source.index||m.source.userData.fractureRange)continue;
      m.body.geometry=cache.get(m.source)??simplify(m.source,m.limit);
      m.swapped=true;
    }
    renderer.render(scene,camera);
  }finally{
    for(const m of models)if(m.swapped){
      m.body.geometry=m.source;m.swapped=false;
    }
  }
}
