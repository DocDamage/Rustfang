import { Matrix4, PerspectiveCamera, Plane, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { floorOf,waterAt } from '../physics/land.js';

export const reflectedScene = {
  mirrorImage:{value:null}, mirrorMatrix:{value:new Matrix4()}, mirrorLevel:{value:0},
  mirrorActive:{value:0},
};

// Pick one local water plane per view. Avoid a second scene pass far inland.
function nearest(land,eye) {
  if(!land)return -Infinity;
  for(const r of [0,8,24,48,85,140])for(let i=0;i<(r?12:1);i++){
    const x=eye.x+r*Math.cos(i*Math.PI/6),z=eye.z+r*Math.sin(i*Math.PI/6);
    const y=waterAt(land,x,z);
    if(Number.isFinite(y)&&y<eye.y-.07&&floorOf(land,x,z)<y)return y;
  }
  return -Infinity;
}

export function createReflection(renderer,scene,compact) {
  const camera=new PerspectiveCamera(),aim=new Vector3(),plane=new Plane(),clip=new Vector4(),q=new Vector4();
  const up=new Vector3(0,1,0),size=compact?384:768;
  let target;
  return (eye,land)=>{
    const u=reflectedScene;
    u.mirrorActive.value=0;
    const level=nearest(land,eye.position);
    if(!Number.isFinite(level))return;
    target??=new WebGLRenderTarget(size,Math.round(size*.625),{count:2});
    eye.updateMatrixWorld();
    camera.position.copy(eye.position);
    camera.position.y=2*level-eye.position.y;
    eye.getWorldDirection(aim);aim.y*=-1;
    camera.up.set(0,1,0).applyQuaternion(eye.quaternion);camera.up.y*=-1;
    camera.lookAt(aim.add(camera.position));
    camera.updateMatrixWorld();
    camera.layers.mask=eye.layers.mask;
    camera.near=eye.near;camera.far=eye.far;
    const projection=camera.projectionMatrix.copy(eye.projectionMatrix);
    u.mirrorMatrix.value.multiplyMatrices(projection,camera.matrixWorldInverse);
    // Oblique near plane cuts away submerged geometry and the underside of streets.
    plane.set(up,-level+.025).applyMatrix4(camera.matrixWorldInverse);
    clip.set(...plane.normal.toArray(),plane.constant);
    q.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(eye.projectionMatrixInverse);
    clip.multiplyScalar(2/clip.dot(q));
    const p=projection.elements;
    p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;
    camera.projectionMatrixInverse.copy(projection).invert();
    const old=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
    u.mirrorImage.value=null;
    u.mirrorActive.value=-1;
    try {
      renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
    } finally {
      renderer.setRenderTarget(old);
      renderer.shadowMap.autoUpdate=shadows;
      u.mirrorLevel.value=level;
      u.mirrorImage.value=target.textures[0];
      u.mirrorActive.value=1;
    }
  };
}
