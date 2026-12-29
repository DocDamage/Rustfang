import {audience} from './crowd.js';
import {BoxGeometry,Color,CylinderGeometry,Group,IcosahedronGeometry,InstancedMesh,
  MeshLambertMaterial,Matrix4,Quaternion,Vector3} from 'three';
import {inked} from '../../ink/shared.js';
import {at} from '../../../stages/sports/grounds.js';

export const iron=0x203746,white=0xfaf4de,steel=0x80919a,sun=0xffbb36,red=0xcf452e,wood=0xa5633a;
export const sides=[-1,1],pi=Math.PI;
export function dice(seed){
 let n=41;
 for(const c of seed)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
export function furnishing(group,a,land){
 const root=new Group(),base=land.heightAt(a.x,a.z);
 root.name='Park detail • '+a.sport+' • '+a.title;
 root.position.set(a.x,base,a.z);root.rotation.y=a.yaw;
 group.add(root);
 const fans=[],batches=[[],[],[]],rng=dice(a.title+a.sport);
 const flat=(x,z)=>land.heightAt(...at(a,x,z))-base;
 const mat=new Matrix4(),q=new Quaternion(),pos=new Vector3(),size=new Vector3(),
   up=new Vector3(0,1,0),axis=new Vector3();
 function put(kind,x,y,z,w,h,d,color){
  mat.compose(pos.set(x,y,z),q,size.set(w,h,d));
  batches[kind].push(...mat.elements,color);
 }
 function box(x,z,y,w,d,h,color,yaw=0){
  q.setFromAxisAngle(up,yaw);put(0,x,y+h/2,z,w,h,d,color);
 }
 function oval(x,z,y,w,d,h,color,yaw=0){
  q.setFromAxisAngle(up,yaw);put(1,x,y,z,w,h,d,color);
 }
 function rod(x,z,y,X,Z,Y,r,color){
  axis.set(X-x,Y-y,Z-z);
  const len=axis.length();
  if(len<.001)return;
  q.setFromUnitVectors(up,axis.normalize());put(2,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,color);
 }
 function finish(){
  audience(root,a,fans);
  const color=new Color();
  for(const [kind,b] of batches.entries()){
   if(!b.length)continue;
   const geo=kind===0?new BoxGeometry():kind===1?new IcosahedronGeometry(.55,0):new CylinderGeometry(1,1,1,6,1,true);
   const m=new InstancedMesh(geo,inked(new MeshLambertMaterial({flatShading:true}),{lift:.53,line:.25}),b.length/17);
   for(let i=0,j=0;i<b.length;i+=17,j++){
    m.setMatrixAt(j,mat.fromArray(b,i));m.setColorAt(j,color.setHex(b[i+16]));
   }
   m.computeBoundingSphere();root.add(m);
  }
 }
 return {root,fans,box,oval,rod,rng,flat,finish};
}
