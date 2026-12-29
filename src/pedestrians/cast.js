// Turn requested recipes into the existing crowd renderer's two array textures.
// The originals remain untouched. The amount of storage scales with the visible selection.
import { Group } from 'three';
import { MARK } from '../config/ink.js';
import { createFolk } from '../render/crowd/folk.js';
import { createFolkStore } from '../render/crowd/folk-store.js';
import { accessory } from './accessories.js';
import { dress } from './cloth.js';
import { tintPerson } from './tint.js';
import { fitMesh, fitting, measure } from './fit.js';

function dispose(root, store, material, shared) {
  const resources=new Set([store.points,store.paint,material]);
  root.removeFromParent();
  root.traverse(node=>{
    if (node.geometry) resources.add(node.geometry);
    if (node.customDepthMaterial) resources.add(node.customDepthMaterial);
    if (node.isInstancedMesh) resources.add(node);
    if (node.material && node.material!==shared && (!node.material.isMeshStandardMaterial || node.material.map)) {
      resources.add(node.material);
      if (node.material.map) resources.add(node.material.map);
    }
  });
  for (const item of resources) item.dispose();
}

async function library(ids) {
  const store=createFolkStore(ids);
  await store.prepare();
  if (!store.ready) throw new Error('Could not read the pedestrian files. Retry after the model build finishes.');
  const result=new Map();
  for (const [i,id] of ids.entries()) {
    const points=store.points.image, paint=store.paint.image;
    const start=points.width*4, size=paint.width*paint.height*4;
    const data={info:store.infos[i],rows:points.data.subarray(i*start,(i+1)*start),
      pixels:paint.data.subarray(i*size,(i+1)*size)};
    data.head=measure(data);
    result.set(id,data);
  }
  store.points.dispose();
  store.paint.dispose();
  return result;
}

export async function makeCast(looks, props, blocked=new Set()) {
  const ids=new Set(looks.map(l=>l.id));
  const required=[...ids];
  const peer=look=>blocked.has(look.id) || blocked.has(look.donor) ? null : look.donor;
  for (const look of looks) if (peer(look)) ids.add(look.donor);
  // A donor may be mid-rebuild. Retry just the requested originals before failing a whole rack.
  const sources=await library([...ids]).catch(error=>{
    if (required.length===ids.size) throw error;
    return library(required);
  });
  const root=new Group();
  const folk=createFolk(root,looks.map(l=>l.id),0xe0a048,{mark:MARK.people,lift:.8,line:.8},props);
  const store=folk.store;
  const { paint, points, infos }=store;
  const width=paint.image.width;
  const size=width*paint.image.height*4;
  paint.image.data=new Uint8Array(size*looks.length);
  const fittings=[], wear=[], styles=[], meshes=[];
  const release=()=>dispose(root,store,folk.material,props.material);
  try {
    for (const [i,look] of looks.entries()) {
      const fit=fitting(look,sources.get(look.id),sources.get(peer(look)));
      const { info, rows }=fitMesh(look,fit);
      infos.push(info);
      points.image.data.set(rows,i*rows.length);
      paint.image.data.set(dress(look,fit,width),i*size);
      const head=measure({rows,info});
      fittings.push({ info, head, gear:fit.gear, reason:fit.reason, cut:fit.cut, activity:fit.activity,
        headId:fit.head===sources.get(look.id)?look.id:look.donor,
        outfitId:fit.body===sources.get(look.id)?look.id:look.donor });
      wear.push(accessory(root,look,fit,info,head,rows));
      styles.push(fit);
      meshes.push(rows);
    }
  } catch (error) {
    release();
    throw error;
  }
  points.needsUpdate=paint.needsUpdate=store.ready=true;
  return {
    root, fittings, release,
    style(i,look) {
      const old=looks[i];
      if(look.key===old.key)return;
      const f=fittings[i], fit=styles[i], colors=look.colors??{};
      const accent=colors.trim??look.accent;
      f.gear=fit.head.head.safe&&!f.info.equipment?look.gear:'none';
      f.activity=f.info.equipment?'':look.activity;
      if(old.colors||look.colors){
        const pixels=dress({...look,accent,top:colors.top??look.top,bottom:colors.pants??look.bottom},fit,width);
        if(look.colors)tintPerson(pixels,width,colors);
        paint.image.data.set(pixels,i*size);
        paint.needsUpdate=true;
      }
      if(old.gear!==look.gear||old.colors?.gear!==colors.gear||old.colors?.trim!==colors.trim){
        wear[i]?.release();
        const outfit={...look,accent,top:colors.gear??look.top,bottom:colors.gear??look.bottom};
        wear[i]=accessory(root,outfit,f,f.info,f.head,meshes[i]);
      }
      looks[i]=look;
    },
    begin(time) {
      for (const obj of root.children) if (obj.isGroup) obj.visible=false;
      folk.begin(null,time);
    },
    draw(i,x,y,yaw,pose,gear=true) {
      folk.at(i,x,y,0,yaw,0,0,pose);
      if (gear) wear[i]?.(pose,x,y,yaw);
    },
    end:()=>folk.end(),
  };
}
