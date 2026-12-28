import { withPuddles } from '../ink/puddles.js';
import { vegasGround } from './vegas-ground.js';
import { entryLines } from './unh-drive.js';
import { unhSportsFinish } from './unh-turf.js';
import { corridorFinish } from './corridors.js';
import { fleaFinish } from './flea-ground.js';
import { edgewoodGround } from './edgewood-ground.js';
import { woosterFinish } from './wooster-ground.js';
import { yorkFinish } from './york-ground.js';
import { chapelParkFinish } from './chapel-park.js';
import { fairFinish } from './fair-surface.js';
import { elmWater } from './elm-water.js';
import { riverParkFinish } from './river-park.js';
import { shadeGround } from './ground-shade.js';
import { greenFinish } from './green.js';
import { BufferGeometry, Color, DataTexture, Float32BufferAttribute, LinearFilter, RGBAFormat, SRGBColorSpace,
  Mesh, MeshLambertMaterial } from 'three';
import { inked } from '../ink/shared.js';
import { timberColor } from './timber-view.js';
import { paintSurface } from './surface.js';

const CT_COLORS=[0x74856c,0x8e9b71,0x827d72,0x68666a,0x988d76,0x8d877b,
  0x595961,0x55545b,0xa4a096,0x458a98,0x68636b,0xc8b58d];
const water=new Color(0x466f80);
const sand=new Color(0xc2ae88);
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
function semanticBlend(material,map){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.userData.semanticMap=map;
  material.addEventListener('dispose',()=>map.dispose());
  material.customProgramCacheKey=()=>'surface-finish-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.semanticMap={value:map};
    shader.fragmentShader='uniform sampler2D semanticMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>
      vec3 groundTone=texture2D(semanticMap,vMapUv).rgb;
      vec2 surfacePoint=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
      float detailGrain=texture2D(inkNoise,surfacePoint*.24).r;
      float nearSurface=1.-smoothstep(35.,215.,length(vViewPosition));
      diffuseColor.rgb=mix(diffuseColor.rgb,groundTone*(.86+.22*detailGrain),.32+.37*nearSurface);
    `);
  };
}
export function terrainTile(plan,area,step=4,compact=false){
  const {x,z,w,l}=area,land=plan.colliders.land,geo=new BufferGeometry();
  const cols=Math.ceil(w/step)+1,rows=Math.ceil(l/step)+1,vertices=[],colors=[],uv=[],indices=[],waterMask=[];
  const info=area.cover,map=info?tileTexture(info):plan.vegas?vegasGround(plan,area):null;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const u=c/(cols-1),v=r/(rows-1),px=x+w*u,pz=z+l*v;
    const floor=land.visualHeightAt?.(px,pz)??land.heightAt(px,pz),wet=land.waterAt?.(px,pz)??-Infinity;
    const y=Math.max(floor,wet),color=map?new Color(0xffffff):sand.clone();
    waterMask.push(floor<wet?1:0);
    if(floor<wet)color.copy(water);
    else if(!info&&!plan.vegas){
      if(plan.nyc||plan.rio)color.setHex(land.tint(px,pz,y));
      else if(land.newYork?.(px,pz))color.setHex(land.nyTint(px,pz));
      else if(area.north)color.setHex(y>120?0x77766a:y>65?0x688253:0x80935d);
      if(plan.stage.theme==='vegas')color.setHex(0x514459);
      if(plan.stage.theme==='timber')color.setHex(timberColor(px,pz,y));
      if(plan.resort){
        const outer=Math.max(Math.abs(px),Math.abs(pz));
        if(outer>1600){
          const lane=29+23*Math.cos(px*.034)*Math.sin(pz*.041);
          color.setHex(lane<12?0x6a8c51:lane>50?0xbeb59e:0x89a267);
        }else if(outer>465){
          const offset=v=>v<465?Math.abs(v-310*Math.round(v/310)):Math.abs(v-(v<1025?745:1305));
          const a=offset(Math.abs(px)),b=offset(Math.abs(pz)),r=Math.hypot(a,b);
          color.setHex(Math.min(a,b)<13||Math.abs(r-209)<9?0xe8c38d:r<65?0xc88969:
            Math.abs(r-124)<6?0xe1a573:0x60945b);
        }else{
        const u=Math.abs(px-310*Math.round(px/310)),v=Math.abs(pz-310*Math.round(pz/310));
        color.setHex(Math.max(u,v)>142?0x565361:Math.min(u,v)<12||Math.abs(v-108)<13?0xe9bd93:
          Math.hypot(u,v)<102?0xd19276:0x69985a);
        }
      }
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
  const material=new MeshLambertMaterial({vertexColors:true,map});
  if(!info&&!plan.vegas){
    geo.setAttribute('wet',new Float32BufferAttribute(waterMask,1));
    paintSurface(material,area,plan);
  }
  if(info&&area.photo)semanticBlend(material,map);
  if(info)corridorFinish(material,area,plan.corridors,plan.university,compact);
  if(plan.university)entryLines(material,area);
  if(info)greenFinish(material,area,plan.green);
  if(info)fairFinish(material,area,plan.fairHaven);
  if(info)yorkFinish(material,area,plan.yorkWays);
  if(info)woosterFinish(material,area,plan.wooster);
  if(info)riverParkFinish(material,area,plan.riverPark);
  if(info)chapelParkFinish(material,area,plan.chapelPark);
  if(info&&typeof document!=='undefined')unhSportsFinish(material,area,plan.unhSports,compact);
  if(info)fleaFinish(material,area,plan.flea);
  if(info)edgewoodGround(material,area,plan.edgewood,compact);
  withPuddles(material,false,true);
  elmWater(material,geo,waterMask);
  shadeGround(material,plan,area);
  inked(material);
  const mesh=new Mesh(geo,material);mesh.receiveShadow=true;
  return mesh;
}

// Restrict large ground tiles to a padded rectangle on low. Keep the original
// height samples, normals and crater boundaries. Both cameras share the mesh.
const windows=new WeakMap();
export function groundWindow(geo,area,step,eye,other,reach){
  const {x,z,w,l}=area;
  const cols=Math.ceil(w/step),rows=Math.ceil(l/step);
  let state=windows.get(geo);
  if(!reach||Math.max(w,l)<=2*reach){
    if(state){
      geo.index.array.set(state.full);
      geo.index.clearUpdateRanges();geo.index.needsUpdate=true;
      geo.setDrawRange(0,Infinity);windows.delete(geo);
    }
    return;
  }
  if(!state){
    state={full:geo.index.array.slice(),key:''};
    windows.set(geo,state);
  }
  const pad=reach+12;
  other??=eye;
  const lo=(a,b,start)=>Math.max(0,8*Math.floor((Math.min(a,b)-start-pad)/step/8));
  const hi=(a,b,start,n,span)=>Math.min(n,8*Math.ceil((Math.max(a,b)-start+pad)*n/span/8));
  const left=lo(eye.x,other.x,x),right=hi(eye.x,other.x,x,cols,w);
  const top=lo(eye.z,other.z,z),bottom=hi(eye.z,other.z,z,rows,l);
  const key=[left,right,top,bottom].join(',');
  if(key===state.key)return;
  state.key=key;
  const full=state.full,count=(right-left)*6;
  const dest=geo.index;
  for(let j=top;j<bottom;j++){
    const at=(j*cols+left)*6;
    dest.array.set(full.subarray(at,at+count),(j-top)*count);
  }
  const size=(bottom-top)*count;
  dest.clearUpdateRanges();dest.addUpdateRange(0,size);dest.needsUpdate=true;
  geo.setDrawRange(0,size);
}
