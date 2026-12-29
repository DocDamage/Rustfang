import {rigidVertex} from '../rigid-shader.js';
// Lamps and embers: unshaded, unless they have been knocked out.
import { MeshBasicMaterial } from 'three';
import { inked } from '../ink/shared.js';
import { SMEAR_TOP } from './wound-shader.js';

// Project each fluted lens into its own local frame so its reflector follows the folding panel.
const varyings=`
flat varying float vOut;
flat varying float lensKind;
varying vec2 lens;
varying vec3 lensNormal;
`;
const lenses=`
#include <color_fragment>
float daylight=smoothstep(.06,.37,inkSun.g);
float rad=length(lens);
float incidence=abs(dot(normalize(lensNormal),normalize(vec3(.21,.16,1.))));
float edgeFalloff=1.-smoothstep(.83,1.04,rad);
float grid=sin(lens.x*48.)*sin(lens.y*42.);
float fade=1.-smoothstep(.015,.127,length(fwidth(lens)));
float heat=1.8;
if(lensKind==1.){
  float reflector=pow(abs(sin(rad*17.)),3.)*.24;
  float hotspot=exp(-dot(lens,lens)*6.4);
  float filament=exp(-abs(lens.y+.1)*24.)*smoothstep(.38,.77,1.-abs(lens.x));
  float ribs=.19*grid*fade+.13*sin(lens.x*38.)*fade;
  heat=(.078+edgeFalloff*(.39+reflector+ribs+2.72*hotspot+4.1*filament));
  heat*=mix(.59,1.,incidence)*(1.54-daylight*.73);
}else if(lensKind==2.||lensKind==3.){
  vec2 cell=abs(fract((lens+1.)*vec2(4.,2.))-.5);
  float diode=1.-smoothstep(.13,.43,length(cell));
  float glow=(.45+.73*mix(.56,diode,fade))*(.66+.34*incidence);
  heat=glow*(2.56-daylight*.83);
}else if(lensKind==4.){
  heat=1.26+.82*incidence+.38*grid*fade;
}else if(lensKind==5.){
  heat=1.5+2.5*exp(-rad*rad*3.);
}
vec3 shine=diffuseColor.rgb*heat+vec3(.078,.085,.094)*pow(incidence,26.);
diffuseColor.rgb=mix(shine,vec3(.012,.01,.018),vOut);
`;

/** `marks` says which lamps of each part are gone. The first of a part's lamps sits on its own left. */
export function createLampMaterial(marks, ink) {
  const material = new MeshBasicMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.marks = { value: marks };
    shader.vertexShader = (SMEAR_TOP+varyings+'attribute vec3 skin; attribute vec2 finish;\n'+shader.vertexShader)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        lensKind=finish.x;
        lens=skin.xy;
        #ifdef USE_SKINNING
          lensNormal=normalMatrix*mat3(rigidJoint)*normal;
        #else
          lensNormal=normalMatrix*normal;
        #endif
        float gone = texelFetch(marks, ivec2(int(skinIndex.x), 2), 0).x;
        vOut = mod(floor(gone / (position.x > 0.0 ? 1.0 : 2.0)), 2.0);
        transformed.z -= vOut * 0.06;`);
    shader.vertexShader=rigidVertex(shader.vertexShader);
    shader.fragmentShader = varyings+'uniform vec3 inkSun;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',lenses);
  };
  material.customProgramCacheKey = () => 'lamp';
  return inked(material, ink);
}
