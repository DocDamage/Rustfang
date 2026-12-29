import {leafTransmission} from '../subsurface.js';
import {DoubleSide, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking} from 'three';
import {inked, SHARED} from '../ink/shared.js';
import {leafAtlas} from './leaf-atlas.js';

const sway=`
#include <begin_vertex>
float canopy=0.;
#ifdef USE_COLOR
  canopy=smoothstep(.0,.065,color.g-color.b)*smoothstep(.0,.034,color.g-color.r*.86);
#endif
float gust=sin(inkTime*1.17+position.x*.65+position.z*.44);
if(uv.x<-.5)canopy=1.;
sprig=uv.x< -2.5?vec2(3.):uv.x<-.5?uv+2.:vec2(4.);
float yieldFactor=sprig.x<1.?fract(sprig.y*2.):1.;
transformed.xz+=vec2(.083,.047)*gust*canopy*yieldFactor;
leafCover=canopy;
`;

const cutout=`
vec4 spray=vec4(1.);
if(sprig.x<1.){
  spray=texture2D(sprays,sprig);
  if(spray.a<.29)discard;
}
`;

const scatter=cutout+`
float leaf=leafCover;
if(sprig.x<1.){
  leaf=1.-spray.b;
  base*=.42+.89*spray.r+.19*spray.g;
  base=mix(base,vec3(.055,.036,.022),spray.b);
}
if(leaf>.02){
  vec3 detail=texture2D(inkNoise,plane*.44).rgb;
  if(sprig.x==3. && detail.b<.39)discard;
  float veins=smoothstep(.33,.7,detail.b);
  base*=mix(1.,.48+.46*veins+.17*fleck.a,leaf);
  rough=.69;
  N=normalize(N+(detail-.5)*leaf*.71+vec3(0.,.24,0.));
  N=normalize(N+V*max(0.,.29-dot(N,V)));
  float density=.48+.55*veins+.32*spray.g;
  scattered=transmitLeaf(N,V,L,base,density)*leaf*direct;
  ao*=mix(1.,.64+.24*veins+.08*N.y,leaf);
}else if(sprig.x>3.){
  vec3 bark=texture2D(inkNoise,plane*vec2(1.63,.094)).rgb;
  base*=.48+bark.b*.65+bark.r*.41;
  rough=.88;
  N=normalize(N+(bark-.5)*.21);
}
`;

function patch(shader,depth){
  shader.uniforms.inkTime=SHARED.inkTime;
  shader.uniforms.sprays={value:leafAtlas()};
  const io='varying float leafCover; varying vec2 sprig;\n';
  shader.vertexShader='uniform float inkTime; '+io+shader.vertexShader.replace('#include <begin_vertex>',sway);
  const code=depth?shader.fragmentShader.replace('#include <alphatest_fragment>',cutout):
    shader.fragmentShader.replace('// RF_FINISH',scatter);
  shader.fragmentShader='uniform sampler2D sprays; '+io+(depth?'':leafTransmission)+code;
}
const m=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
m.defines={...m.defines,RF_SCATTER:1};
m.onBeforeCompile=s=>patch(s,false);
m.customProgramCacheKey=()=> 'foliage';
export const foliage=inked(m);
export const leafDepth=new MeshDepthMaterial({depthPacking:RGBADepthPacking,side:DoubleSide});
leafDepth.onBeforeCompile=s=>patch(s,true);
leafDepth.customProgramCacheKey=()=> 'leaf-depth';
