import {inked} from '../ink/shared.js';
import {CanvasTexture,Mesh,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three';

import {paint,profile} from '../sports/parks/paint.js';
import {dressPark} from '../sports/parks/details.js';
import {at} from '../../stages/sports/grounds.js';

export function parkDetail(group,a,land,adjacent=false){
 if(a.host?.ruin?.down)return;
 const {w,d,shift}=profile(a);
 const geo=new PlaneGeometry(w*2,d*2,Math.ceil(w),Math.ceil(d));
 geo.rotateX(-Math.PI/2);
 const v=geo.attributes.position;
 for(let i=0;i<v.count;i++){
  const [x,z]=at(a,v.getX(i),v.getZ(i)+shift);
  v.setXYZ(i,x,land.heightAt(x,z)+(a.name?.065:.047),z);
 }
 geo.computeVertexNormals();
 const map=new CanvasTexture(paint(a,group.userData.compactPark,adjacent));
 map.userData.parkSurface=true;map.colorSpace=SRGBColorSpace;map.anisotropy=8;
 const mesh=new Mesh(geo,inked(new MeshLambertMaterial({map,alphaTest:.5,polygonOffset:true,
  polygonOffsetFactor:-2,polygonOffsetUnits:-3}),{lift:.76,line:.08}));
 mesh.name='Playing surface • '+a.sport+' • '+a.title;mesh.receiveShadow=true;group.add(mesh);
 if(!adjacent)return dressPark(group,a,land);
}

export function parkSurfaces(g,items){
 for(const a of items){
  if(!a.drive)continue;
  const canvas=document.createElement('canvas');
  let geo,angle=a.angle;
  {
   const {start,end,land}=a.drive,l=end-start;
   canvas.width=256;canvas.height=512;
   const c=canvas.getContext('2d');
   c.fillStyle='#565759';c.fillRect(0,0,256,512);
   for(const x of [0,222]){c.fillStyle='#b3a895';c.fillRect(x,0,34,512);}
   for(const x of [40,212]){c.fillStyle='#eee1c8';c.fillRect(x,0,4,512);}
   c.fillStyle='#f5bf46';for(let i=0;i<l/6;i++)c.fillRect(126,i*3072/l,4,1536/l);
   geo=new PlaneGeometry(9,l,6,Math.ceil(l/1.5));geo.rotateX(-Math.PI/2);geo.translate(0,0,(end+start)/2);
   geo.rotateY(angle);geo.translate(a.x,0,a.z);
   const v=geo.attributes.position;
   for(let i=0;i<v.count;i++)v.setY(i,land.heightAt(v.getX(i),v.getZ(i))+.09);
   geo.computeVertexNormals();
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  g.add(new Mesh(geo,inked(new MeshLambertMaterial({map,alphaTest:.5,polygonOffset:true,
    polygonOffsetFactor:-2,polygonOffsetUnits:-3}),{lift:.7,line:.22})));
 }
}
