import {armorRay} from './armor-ray.js';
import {armorFragments} from './world/fragment-body.js';
import {clipFractures} from './world/fracture-clip.js';

// Damage stays with the fighter wearing the cached model, never with the roster.
export function skinDamage(world){
  const damaged=new Map();
  world.armorRays=new WeakMap();
  const hits=new Map(),originals=new Map();
  function reset(root){
    for(const [actor,model] of damaged)if(!root||root===model){
      world.armorRays.delete(actor);damaged.delete(actor);
    }
    for(const [mesh,entry] of originals){
      if(root&&entry.root!==root)continue;
      const current=mesh.geometry;
      if(current===entry.cut){
        mesh.geometry=entry.geo;
        mesh.boundingBox=mesh.boundingSphere=null;
        current.dispose();
      }
      originals.delete(mesh);
    }
  }
  function clear(){hits.clear();reset();}
  world.events.on('place',clear);
  world.events.on('bout',clear);
  world.events.on('hit',({target:f,x,y,z,damage,heavy,perfect,dirX,dirZ})=>{
    // Armor tears. People on foot stay in one piece.
    if(!f?.body||f.driver||perfect||!(damage>0)||!world.fighters.includes(f))return;
    const b=f.body,h=b.height;
    const r=Math.min(h*.28,(heavy?.34:.14)+Math.sqrt(damage)*.045);
    const dx=Number.isFinite(x)?x-b.x:-(dirX??0)*b.radius;
    const dz=Number.isFinite(z)?z-b.z:-(dirZ??0)*b.radius;
    const dy=Math.min(h-r*.6,Math.max(r*.6,(y??b.y+h*.55)-b.y));
    const list=hits.get(f)??[];
    list.placement=f.placement;
    if(!list.some(q=>Math.hypot(q.dx-dx,q.dy-dy,q.dz-dz)<r*.55))list.push({dx,dy,dz,r});
    hits.set(f,list);
  });
  function apply(f,root){
    const list=hits.get(f);
    if(damaged.get(f)===root)world.armorRays.get(f).refresh();
    if(!list)return;
    hits.delete(f);
    if(list.placement!==f.placement)return;
    const b=f.body;
    const cuts=list.map(({dx,dy,dz,r})=>({x:b.x+dx,z:b.z+dz,y0:b.y+dy-r,y1:b.y+dy+r,
      hx:r,hz:r,yaw:f.yaw}));
    const collect=armorFragments(world,f);
    root.updateMatrixWorld(true);
    root.traverseVisible(mesh=>{
      if(!mesh.isSkinnedMesh||!mesh.geometry.attributes.position?.count)return;
      const before=mesh.geometry;
      clipFractures(mesh,cuts,false,collect);
      if(before===mesh.geometry)return;
      if(!damaged.has(f)){
        damaged.set(f,root);world.armorRays.set(f,armorRay(root,f));
      }
      const old=originals.get(mesh);
      if(old&&old.cut===before)before.dispose();
      originals.set(mesh,{root,geo:old?.geo??before,cut:mesh.geometry});
    });
    collect?.finish();
  }
  return {apply,clear,reset};
}
