import {DataTexture,FloatType,Matrix4,NearestFilter,Quaternion,RGBAFormat,Vector3} from 'three';
import { MARK } from '../config/ink.js';

const vertex=`
uniform highp sampler2D lastJoints;
uniform mat4 lastProjection;
uniform float shutterOpen;
varying vec2 velocity;
#ifdef USE_SKINNING
mat4 previousJoint(int row){
  return mat4(texelFetch(lastJoints,ivec2(0,row),0),texelFetch(lastJoints,ivec2(1,row),0),
              texelFetch(lastJoints,ivec2(2,row),0),texelFetch(lastJoints,ivec2(3,row),0));
}
#endif
`;
const driverVertex=`
uniform mat4 lastUnbind;
#ifdef USE_MORPHTARGETS
uniform float lastMorphs[MORPHTARGETS_COUNT];
#endif
#define RF_DRIVER_MOTION
`;
const project=`
#include <project_vertex>
velocity=vec2(0.);
#ifdef USE_SKINNING
if(shutterOpen>0. && gl_Position.w>.05){
  #ifdef RF_DRIVER_MOTION
  vec3 rest=position;
  #ifdef USE_MORPHTARGETS
  for(int i=0;i<MORPHTARGETS_COUNT;i++){
    if(lastMorphs[i]!=0.)rest+=getMorph(gl_VertexID,i,0).xyz*lastMorphs[i];
  }
  #endif
  vec4 point=bindMatrix*vec4(rest,1.);
  vec4 posed=previousJoint(int(skinIndex.x))*point*skinWeight.x;
  if(skinWeight.y>0.)posed+=previousJoint(int(skinIndex.y))*point*skinWeight.y;
  if(skinWeight.z>0.)posed+=previousJoint(int(skinIndex.z))*point*skinWeight.z;
  if(skinWeight.w>0.)posed+=previousJoint(int(skinIndex.w))*point*skinWeight.w;
  vec4 old=lastProjection*vec4((lastUnbind*posed).xyz,1.);
  #else
  vec4 old=lastProjection*previousJoint(int(skinIndex.x))*vec4(vRest,1.);
  #endif
  if(old.w>.05 && abs(old.z)<=old.w && abs(gl_Position.z)<=gl_Position.w){
    vec2 travel=gl_Position.xy/gl_Position.w-old.xy/old.w;
    if(dot(travel,travel)<.17)velocity=clamp(travel*3.4*shutterOpen,-.495,.495);
  }
}
#endif
`;

function shutter(){
  return {lastJoints:{value:null},lastProjection:{value:new Matrix4()},shutterOpen:{value:0}};
}

export function motionMaterial(material,shader,driver){
  const u=material.userData.shutter??=shutter();
  Object.assign(shader.uniforms,u);
  if(driver)shader.uniforms.inkMark=driver.mark;
  shader.vertexShader=(driver?driverVertex:'')+vertex+shader.vertexShader.replace('#include <project_vertex>',project);
  shader.fragmentShader='varying vec2 velocity;\n'+shader.fragmentShader.replace(
    '#include <fog_fragment>','motion+=velocity;\n#include <fog_fragment>');
}

function record(skeleton){
  const size=skeleton.bones.length;
  const texture=new DataTexture(new Float32Array(16*size),4,size,RGBAFormat,FloatType);
  texture.minFilter=texture.magFilter=NearestFilter;
  return {texture,eye:new Vector3(),rotation:new Quaternion(),center:new Vector3(),frame:-3};
}

function savePose(state,skeleton){
  const data=state.texture.image.data;
  if(state.matrices!==skeleton.boneMatrices){
    state.matrices=skeleton.boneMatrices;
    state.palette=state.matrices.subarray(0,data.length);
  }
  data.set(state.palette);
  state.texture.needsUpdate=true;
}

function continuous(state,fighter,center,camera,frame,step,reach){
  const valid=state.frame>=frame-step && state.fighter===fighter && state.camera===camera &&
    state.placement===fighter.placement && state.alive===fighter.alive &&
    state.eye.distanceToSquared(camera.position)<36 && state.rotation.angleTo(camera.quaternion)<.31 &&
    state.center.distanceToSquared(center)<reach && Math.abs(state.zoom-camera.fov)<7 &&
    state.aspect===camera.aspect && state.near===camera.near && state.far===camera.far;
  state.frame=frame;
  state.fighter=fighter;
  state.placement=fighter.placement;
  state.alive=fighter.alive;
  state.camera=camera;
  state.zoom=camera.fov;
  state.aspect=camera.aspect;
  state.near=camera.near;
  state.far=camera.far;
  state.center.copy(center);
  state.eye.copy(camera.position);
  state.rotation.copy(camera.quaternion);
  return valid;
}

