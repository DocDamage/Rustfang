import {impactMotion} from './impact-motion.js';
import {setRegions} from './regions.js';
import {addDistanceIndices,distanceDraw} from './distance.js';
// RF25 models: two skinned surfaces over one painted atlas, each driver with their own proportions.
import {BufferAttribute,BufferGeometry,Group,LinearMipmapLinearFilter,Skeleton,SkinnedMesh,SRGBColorSpace,Texture,
  Vector3} from 'three';
import {driverMaterial} from './surfaces.js';
import {design} from './atelier/cast.js';
import {bindCorrectives} from './correctives.js';
import {bindFingers,fitDriverHands} from './hand-grip.js';
import {attachWeapon} from './weapon-grip.js';
import {optionalPhysics} from './physics-config.js';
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
  if(info.distance){
    if(info.distance.length!==info.parts.length)throw Error('Missing distance surface');
    for(const [i,n] of info.distance.entries()){
      const geo=parts[info.parts[i].name];
      if(!Number.isInteger(n)||n<=0||n>geo.index.count||n%3)throw Error('Invalid distance surface');
      const indices=take(Uint16Array,n);
      if(indices.some(k=>k>=geo.attributes.position.count))throw Error('Invalid distance index');
      geo.userData.distance=indices;
    }
  }
  const paint=take(Uint8Array,info.texture).slice();
  if(cursor!==buffer.byteLength)throw Error('Unexpected figure bytes');
  Object.defineProperty(parts,'figure',{value:{...info,paint}});
  return parts;
}

/** Unpacks the painted atlas. Without a browser the figure keeps its shape and goes unpainted. */
export async function paintFigure(parts,name=parts.figure.driver){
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
  figure.material=driverMaterial({map},true);
  if(figure.driver==='hellblock'&&figure.portrait){
    figure.material.defines={...figure.material.defines,RF_BELLOWS:1};
    if(name==='hellblock-alt')figure.material.defines.RF_DERBY=1;
  }
  if(figure.driver==='pallbearer'&&figure.portrait)figure.material.defines={...figure.material.defines,RF_WAKE:1};
  if(figure.driver==='tombhaul'&&figure.portrait)figure.material.defines={...figure.material.defines,RF_CRYPT:1};
  if(figure.portrait)figure.material.defines.RF_FACE_ATLAS=1;
  if(figure.driver==='skyreaver'&&figure.portrait)figure.material.defines.RF_KITE=1;
  if(figure.driver==='blacktop'&&figure.portrait)figure.material.defines.RF_LACQUER=1;
  if(figure.driver==='warbringer'&&figure.portrait)figure.material.defines.RF_BARRAGE=1;
  if(figure.driver==='railreaper'&&figure.portrait)figure.material.defines.RF_DELAY=1;
  if(figure.driver==='machwraith'&&figure.portrait)figure.material.defines.RF_JET=1;
  if(figure.driver==='earthmover'&&figure.portrait)figure.material.defines.RF_GRADE=1;
  setRegions(parts,name);
  for(const geo of Object.values(parts)){
    if(geo.userData.distance){
      addDistanceIndices(geo,geo.userData.distance);
      delete geo.userData.distance;
    }
    geo.userData.material=figure.material;
  }
  return parts;
}
export function releaseFigure({material}){
  if(material.userData.dispose)return material.userData.dispose();
  material.map?.image.close();
  material.map?.dispose();
  material.dispose();
}

/** The same controls as every other driver, set at this figure's own joints. */
export function figureRig(d,parts,tools){
  const {figure}=parts,{stand,chains=[]}=figure;
  // Rebuilt drivers have hands modelled around their own weapons. Every other hand is fitted to its grip here.
  const modelled=Boolean(figure.portrait);
  const root=new Group();
  root.name=d.name;
  root.userData.sculpt=d.id+(d.alt?'-alt':'');
  const {bones,rest,order}=growBones(root,figure.bones);
  const fitted=modelled?null:fitDriverHands(parts.body,figure,rest);
  // The wide fur hem extends below both soles. Taper the lower edge on
  // both sides of the UV seams, including panels shared with the leg bones.
  if(root.userData.sculpt==='honey-run-alt'&&bones.pelt0&&fitted&&!fitted.hem){
    const p=fitted.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const back=Math.max(0,Math.min(1,(-p.getZ(i)-.23)*6));
      const low=Math.max(0,Math.min(1,(.38-p.getY(i))*2.7));
      if(back&&low)p.setY(i,p.getY(i)+.04*back*low);
    }
    fitted.hem=true;
  }
  const hands=fitted?bindFingers(fitted,bones,rest,order):[];
  if(fitted)bindCorrectives(fitted.geometry,bones,rest,order);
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
    const grip=fitted?.grips[i];
    const items=tools(hand,d,!i,grip,size);
    for(const [slot,item] of items.entries()){
      item.scale.setScalar(size);
      if(grip)attachWeapon(item,d,i,slot,grip);
      else item.position.fromArray(figure.grip[i]).sub(rest['wrist'+i]);
      bones['wrist'+i].add(item);
    }
    if(!grip)return {arm,hand,leg,shin,items};
    return {arm,hand,leg,shin,items,...hands[i],grip:grip.center.clone(),
      gripRadius:grip.radius,gripHalfLength:grip.halfLength};
  });
  root.add(bones.hips);
  root.updateMatrixWorld(true);
  const skeleton=new Skeleton(order);
  const [expression,bodyMesh]=['face','body'].map(name=>{
    const skin=new SkinnedMesh(name==='body'&&fitted?fitted.geometry:parts[name],figure.material);
    skin.name=name;
    distanceDraw(skin,bones.chest);
    skin.frustumCulled=false;
    skin.castShadow=skin.receiveShadow=true;
    root.add(skin);
    skin.bind(skeleton,skin.matrixWorld);
    return skin;
  });
  return {root,hips,chest,face,limbs,d,flies:null,bones,skeleton,skins:2,expression,bodyMesh,stand,
    impactMotion:impactMotion(bodyMesh,figure.impact),
    physics:optionalPhysics(figure, root.userData.sculpt),
    chains:chains.map(chain=>({...chain,tip:new Vector3(...chain.tip).sub(rest[chain.bones.at(-1)])}))};
}
