import {CubeCamera,HalfFloatType,LinearMipmapLinearFilter,WebGLCubeRenderTarget} from 'three';
import {SHARED} from './ink/shared.js';

// Update one face per view per frame. Swap only after a full cube so rough surfaces never see incomplete mips.
export function environmentProbe(renderer,scene,page){
  const slots=[];
  const make=()=>{
    const settings={generateMipmaps:true,minFilter:LinearMipmapLinearFilter};
    const target=new WebGLCubeRenderTarget(page.ultra?256:128,settings);
    if(page.hdr)target.texture.type=HalfFloatType;
    return target;
  };
  function create(){
    const pending=make(),camera=new CubeCamera(.45,620,pending);
    camera.coordinateSystem=renderer.coordinateSystem;
    camera.updateCoordinateSystem();
    return {camera,pending,ready:make(),face:0,valid:false};
  }
  return (eye,key,place)=>{
    const u=SHARED.probeMap;
    u.value=null;
    SHARED.probeStrength.value=0;
    const old=slots[key];
    if(old&&(page.level>1||old.pending.width!==(page.ultra?256:128))){
      old.pending.dispose();
      old.ready.dispose();
      slots[key]=null;
    }
    if(page.level>1||!page.machines?.length)return;
    const slot=slots[key]??=create();
    const {camera,pending}=slot;
    if(slot.place!==place||eye.position.distanceToSquared(camera.position)>6400){
      slot.face=0;
      slot.valid=false;
      slot.place=place;
    }
    if(!slot.face){
      camera.position.copy(eye.position);
      camera.layers.mask=eye.layers.mask;
      camera.updateMatrixWorld();
    }
    const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
    const visible=page.machines.map(v=>v.group.visible);
    try{
      renderer.shadowMap.autoUpdate=false;
      for(const v of page.machines)v.group.visible=false;
      pending.texture.generateMipmaps=slot.face===5;
      renderer.setRenderTarget(pending,slot.face);
      renderer.render(scene,camera.children[slot.face]);
    }finally{
      renderer.setRenderTarget(prev);
      renderer.shadowMap.autoUpdate=auto;
      page.machines.forEach((v,i)=>{v.group.visible=visible[i];});
    }
    if(++slot.face===6){
      slot.face=0;
      slot.pending=slot.ready;
      slot.ready=pending;
      slot.valid=true;
    }
    if(slot.valid){
      u.value=slot.ready.texture;
      SHARED.probeStrength.value=1;
    }
  };
}
