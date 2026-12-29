import {GLSL3,Mesh,ShaderMaterial,WebGLRenderTarget} from 'three';
import {PAGE_VERTEX} from './page-shader.js';

// A quarter-resolution horizontal pass gives the lens continuous streaks, even around small moving bulbs.
const fragment=`
in vec2 vUv;
out vec4 halo;
uniform vec2 uUsed,uSize;
uniform sampler2D tColor;
vec3 peak(vec2 p){
  vec2 pad=.5/uSize;
  vec3 rgb=texture(tColor,clamp(p,pad,uUsed-pad)).rgb;
  return min(rgb,vec3(8.))*smoothstep(1.,2.76,max(rgb.r,max(rgb.g,rgb.b)));
}
void main(){
  vec2 p=vUv*uUsed;
  vec3 glow=vec3(0.);
  float sum=0.;
  vec2 offset=vec2(.94,1.)/uSize;
  for(int i=-8;i<=8;i++){
    float t=float(i);
    float w=exp(-abs(t)*.39);
    vec2 q=p+vec2(2.6*t/uSize.x,0.);
    glow+=w*(peak(q+offset)+peak(q-offset));
    sum+=2.*w;
  }
  halo=vec4(glow/sum*.125,1.);
}
`;

export function glarePass(geometry,uniforms,flat){
  const buffer=new WebGLRenderTarget(1,1,{depthBuffer:false});
  const material=new ShaderMaterial({glslVersion:GLSL3,vertexShader:PAGE_VERTEX,fragmentShader:fragment,
    uniforms:{uUsed:uniforms.uUsed,uSize:uniforms.uSize,tColor:uniforms.tColor},depthWrite:false,depthTest:false});
  const screen=new Mesh(geometry,material);
  screen.frustumCulled=false;
  return (renderer,w,h)=>{
    if(uniforms.uLevel.value>=3){
      uniforms.tGlare.value=null;
      return;
    }
    buffer.setSize(Math.max(1,Math.ceil(w/4)),Math.max(1,Math.ceil(h/4)));
    renderer.setRenderTarget(buffer);
    renderer.render(screen,flat);
    uniforms.tGlare.value=buffer.texture;
  };
}
