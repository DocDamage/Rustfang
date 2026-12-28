// RF25 models: two skinned surfaces over one painted atlas, each driver with their own proportions.
import {BufferAttribute,BufferGeometry,Group,LinearMipmapLinearFilter,MeshLambertMaterial,Skeleton,SkinnedMesh,
  SRGBColorSpace,Texture,Vector3} from 'three';
import {inked} from '../render/ink/shared.js';
import {design} from './atelier/cast.js';
import {growBones} from './skin.js';
import {joint} from './sculpt.js';

export const FIGURE=0x52463235;
const text=new TextDecoder();
export function decodeFigure(buffer){
  const size=new DataView(buffer).getUint32(4,true);
  const info=JSON.parse(text.decode(new Uint8Array(buffer,8,size)));
  const parts={},count=info.bones.length;
  let cursor=8+size;
  const take=(Type,length)=>{
    const part=new Type(buffer,cursor,length);
    cursor+=part.byteLength;
    return part;
  };
  for(const {name,vertices:n,indices,morphs} of info.parts){
    if(!n||n>65535||!indices||indices%3)throw Error('Invalid figure length');
    const packed=take(Uint16Array,n*3),pos=new Float32Array(n*3);
    for(let i=0;i<pos.length;i++)pos[i]=packed[i]/20000-(i%3===1?.4:1.6);
    const uv=take(Uint16Array,n*2).slice(),normal=take(Int8Array,n*4).slice(),skin=take(Uint8Array,n*8);
    const ids=new Uint8Array(n*4),weights=new Uint8Array(n*4);
    for(let i=0;i<n*4;i++){
      const j=i*2-i%4;
      ids[i]=skin[j];weights[i]=skin[j+4];
      if(ids[i]>=count)throw Error('Bad driver joint');
    }
    const index=take(Uint16Array,indices).slice();
    if(index.some(i=>i>=n))throw Error('Invalid figure index');
    const geo=parts[name]=new BufferGeometry();
    geo.setAttribute('position',new BufferAttribute(pos,3));
    geo.setAttribute('uv',new BufferAttribute(uv,2,true));
    geo.setAttribute('normal',new BufferAttribute(normal,4,true));
    geo.setAttribute('skinIndex',new BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new BufferAttribute(weights,4,true));
    geo.setIndex(new BufferAttribute(index,1));
    if(morphs.length){
      geo.morphTargetsRelative=true;
      geo.morphAttributes.position=morphs.map(([key,rows])=>{
        const delta=new BufferAttribute(new Float32Array(n*3),3);
        delta.name=key;
        const moved=take(Int16Array,rows*4);
        for(let i=0;i<moved.length;i+=4){
          const vertex=moved[i]&65535;
          if(vertex>=n)throw Error('Bad expression vertex');
          for(let k=0;k<3;k++)delta.array[vertex*3+k]=moved[i+1+k]/10000;
        }
        return delta;
      });
    }
  }
  const paint=take(Uint8Array,info.texture).slice();
  if(cursor!==buffer.byteLength)throw Error('Unexpected figure bytes');
  Object.defineProperty(parts,'figure',{value:{...info,paint}});
  return parts;
}

/** Unpacks the painted atlas. Without a browser the figure keeps its shape and goes unpainted. */
export async function paintFigure(parts){
  const {figure}=parts;
  let map=null;
  if(globalThis.createImageBitmap&&globalThis.document){
    const image=await createImageBitmap(new Blob([figure.paint],{type:'image/webp'}),
      {premultiplyAlpha:'none',colorSpaceConversion:'none'});
    map=new Texture(image);
    Object.assign(map,{flipY:false,colorSpace:SRGBColorSpace,minFilter:LinearMipmapLinearFilter,anisotropy:4,
      needsUpdate:true});
  }
  delete figure.paint;
  figure.material=inked(new MeshLambertMaterial({map}),{lift:.9,line:.81});
  for(const geo of Object.values(parts))geo.userData.material=figure.material;
  return parts;
}
export function releaseFigure({material}){
  material.map?.image.close();
  material.map?.dispose();
  material.dispose();
}

/** The same controls as every other driver, set at this figure's own joints. */
export function figureRig(d,parts,tools){
  const {figure}=parts,{stand,chains=[],grip}=figure;
  const root=new Group();
  root.name=d.name;
  root.userData.sculpt=d.id+(d.alt?'-alt':'');
  const {bones,rest,order}=growBones(root,figure.bones);
  const control=(parent,name,from)=>{
    const p=rest[name].clone();
    if(from)p.sub(rest[from]);
    return joint(parent,p.x,p.y,p.z);
  };
  const hips=control(root,'hips'),chest=control(hips,'chest','hips'),face=control(chest,'face','chest');
  const size=.61+design(d).arm*1.4;
  const limbs=[0,1].map(i=>{
    const arm=control(chest,'arm'+i,'chest'),hand=control(arm,'hand'+i,'arm'+i);
    const leg=control(hips,'leg'+i,'hips'),shin=control(leg,'shin'+i,'leg'+i);
    const items=tools(hand,d,!i);
    for(const item of items){
      item.scale.setScalar(size);
      item.position.fromArray(grip[i]).sub(rest['wrist'+i]);
      bones['wrist'+i].add(item);
    }
    return {arm,hand,leg,shin,items};
  });
  root.add(bones.hips);
  root.updateMatrixWorld(true);
  const skeleton=new Skeleton(order);
  const [expression]=['face','body'].map(name=>{
    const skin=new SkinnedMesh(parts[name],figure.material);
    skin.name=name;
    skin.frustumCulled=false;
    skin.castShadow=skin.receiveShadow=true;
    root.add(skin);
    skin.bind(skeleton,skin.matrixWorld);
    return skin;
  });
  return {root,hips,chest,face,limbs,d,flies:null,bones,skeleton,skins:2,expression,stand,
    chains:chains.map(chain=>({...chain,tip:new Vector3(...chain.tip).sub(rest[chain.bones.at(-1)])}))};
}
