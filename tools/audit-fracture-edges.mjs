import './sculpt/preload.mjs';
import {Vector3} from 'three';
import {ALL_IDS} from '../src/config/fighters.js';
import {buildDriver} from '../src/drivers/rig.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';

import {unmatched} from './posed-edges.mjs';
let count=0,closed=0,initial=0;
for(const id of ALL_IDS)for(const alt of [false,true]){
  const {root}=buildDriver(id,alt);
  root.position.set(7,-2,4);root.rotation.y=.61;root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    if(m.morphTargetInfluences?.length)m.morphTargetInfluences[0]=.45;
    const before=unmatched(m);
    const {x,y,z}=m.getVertexPosition(m.geometry.index?.getX(0)??0,new Vector3()).applyMatrix4(m.matrixWorld);
    clipFractures(m,[{x,z,y0:y-.047,y1:y+.047,hx:.06,hz:.05,yaw:.35}]);
    const after=unmatched(m);
    console.log(id,alt,m.name,before,after);
    count++;if(!before)initial++;if(!after)closed++;
  });
}
console.log({count,initial,closed});
if(!count||count!==closed)process.exitCode=1;
