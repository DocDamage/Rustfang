import {fragments} from './fracture.js';
import {Group,Mesh} from 'three';
import {worldWreckMesh} from '../world/world-wreck.js';
import {streetMesh} from './streets.js';
import {buildings} from './blocks.js';

export function tokyoView(plan,content,resident,solid,free,eye,second,first){
  const distance=(e,c)=>Math.hypot(Math.max(c.x-e.x,0,e.x-c.x-250),Math.max(c.z-e.z,0,e.z-c.z-250));
  const heights=[eye,second].filter(Boolean).map(e=>Math.round(e.y/4)*4),band=heights.join('/');
  const queue=[],visible=new Set();
  for(const [key,c] of plan.tokyo.cells){
    const d=Math.min(distance(eye,c),second?distance(second,c):Infinity);
    if(d>370)continue;
    visible.add(key);
    const old=resident.get(key),near=d<85;
    if(!old||near&&old.interiors&&old.band!==band||old.cell!==c||near!==old.near||old.revision!==c.revision)
      queue.push({c,key,near,d:d-(old&&old.revision!==c.revision?500:0)});
  }
  function release(key){
    const old=resident.get(key);
    if(old){content.remove(old.mesh);free(old.mesh,solid);resident.delete(key);}
  }
  for(const key of resident.keys())if(!visible.has(key))release(key);
  queue.sort((a,b)=>a.d-b.d);
  for(const {c,key,near} of queue.slice(0,first?queue.length:2)){
    release(key);
    const mesh=new Group();
    mesh.add(streetMesh(plan,c,near));
    buildings(mesh,c,near,heights);
    if(c.objects.some(o=>o.ruin?.stage))mesh.add(new Mesh(worldWreckMesh(c.objects,near),solid));
    content.add(mesh);resident.set(key,{band,interiors:c.objects.some(o=>o.storeys),mesh,cell:c,near,revision:c.revision,animate:fragments(c,mesh,plan.tokyo.time)});
  }
  for(const item of resident.values())if(item.animate&&!item.animate(plan.tokyo.time))item.animate=null;
}
