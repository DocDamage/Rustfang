// The hard-surface detail layers authored in Blender 5.3.
// Reuse native pivots, rig, part names and shape array. The actual runtime skinned mesh remains one per fighter.
import { MACHINE_MESHES } from './blender-mesh/index.js';
import { forgedLook } from './forged.js';
import { FORGED } from './forged/index.js';

export function withBlenderArmor(id, look, alt = false) {
  const forged = forgedLook(id, look, alt);
  if (forged) return forged;
  const key=id+(alt?'-alt':'');
  const data=MACHINE_MESHES[key];
  // The newest machines were only ever forged. Without their file they are shown in plain shapes.
  if (!data && FORGED[key]) return look;
  if (!data) throw new Error('Missing Blender mesh: '+key);
  const model=look.model;
  return {...look,model:{...model,colors:{...model.colors,...data.palette},parts:[...model.parts,
    ...(data.shells??[])].map((part,i)=>{
    const shape=data.parts[part.name];
    return !shape&&i!==0?part:{...part,...(shape?{shape:[...part.shape,...shape]}:{}),
      ...(i===0?{blenderArmor:data,blenderArmorKey:key}:{})};
  })}};
}
