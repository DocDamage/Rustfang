import {Raycaster,Vector3} from 'three';

// Use the most recently drawn skeletal pose. Translate the ray into that
// pose's frame when the simulation has advanced since the last draw.
export function armorRay(root,f){
  const caster=new Raycaster(),dir=new Vector3(),hits=[];
  let x,y,z;
  function trace(from,dx,dy,dz,limit){
    const b=f.body;
    caster.ray.origin.set(from.x+x-b.x,from.y+y-b.y,from.z+z-b.z);
    dir.set(dx,dy,dz);
    const speed=dir.length();
    if(!speed)return Infinity;
    caster.ray.direction.copy(dir).divideScalar(speed);
    caster.far=limit*speed;
    hits.length=0;
    root.traverseVisible(m=>{
      if(!m.isSkinnedMesh||!m.geometry.attributes.position?.count)return;
      if(!seen.has(m)){m.boundingSphere=null;seen.add(m);}
      m.raycast(caster,hits);
    });
    let nearest=Infinity;
    for(const h of hits)nearest=Math.min(nearest,h.distance);
    return nearest/speed;
  }
  const seen=new Set();
  trace.refresh=()=>{({x,y,z}=f.body);seen.clear();};
  trace.refresh();
  return trace;
}
