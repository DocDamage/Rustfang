// Apply a tightly bounded park finish to the orthophoto. Preserve the real paths and tree shade beneath it.
import { CanvasTexture,LinearFilter } from 'three';
import { greenPaths } from '../../stages/elm-city/green.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
export function greenFinish(material,area,park){
  if(!park||typeof document==='undefined')return;
  const {x,z,w,l}=area;
  if(x+w< -1160||x> -780||z+l< -115||z>260)return;
  const canvas=document.createElement('canvas');
  canvas.width=w*2;canvas.height=l*2;
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,-2*x,-2*z);
  c.beginPath();
  for(const ring of park.outer){
    c.moveTo(...ring[0]);
    for(const p of ring.slice(1))c.lineTo(...p);
    c.closePath();
  }
  c.clip();
  c.fillStyle='#ff0000';c.fillRect(x,z,w,l);
  for(const [width,color] of [[3.9,'#0000ff'],[3.1,'#00ff00']]){
    c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.beginPath();
    for(const path of greenPaths){
      c.moveTo(...path[0]);
      for(const p of path.slice(1))c.lineTo(...p);
    }
    c.stroke();
  }
  c.fillStyle='#00ff00';
  for(const [u,v,a,width,depth] of [[-1030,186,.491,23,12],[-978,90,.5,18,13],[-930,6,.528,18,12]]){
    c.save();c.translate(u,v);c.rotate(a);c.fillRect(1,-width*.5,depth,width);c.restore();
  }
  c.beginPath();c.arc(park.x,park.z,12.2,0,2*Math.PI);c.fillStyle='#00ff00';c.fill();
  const mask=new CanvasTexture(canvas);
  mask.flipY=false;mask.magFilter=LinearFilter;
  material.addEventListener('dispose',()=>mask.dispose());
  material.customProgramCacheKey=()=>'green-lawn';
  material.onBeforeCompile=shader=>{
    shader.uniforms.parkMask={value:mask};
    shader.fragmentShader='uniform sampler2D parkMask;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec3 park=texture2D(parkMask,vMapUv).rgb;
        float tone=dot(diffuseColor.rgb,vec3(.25,.65,.1));
        vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        float grain=texture2D(inkNoise,pos*.093).a;
        float value=.56+smoothstep(.011,.126,tone)*.72+.12*(grain-.5);
        vec3 grass=mix(vec3(.112,.214,.074),vec3(.179,.257,.078),smoothstep(.32,.66,grain));
        vec3 paving=vec3(.44,.34,.26)*(.89+grain*.24);
        diffuseColor.rgb=mix(diffuseColor.rgb,grass*value,park.r*.78);
        diffuseColor.rgb=mix(diffuseColor.rgb,paving,park.g*.83);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.126,.089),park.b*.85);`);
  };
}
export function memorialMesh({x,y,z},detail){
  const q=createMeshBuilder(),stone=0xdbd9c8,dark=0x373f42,steel=0xb1b4ad;
  const point=(a,r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r];
  const drum=(r,R,lo,hi,color,n=24)=>{
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      q.quad([point(a,r,lo),point(a,R,hi),point(b,R,hi),point(b,r,lo)],color);
    }
  };
  for(const [r,h] of [[4.7,0],[4.3,.17],[3.9,.34]]){
    drum(r,r,h===0?-.5:h,h+.17,steel);drum(r,r-.4,h+.17,h+.17,stone);
  }
  drum(3.5,3,.51,.81,stone);drum(3,3,.81,1.85,stone,12);
  drum(3,1.6,1.85,2,stone,12);drum(1.6,1.6,2,5,stone);drum(1.6,.56,5,5.36,stone);
  drum(.56,.23,5.36,6.13,steel);drum(.23,.1,6.13,37,stone,12);drum(.24,.04,37,37.4,0xc19e50);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6+.023,b=(j+1)*Math.PI/6-.023;
    q.quad([point(a,3.03,.94),point(a,3.03,1.74),point(b,3.03,1.74),point(b,3.03,.94)],dark);
  }
  if(detail){
    for(const h of [.14,.87])drum(5.5,5.5,h,h+.05,dark,72);
    for(let i=0;i<144;i++){
      const a=i*Math.PI/72;
      drumPost(a);
    }
  }
  function drumPost(a){
    const b=a+.009;
    q.quad([point(a,5.5,-.1),point(a,5.5,.99),point(b,5.5,.99),point(b,5.5,-.1)],dark);
  }
  const flag=(u,v)=>[x+9*u,y+36.5-4.74*v-u*.9+.18*Math.sin(u*8+v),z+u*1.6+Math.sin(u*12)*u*.87];
  for(let j=0;j<13;j++)for(let i=0;i<30;i++){
    const a=i/30,b=(i+1)/30,v=j/13,V=(j+1)/13;
    const blue=j<7&&i<12;
    q.quad([flag(a,v),flag(b,v),flag(b,V),flag(a,V)],blue?0x284a7a:j%2?0xfaf0de:0xba3443);
  }
  if(detail)for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
    const u=(1+i*2+j%2)/30,v=(j+1)*7/130;
    q.quad([flag(u-.009,v),flag(u,v-.016),flag(u+.009,v),flag(u,v+.016)].map(([a,b,c])=>[a,b,c+.025]),stone);
  }
  return q.build();
}
