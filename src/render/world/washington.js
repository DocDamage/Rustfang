import {clipFractures} from './fracture-clip.js';
import {Mesh,Vector3} from 'three';
import {freewayMesh} from './freeway.js';
import {drawBeam} from '../arena/boxes.js';
import {createMeshBuilder} from '../arena/mesh-builder.js';

export function bridgeParts(g,sections,detail,material){
 if(!sections.some(s=>s.leaf||s.signal))return sections;
 const groups=new Map(),fixed=[];
 const state=g.userData.leaves=[];
 for(const s of sections){
  if(!s.leaf)fixed.push(s);
  else{
   if(!groups.has(s.leaf))groups.set(s.leaf,[]);
   groups.get(s.leaf).push(s);
  }
  if(!s.signal)continue;
  const q=createMeshBuilder();
  for(let j=0;j<24;j++){
   const [x,y,z]=s.at(.5,s.width*((j+.5)/12-1),1.12);
   drawBeam(q,{x,z,hx:s.width/24,hz:.14,y0:y,y1:y+.31,yaw:s.yaw},j%2?0xf8ede2:0xb83627,'plain');
  }
  const mesh=new Mesh(q.build(),material);
  g.add(mesh);state.push({mesh,signal:s.signal});
 }
 for(const [leaf,parts]of groups){
  const [x,z,y]=leaf.hinge;
  const geo=freewayMesh(parts,detail);
  geo.translate(-x,-y,-z);
  const mesh=new Mesh(geo,material);mesh.position.set(x,y,z);g.add(mesh);
  const cuts=parts.flatMap(s=>s.leafCuts??[]);
  if(cuts.length){clipFractures(mesh,cuts);if(mesh.geometry!==geo)geo.dispose();}
  mesh.userData.cabin=true;
  state.push({mesh,leaf,axis:new Vector3(-leaf.v,0,leaf.u)});
 }
 return fixed;
}
export function updateLeaves(g){
 for(const {mesh,leaf,axis,signal}of g.userData.leaves){
  if(signal)mesh.visible=signal.closed;
  else mesh.quaternion.setFromAxisAngle(axis,leaf.angle);
 }
}