function motionSurface(mesh){
  const original=mesh.material;
  const material=original.clone();
  material.defines={...original.defines};
  const mark={value:MARK.driver};
  const u=material.userData.shutter={...shutter(),lastUnbind:{value:null},lastMorphs:{value:null}};
  material.customProgramCacheKey=()=>original.customProgramCacheKey()+'-driver-motion';
  material.onBeforeCompile=(shader,renderer)=>{
    original.onBeforeCompile(shader,renderer);
    motionMaterial(material,shader,{mark});
  };
  return {mesh,original,material,u,mark};
}

function driverRecord(rig){
  const surfaces=rig.root.children.filter(mesh=>mesh.isSkinnedMesh).map(motionSurface);
  return {surfaces,views:[],skeleton:rig.skeleton,frame:-1};
}

function driverView(driver){
  return Object.assign(record(driver.skeleton),{surfaces:driver.surfaces.map(({mesh})=>({
    clip:new Matrix4(),unbind:new Matrix4(),morphs:new Float32Array(mesh.morphTargetInfluences?.length??0),
  }))});
}

function discard(driver){
  for(const state of driver.views)state?.texture.dispose();
  for(const {material} of driver.surfaces)material.dispose();
}

function showDriver(driver,state,valid,tag){
  for(const [i,{mesh,material,u,mark}] of driver.surfaces.entries()){
    const past=state.surfaces[i];
    mark.value=tag;
    u.lastJoints.value=state.texture;
    u.lastProjection.value=past.clip;
    u.lastUnbind.value=past.unbind;
    u.lastMorphs.value=past.morphs;
    u.shutterOpen.value=+valid;
    mesh.material=material;
  }
}

function saveDriver(driver,state,camera){
  savePose(state,driver.skeleton);
  for(const [i,{mesh,original,u}] of driver.surfaces.entries()){
    const past=state.surfaces[i];
    mesh.material=original;
    u.shutterOpen.value=0;
    past.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    past.unbind.copy(mesh.bindMatrixInverse);
    if(mesh.morphTargetInfluences)past.morphs.set(mesh.morphTargetInfluences);
  }
}

export function motionHistory(){
  const machines=new WeakMap(),drivers=new Map(),pending=[];
  let frame=0,side=0,split=false;
  function clearDrivers(){
    for(const driver of drivers.values())discard(driver);
    drivers.clear();
  }
  return {
    reset(){frame+=3;clearDrivers();},
    begin(views,camera,panel,enabled,scene){
      if(split!==!!panel?.split){
        this.reset();
        split=!!panel?.split;
      }
      side=split?(panel.x?2:1):0;
      frame++;
      if(!enabled||panel&&!panel.split){clearDrivers();return;}
      const step=side?2:1;
      for(let slot=0;slot<(views?.length??0);slot++){
        const view=views[slot],fighter=view.fighter,rig=view.driverRig;
        if(rig?.root.visible&&rig.root.parent===scene&&rig.root.userData.sculpt&&rig.skeleton){
          if(!drivers.has(rig))drivers.set(rig,driverRecord(rig));
          const driver=drivers.get(rig);
          if(driver.frame===frame)continue;
          driver.frame=frame;
          const state=driver.views[side]??=driverView(driver);
          const valid=continuous(state,fighter,rig.root.position,camera,frame,step,4);
          showDriver(driver,state,valid,MARK.driver+slot*MARK.step);
          continue;
        }
        const body=view.road?.body;
        if(!body||!view.group.visible)continue;
        if(!machines.has(body))machines.set(body,[]);
        const slots=machines.get(body);
        let state=slots[side];
        if(!state){
          state=slots[side]=record(body.skeleton);
          state.clip=new Matrix4();
          state.body=body;
          body.material.addEventListener('dispose',()=>state.texture.dispose());
        }
        const {shutter:u}=body.material.userData;
        if(continuous(state,fighter,view.motion,camera,frame,step,25)&&u){
          u.lastJoints.value=state.texture;
          u.lastProjection.value.copy(state.clip);
          u.shutterOpen.value=1;
        }
        pending.push(state);
      }
      for(const [rig,driver] of drivers){
        if(driver.frame>frame-step)continue;
        discard(driver);
        drivers.delete(rig);
      }
    },
    end(camera){
      for(const state of pending){
        const {body}=state,u=body.material.userData.shutter;
        if(u)u.shutterOpen.value=0;
        savePose(state,body.skeleton);
        state.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(body.matrixWorld);
      }
      pending.length=0;
      for(const driver of drivers.values())if(driver.frame===frame)saveDriver(driver,driver.views[side],camera);
    },
  };
}
