import { DirectionalLight, Vector3 } from 'three';
import { LOOK } from '../config/look.js';

// Only the first light emits energy. The additional cameras supply nested visibility maps.
export function sunShadows(scene,sun){
  const lights=[sun,new DirectionalLight(0xffffff,0),new DirectionalLight(0xffffff,0)];
  const axis=new Vector3(),right=new Vector3(),up=new Vector3(),point=new Vector3();
  for(const l of lights)scene.add(l,l.target);
  return {
    configure(level){
      const extents=[[24,82,240],[32,120],[62],[]][level];
      for(const [i,l] of lights.entries()){
        const reach=extents[i],s=l.shadow;
        l.castShadow=Boolean(reach);
        const size=level===0 && i===0?LOOK.shadowSize:1024;
        if(s.map && (!reach||s.map.width!==size)){
          s.map.dispose();
          s.map=null;
        }
        if(!reach)continue;
        s.mapSize.set(size,size);
        s.normalBias=1.12*reach/size;
        s.bias=-.000045-.000001*reach;
        s.radius=1.2;
        Object.assign(s.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:680});
        s.camera.updateProjectionMatrix();
      }
    },
    follow(x,y,z,dir){
      axis.copy(dir).normalize();
      right.set(axis.z,0,-axis.x);
      if(right.lengthSq()<1e-6)right.set(1,0,0);
      right.normalize();
      up.crossVectors(axis,right);
      point.set(x,y,z);
      for(const l of lights){
        if(l!==sun && !l.castShadow)continue;
        const spacing=l.shadow.camera.right*2/l.shadow.mapSize.x;
        const snap=v=>Math.round(point.dot(v)/spacing)*spacing;
        l.target.position.copy(point).addScaledVector(right,snap(right)-point.dot(right))
          .addScaledVector(up,snap(up)-point.dot(up));
        l.position.copy(l.target.position).addScaledVector(axis,340);
      }
    },
  };
}
