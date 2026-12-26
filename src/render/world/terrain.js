import { BufferGeometry, Color, DataTexture, Float32BufferAttribute, LinearFilter, RGBAFormat, SRGBColorSpace,
  Mesh, MeshLambertMaterial } from 'three';
import { inked } from '../ink/shared.js';
import { roadDistance } from '../../stages/world/landscape.js';

const CT_COLORS=[0x74856c,0x8e9b71,0x827d72,0x68666a,0x988d76,0x8d877b,
  0x595961,0x55545b,0xa4a096,0x458a98,0x68636b];
const water=new Color(0x466f80);
const natural=new Color(0x647a6b),sand=new Color(0xc2ae88),asphalt=new Color(0x52525c);
function tileTexture(info){
  const {meta,bytes}=info,rgba=new Uint8Array(bytes.length*4);
  for(let i=0;i<bytes.length;i++){
    const c=CT_COLORS[bytes[i]]??CT_COLORS[0];
    const grain=((Math.imul(i+131,1103515245)>>>25)&7)-3;
    rgba.set([Math.max(0,Math.min(255,(c>>16)+grain)),Math.max(0,Math.min(255,((c>>8)&255)+grain)),
      Math.max(0,Math.min(255,(c&255)+grain)),255],i*4);
  }
  const map=new DataTexture(rgba,meta.width,meta.height,RGBAFormat);
  map.colorSpace=SRGBColorSpace;map.magFilter=LinearFilter;map.minFilter=LinearFilter;map.needsUpdate=true;
  return map;
}
export function terrainTile(plan,area,step=4){
  const {x,z,w,l}=area,land=plan.colliders.land,geo=new BufferGeometry();
  const cols=Math.ceil(w/step)+1,rows=Math.ceil(l/step)+1,vertices=[],colors=[],uv=[],indices=[];
  const info=area.cover,map=info?tileTexture(info):null;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const u=c/(cols-1),v=r/(rows-1),px=x+w*u,pz=z+l*v;
    const floor=land.visualHeightAt?.(px,pz)??land.heightAt(px,pz),wet=land.waterAt?.(px,pz)??-Infinity;
    const y=Math.max(floor,wet),color=info ? new Color(0xffffff) : (plan.stage.theme==='timber'?natural:sand).clone();
    if(floor<wet)color.copy(water);
    else if(!info){
      const dist=roadDistance(px,pz,plan.roads);
      if(dist<10)color.copy(asphalt);else if(dist<14)color.multiplyScalar(.78);
      color.multiplyScalar(.94+.12*Math.sin(px*.023)*Math.cos(pz*.031));
    }
    vertices.push(px,y,pz);colors.push(color.r,color.g,color.b);uv.push(u,v);
  }
  for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
    const i=r*cols+c,j=i+cols;indices.push(i,j,i+1,i+1,j,j+1);
  }
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const material=inked(new MeshLambertMaterial({vertexColors:true,map}));
  const mesh=new Mesh(geo,material);mesh.receiveShadow=true;
  return mesh;
}
