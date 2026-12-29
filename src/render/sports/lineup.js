import {BufferGeometry,BufferAttribute,MeshBasicMaterial} from 'three';
import {DRIVERS,suit} from '../../drivers/roster.js';
import {prepareSculpt,sculptOf} from '../../drivers/sculpts.js';
import {inked} from '../ink/shared.js';
import {figureRig} from '../../drivers/figure.js';

// Cluster the actual driver's indexed triangles for the distant players. Each
// surviving vertex keeps its own atlas coordinates, bone weights and face keys.
function reduce(geo,scale){
 const {position:a}=geo.attributes,ids=[],map=new Map(),lookup=[];
 for(let i=0;i<a.count;i++){
  const cell=Math.round(a.getX(i)*scale)+256*Math.round(a.getY(i)*scale)+65536*Math.round(a.getZ(i)*scale);
  if(!map.has(cell)){map.set(cell,ids.length);ids.push(i);}
  lookup.push(map.get(cell));
 }
 const indices=[],source=geo.index.array,seen=new Set(),n=ids.length;
 for(let i=0;i<source.length;i+=3){
  const x=lookup[source[i]],y=lookup[source[i+1]],z=lookup[source[i+2]];
  if(x===y||x===z||y===z)continue;
  const key=Math.min((x*n+y)*n+z,(z*n+x)*n+y,(y*n+z)*n+x);
  if(!seen.has(key)){seen.add(key);indices.push(x,y,z);}
 }
 const remap=v=>{
  const n=v.itemSize,arr=new v.array.constructor(ids.length*n);
  ids.forEach((id,i)=>{for(let j=0;j<n;j++)arr[i*n+j]=v.array[id*n+j];});
  const attr=new BufferAttribute(arr,n,v.normalized);attr.name=v.name;return attr;
 };
 const out=new BufferGeometry();
 for(const [name,attr] of Object.entries(geo.attributes))out.setAttribute(name,remap(attr));
 for(const [name,attrs] of Object.entries(geo.morphAttributes))out.morphAttributes[name]=attrs.map(remap);
 out.morphTargetsRelative=geo.morphTargetsRelative;
 out.setIndex(indices);
 return out;
}
function athlete(d,model){
 const rig=figureRig(d,model,()=>[]);
 const skins=rig.root.children.filter(n=>n.isSkinnedMesh).map(mesh=>({mesh,full:mesh.geometry}));
 rig.surfaces=skins.map(s=>s.mesh);
 let fast=null;
 rig.setDetail=(low,compact=false,distant=false)=>{
  for(const s of skins){
   const face=s.mesh.name==='face';
   s.mesh.geometry=!low?s.full:compact&&distant?(s.far??=reduce(s.full,face?12:7)):compact?
     (s.tiny??=reduce(s.full,face?19:10)):(s.low??=reduce(s.full,face?32:15));
   s.mesh.material=compact?(fast??=inked(new MeshBasicMaterial({map:model.figure.material.map}))):model.figure.material;
  }
 };
 rig.release=()=>{
  rig.root.removeFromParent();rig.skeleton.dispose();
  fast?.dispose();
  for(const s of skins){s.low?.dispose();s.tiny?.dispose();s.far?.dispose();}
 };
 return rig;
}
export async function loadTeam(m,id,alt){
 const ids=[id,...Object.keys(DRIVERS).filter(x=>x!==id)];
 m.players.forEach((p,i)=>p.driver=suit(ids[i],i===0&&alt));
 await Promise.all(m.players.map(p=>prepareSculpt(p.driver.id,p.driver.alt)));
 const models=m.players.map(p=>sculptOf(p.driver));
 const failed=models.findIndex(model=>!model?.figure);
 if(failed!==-1)throw Error('Unable to load '+m.players[failed].driver.name);
 return m.players.map((p,i)=>athlete(p.driver,models[i]));
}
