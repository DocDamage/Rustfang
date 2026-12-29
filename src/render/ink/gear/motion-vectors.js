import {DataTexture,FloatType,Matrix4,NearestFilter,Quaternion,RGBAFormat,Vector3} from 'three';

const histories=new WeakMap();
const vertex=`
uniform highp sampler2D lastJoints;
uniform mat4 lastProjection;
uniform float shutterOpen;
varying vec2 velocity;
`;
const project=`
#include <project_vertex>
velocity=vec2(0.);
#ifdef USE_SKINNING
if(shutterOpen>0. && gl_Position.w>.05){
  int row=int(skinIndex.x);
  mat4 joint=mat4(texelFetch(lastJoints,ivec2(0,row),0),texelFetch(lastJoints,ivec2(1,row),0),
                  texelFetch(lastJoints,ivec2(2,row),0),texelFetch(lastJoints,ivec2(3,row),0));
  vec4 old=lastProjection*joint*vec4(vRest,1.);
  if(old.w>.05){
    vec2 travel=gl_Position.xy/gl_Position.w-old.xy/old.w;
    if(dot(travel,travel)<.17)velocity=clamp(travel*3.4*shutterOpen,-.495,.495);
  }
}
#endif
`;

export function motionMaterial(material,shader){
  const u=material.userData.shutter??={
    lastJoints:{value:null},lastProjection:{value:new Matrix4()},shutterOpen:{value:0},
  };
  Object.assign(shader.uniforms,u);
  shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',project);
  shader.fragmentShader='varying vec2 velocity;\n'+shader.fragmentShader.replace(
    '#include <fog_fragment>','motion+=velocity;\n#include <fog_fragment>');
}

function record(body){
  const size=body.skeleton.bones.length;
  const texture=new DataTexture(new Float32Array(16*size),4,size,RGBAFormat,FloatType);
  texture.minFilter=texture.magFilter=NearestFilter;
  body.material.addEventListener('dispose',()=>texture.dispose());
  return {texture,clip:new Matrix4(),eye:new Vector3(),rotation:new Quaternion(),center:new Vector3(),frame:-1};
}

export function motionHistory(){
  const frames=[0,0,0],pending=[];
  return {
    begin(machines,camera,panel,enabled){
      const side=panel?.split?(panel.x?2:1):0;
      const frame=++frames[side];
      pending.length=0;
      if(!enabled||panel&&!panel.split)return;
      for(const view of machines??[]){
        const body=view.road?.body;
        if(!body||!view.group.visible)continue;
        if(!histories.has(body))histories.set(body,[]);
        const state=histories.get(body)[side]??=record(body);
        const c=view.motion;
        const u=body.material.userData.shutter;
        const valid=state.frame===frame-1 && state.fighter===view.fighter && state.camera===camera &&
          state.eye.distanceToSquared(camera.position)<36 && state.rotation.angleTo(camera.quaternion)<.31 &&
          state.center.distanceToSquared(c)<25 && Math.abs(state.zoom-camera.fov)<7;
        if(u&&valid){
          u.lastJoints.value=state.texture;
          u.lastProjection.value.copy(state.clip);
          u.shutterOpen.value=1;
        }
        state.frame=frame;
        state.fighter=view.fighter;
        state.camera=camera;
        state.zoom=camera.fov;
        state.center.copy(c);
        state.eye.copy(camera.position);
        state.rotation.copy(camera.quaternion);
        pending.push({body,state});
      }
    },
    end(camera){
      for(const {body,state} of pending){
        const u=body.material.userData.shutter;
        if(u)u.shutterOpen.value=0;
        const data=state.texture.image.data;
        data.set(body.skeleton.boneMatrices.subarray(0,data.length));
        state.texture.needsUpdate=true;
        state.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(body.matrixWorld);
      }
      pending.length=0;
    },
  };
}
