import { BufferGeometry, Float32BufferAttribute, Points, PointsMaterial } from 'three';

// Evaluate ballistic spray from fixed-step contact samples. Bounded storage
// and no per-particle Three objects, even in a full race.
export function createSpray(scene){
  const geometry=new BufferGeometry(),count=32*128;
  const positions=new Float32BufferAttribute(new Float32Array(count*3),3);
  const colors=new Float32BufferAttribute(new Float32Array(count*3),3);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',colors);
  const mesh=new Points(geometry,new PointsMaterial({size:.096,vertexColors:true,
    transparent:true,opacity:.81,depthWrite:false}));
  mesh.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 drop=(gl_PointCoord-.5)*2.;
      float radius=dot(drop,drop);
      if(radius>1.)discard;
      diffuseColor.a*=1.-smoothstep(.58,1.,radius);
      outgoingLight+=vec3(.5,.38,.24)*max(0.,1.-length(drop+vec2(.32,.44))*4.);
      #include <opaque_fragment>`);
  };
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return world=>{
    let n=0;
    for(const s of world.sprays){
      const t=world.time-s.time,speed=Math.hypot(s.vx,s.vz),x=s.vx/speed,z=s.vz/speed;
      for(let i=0;i<128;i++){
        const side=i%2?1:-1,random=(i*.618+s.time*.23)%1,fan=(i*.31831+s.time*3.2)%1;
        const lift=Math.min(4.8,1.15+.136*speed+s.depth*.43)*(.2+.8*random);
        const y=.05+t*(lift-4.905*t);
        if(y<=0)continue;
        const across=side*(.84+t*(1.4+fan*3.5)),along=-1.35+t*(.23+(i%11)*.065)*speed;
        positions.setXYZ(n,s.x+z*across+x*along,s.y+y,s.z-x*across+z*along);
        const c=.44+.56*random;
        if(s.mud>.12&&i%9)colors.setXYZ(n,c*.22,c*.075,c*.019);
        else colors.setXYZ(n,c*.66,c*.84,c);
        n++;
      }
    }
    mesh.visible=n>0;
    geometry.setDrawRange(0,n);positions.needsUpdate=colors.needsUpdate=true;
  };
}
