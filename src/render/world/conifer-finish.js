import {DoubleSide,MeshDepthMaterial,MeshLambertMaterial,RGBADepthPacking} from 'three';
import {inked,SHARED} from '../ink/shared.js';
import {leafTransmission} from '../subsurface.js';
import {needles} from './needles.js';

// Bend the shadow caster and the visible crown by the same amount, in rest space.
const vertex=`
#include <begin_vertex>
pineUV=uv;
vec2 origin=instanceMatrix[3].xz;
float high=clamp(position.y,0.,1.);
vec2 wind=origin*.004+vec2(-.011,.007)*inkTime;
vec2 wave=textureLod(inkNoise,wind,0.).rg-.5;
float phase=dot(origin,vec2(.153,.37));
float sway=sin(inkTime*1.65+phase+high*3.);
vec2 stem=vec2(sin(phase),cos(1.71*phase));
float gust=.09*sway+.035*sin(inkTime*3.03+phase+high*7.);
float lever=min(1.,length(position.xz));
transformed.xz+=high*high*(.14*stem+.21*wave+gust*vec2(.53,.17));
if(uv.x>=0. && uv.x<.5){
  float bend=sin(phase*2.+high*9.)*.23+.19*cos(phase+high*6.);
  float radius=1.+.11*sin(phase+high*15.)+.045*cos(phase*2.+high*5.);
  transformed.xz+=lever*((radius-1.)*position.xz+bend*vec2(-position.z,position.x));
  float offset=phase+floor(34.*position.y);
  transformed.y+=lever*(.019*sin(phase+high*7.)+.006*gust+.003*sin(inkTime*2.+offset));
}
`;

const surface=`
vec4 spray=vec4(0.,0.,1.,1.);
if(pineUV.x>=0.){
  spray=texture2D(needleMap,pineUV);
  if(spray.a<.34)discard;
}
`;
const finish=surface+`
if(pineUV.x>=0.){
  float leaf=1.-spray.b;
  if(pineUV.x>.5){
    float edge=abs(pineUV.x-.75)*4.;
    base*=.42+.29*pineUV.y+.43*edge;
  }
  vec3 detail=texture2D(inkNoise,plane*.21).rgb;
  float growth=spray.g*spray.r;
  base*=.37+.79*spray.r+.28*growth+.17*detail.g;
  base=mix(base,vec3(.066,.039,.018),spray.b);
  base*=.79+.31*detail.r;
  rough=.71-.16*climate.y;
  N=normalize(N*.27+vec3(0.,.54,0.)+(detail-.5)*1.03);
  N.y=mix(N.y,abs(N.y),.48);
  N=normalize(N+V*max(.26,.32-dot(N,V)));
  float thickness=1.42-.73*growth+.32*detail.b;
  scattered=leaf*transmitLeaf(normalize(N*.51+.79*V),V,L,base,thickness)*direct;
  ao*=.59+.29*spray.r+.11*growth;
}else{
  vec2 grain=vec2(P.x+P.z*.54,P.y)*vec2(.83,.045);
  vec4 knots=texture2D(inkNoise,vec2(P.x+P.z,P.y)*.091);
  vec4 flake=texture2D(inkNoise,grain+.081*knots.rg);
  float split=smoothstep(.44,.62,abs(flake.a-.43)+.38*flake.r);
  base*=(.57+.48*flake.b+.65*knots.a)*(1.-.64*split);
  base=mix(base,vec3(.126,.157,.079),.55*smoothstep(.63,.74,knots.g+.09*flake.b));
  N=normalize(N+.44*(flake.rgb-.5)-.23*split*vec3(.9,0.,.4));
  rough=.93-.22*climate.y;
}
`;

function patch(s,depth){
  const io='varying vec2 pineUV;\n';
  s.uniforms.needleMap={value:needles()};
  s.uniforms.inkTime=SHARED.inkTime;
  s.uniforms.inkNoise=SHARED.inkNoise;
  s.vertexShader=io+'uniform float inkTime; uniform sampler2D inkNoise;\n'+
    s.vertexShader.replace('#include <begin_vertex>',vertex);
  s.fragmentShader=io+'uniform sampler2D needleMap;\n'+(depth?
    s.fragmentShader.replace('#include <alphatest_fragment>',surface):
    leafTransmission+s.fragmentShader.replace('// RF_FINISH',finish));
}
const pine=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
pine.defines={...pine.defines,RF_SCATTER:1};
pine.onBeforeCompile=s=>patch(s,false);
pine.customProgramCacheKey=()=> 'conifer';
export const crown=inked(pine);
export const crownDepth=new MeshDepthMaterial({depthPacking:RGBADepthPacking,side:DoubleSide});
crownDepth.onBeforeCompile=s=>patch(s,true);
crownDepth.customProgramCacheKey=()=> 'conifer-depth';
