// The index is shared. Shapes and damage belong to one match, even when two drivers are miles apart.
import { removeShape } from '../../physics/colliders.js';
const cell=x=>Math.floor(x/100);
function areas(x,z,X,Z,visit){
  for(let i=cell(x);i<=cell(X);i++)for(let j=cell(z);j<=cell(Z);j++)visit(i*1000+j);
}
export function indexBuildings(buildings){
  const tiles=new Map(),centers=[];
  buildings.forEach((row,id)=>{
    // Replaced by eight individually breakable Fremont spans.
    if(row[0]===1428180251)return;
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of row[6][0]){
      l=Math.min(x,l);r=Math.max(x,r);t=Math.min(z,t);b=Math.max(z,b);
    }
    centers.push([id,(l+r)/2,(t+b)/2]);
    areas(l,t,r,b,k=>{
      if(!tiles.has(k))tiles.set(k,[]);
      tiles.get(k).push(id);
    });
  });
  return {tiles,centers};
}
export function buildingStream(p,build,index=p.vegas.index){
  const {tiles,centers}=index,live=new Map(),touched=new Set();
  const {colliders:set,structures}=p;
  let frame=0;
  const stream={centers,get,trim};
  function get(id){
    let s=live.get(id);
    if(!s){
      s=build(p,id);
      s.slot=structures.length-1;
      live.set(id,s);
      stream.attach?.(s);
    }
    s.last=frame;
    return s;
  }
  function touch(k){
    if(touched.has(k))return;
    touched.add(k);
    const tile=tiles.get(k);
    if(tile)for(const id of tile)get(id);
  }
  // Load every intersected tile before the broad phase, including long shots and blast radii.
  set.ensureArea=(x,z,X,Z)=>areas(x,z,X,Z,touch);
  function trim(force=false){
    if(++frame%90&&!force)return;
    touched.clear();
    for(const [id,s] of live){
      if(!force&&frame-s.last<=180)continue;
      // Damage, including partial damage, lasts until this round is reset.
      if(s.ruin&&s.ruin.health<s.ruin.strength)continue;
      stream.detach?.(s);
      if(s.night)s.night.host=null;
      for(const shape of s.shapes)removeShape(set,shape);
      const last=structures.pop();
      if(last!==s){last.slot=s.slot;structures[last.slot]=last;}
      live.delete(id);
    }
  }
  return stream;
}
