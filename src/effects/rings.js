// Pressure fronts and short-lived ignition flares. Both stay depth tested.
import {AdditiveBlending,DoubleSide,Mesh,MeshBasicMaterial,PlaneGeometry,Vector3} from 'three';
import {EFFECTS} from '../config/effects.js';
import {MARK} from '../config/ink.js';
import {inked} from '../render/ink/shared.js';

const normal=new Vector3(),forward=new Vector3(0,0,1);
const shell=new PlaneGeometry(2,2);

function impulse(front){
  const material=new MeshBasicMaterial({transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending});
  material.forceSinglePass=true;
  material.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 local;\n'+s.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlocal=position.xy;');
    s.fragmentShader='varying vec2 local; uniform sampler2D inkNoise;\n'+s.fragmentShader.replace(
      '#include <opaque_fragment>',`
      float radius=length(local);
      float dust=texture2D(inkNoise,local*.13).a;
      ${front?`
        float d=radius-.81+dust*.052;
        diffuseColor.a*=dust*exp(-183.*d*d);
      `:`
        float core=exp(-29.*radius*radius);
        float flare=exp(-abs(local.y)*57.-abs(local.x)*3.5);
        diffuseColor.a*=max(core,flare*.49)*(1.-smoothstep(.45,1.,radius));
        outgoingLight+=vec3(1.,.82,.54)*core*2.8;
      `}
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>front?'pressure':'ignition';
  const mesh=new Mesh(shell,inked(material,{mark:MARK.effects}));
  mesh.visible=false;
  mesh.renderOrder=2;
  return {mesh,life:0,span:1,size:1,front};
}

export function createRings(scene){
  const fronts=Array.from({length:EFFECTS.rings},()=>impulse(true));
  const flashes=Array.from({length:EFFECTS.stars},()=>impulse(false));
  const all=[...fronts,...flashes];
  scene.add(...all.map(i=>i.mesh));
  let nextFront=0,nextFlash=0;
  function show(item,x,y,z,size,span,hex){
    Object.assign(item,{life:span,span,size});
    item.mesh.visible=true;
    item.mesh.position.set(x,y,z);
    item.mesh.material.color.setHex(hex);
  }
  return {
    ring(x,y,z,nx,ny,nz,size,span,hex){
      const item=fronts[nextFront++%fronts.length];
      show(item,x+nx*.08,y+ny*.08,z+nz*.08,size,span,hex);
      item.mesh.quaternion.setFromUnitVectors(forward,normal.set(nx,ny,nz).normalize());
    },
    star(x,y,z,size,span,hex){
      show(flashes[nextFlash++%flashes.length],x,y,z,Math.min(4.3,size),span,hex);
    },
    update(dt,camera){
      for(const item of all){
        if(item.life<=0)continue;
        item.life-=dt;
        const k=Math.max(0,item.life/item.span),{mesh}=item;
        mesh.visible=k>0;
        mesh.material.opacity=item.front ? .28*k : k*k;
        if(!item.front)mesh.quaternion.copy(camera.quaternion);
        mesh.scale.setScalar(item.size*(item.front?1.14-.95*k*k:.42+.36*k));
      }
    },
  };
}
