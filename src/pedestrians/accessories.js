import { Group, Matrix4, Vector3 } from 'three';
import { bendBones, restOf } from '../render/crowd/folk-pose.js';
import { gearSpec } from './gear-list.js';
import { sewingKit } from './gear-mesh.js';
import { headwear } from './headwear.js';
import { backpack } from './packs.js';

const palms=[new Vector3(),new Vector3()];
const base=new Matrix4();

export function accessory(root,look,fit,info,head,rows) {
  if (fit.gear==='none' || info.equipment) return null;
  const spec=gearSpec(fit.gear);
  const kit=sewingKit();
  if (spec.back) backpack(kit,spec,look,info,rows);
  else headwear(kit,spec,look,rows,head);
  const group=new Group(), mesh=kit.finish();
  group.matrixAutoUpdate=false;
  group.add(mesh);
  root.add(group);
  const rest=restOf(info);
  function draw(pose,px,py,yaw) {
    group.visible=true;
    const bones=bendBones(rest,pose,palms);
    base.makeRotationY(yaw).setPosition(px,py,0);
    group.matrix.multiplyMatrices(base,bones[spec.back?1:2]);
    group.matrixWorldNeedsUpdate=true;
  }
  draw.release=()=>{
    group.removeFromParent();
    mesh.geometry.dispose();
    mesh.material.dispose();
  };
  return draw;
}
