import { SHARED } from './ink/shared.js';
import { BufferGeometry, Float32BufferAttribute, Points, PointsMaterial } from 'three';

// Evaluate ballistic spray from fixed-step contact samples. Bounded storage
// and no per-particle Three objects, even in a full race.
export function createSpray(scene){
  const geometry=new BufferGeometry(),count=32*128;
  const positions=new Float32BufferAttribute(new Float32Array(count*3),3);
  const colors=new Float32BufferAttribute(new Float32Array(count*3),3);
  const droplets=new Float32BufferAttribute(new Float32Array(count*3),3);
  geometry.setAttribute('droplet',droplets);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',colors);
  const mesh=new Points(geometry,new PointsMaterial({
    size:.11,vertexColors:true,transparent:true,opacity:.77,depthWrite:false,
  }));
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.grit=SHARED.inkNoise;
    shader.uniforms.tint=SHARED.inkSun;
    shader.vertexShader='attribute vec3 droplet; varying vec3 mist;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', 'mist=droplet;\n#include <project_vertex>').replace(
      'gl_PointSize = size;', 'gl_PointSize = size * droplet.x;');
    shader.fragmentShader='varying vec3 mist; uniform vec3 tint; uniform sampler2D grit;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 drop=(gl_PointCoord-.5)*2.;
      float spray=step(.9,mist.x);
      vec2 q=vec2(drop.x-drop.y*(mist.y-.5),drop.y);
      q.x*=mix(1.85,1.,spray);
      float density=texture2D(grit,q*.115+mist.y).a;
      float radius=dot(q,q)+.45*(density-.5);
      if(radius>1.)discard;
      float attenuation=mix(.83,.13,spray)*mist.z;
      diffuseColor.a*=(1.-smoothstep(.03,1.,radius))*attenuation;
      outgoingLight*=(.31+.69*tint)*(.6+.84*density);
      #include <opaque_fragment>`);
  };
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return world=>{
    let n=0;
    for(const s of world.sprays){
      const t=world.time-s.time,speed=Math.max(.001,Math.hypot(s.vx,s.vz)),x=s.vx/speed,z=s.vz/speed;
      for(let i=0;i<128&&n<count;i++){
        const side=i%2?1:-1,random=(i*.618+s.time*.23)%1,fan=(i*.31831+s.time*3.2)%1;
        const lift=Math.min(4.8,1.15+.136*speed+s.depth*.43)*(.2+.8*random);
        const y=.05+t*(lift-4.905*t);
        if(y<=0)continue;
        const across=side*(.84+t*(1.4+fan*3.5)),along=-1.35+t*(.23+(i%11)*.065)*speed;
        positions.setXYZ(n,s.x+z*across+x*along,s.y+y,s.z-x*across+z*along);
        const c=.49+.51*random;
        droplets.setXYZ(n,i%5 ? .14+.57*fan : 2.2+t*5.8,fan,Math.max(0,1-t*.83));
        if(s.mud>.12)colors.setXYZ(n,c*.131,c*.068,c*.034);
        else colors.setXYZ(n,c*.66,c*.84,c);
        n++;
      }
    }
    mesh.visible=n>0;
    geometry.setDrawRange(0,n);positions.needsUpdate=colors.needsUpdate=droplets.needsUpdate=true;
  };
}
