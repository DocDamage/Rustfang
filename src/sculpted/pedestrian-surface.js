// RFS1 material inputs for the shared gear-redesign lighting pass.
import { BackSide, DoubleSide, MeshLambertMaterial } from 'three';
import { inked } from '../render/ink/shared.js';
import { SCULPT_PAINT, RELIEF } from './light.js';

const finish = `
  metal=clamp(vSurface.x,0.,1.);
  rough=clamp(1.-vSurface.y,.17,.98);
  ao=clamp(sculptMap.z,.04,1.);
  float group=floor(vSurface.z+.5);
  if(group>.5) {
    ao*=clamp(vSurface.w,.12,1.);
    if(group<1.5) {
      rough=.46;
      vec3 axis=dFdx(vViewPosition)*dFdy(vMapUv.x)-dFdy(vViewPosition)*dFdx(vMapUv.x);
      vec3 tangent=(vec4(axis,0.)*viewMatrix).xyz;
      tangent*=inversesqrt(max(1.e-12,dot(tangent,tangent)));
      float strand=dot(tangent,normalize(V+L));
      scattered=base*direct*.085*ao*max(0.,dot(N,L))*pow(max(0.,1.-strand*strand),8.);
    } else if(group<2.5) {
      rough=.56;
      float wrap=clamp((dot(N,L)+.34)/1.34,0.,1.);
      scattered=vec3(1.,.49,.31)*base*direct*wrap*.065*ao;
    } else {
      rough=.21;
      coat=.22;
    }
  }
`;

const lens = `
  if (vSurface.z > 3.5) {
    rough=.26;
    coat=.2;
    scattered+=base*.8;
  }
`;

export function createLinearPedestrian({colour,relief,portrait,portraitFill,emissiveLenses,smokeFilm,
  silverHair,matteHair},ink,pose) {
  const material=new MeshLambertMaterial({map:colour,side:DoubleSide,shadowSide:BackSide});
  if(smokeFilm) Object.assign(material,{transparent:true,depthWrite:false,opacity:.34});
  material.onBeforeCompile=shader=>{
    const hook='// RF_FINISH';
    if(shader.fragmentShader.split(hook).length!==2)throw Error('Expected one gear material hook');
    Object.assign(shader.uniforms,{sculptRelief:{value:relief},sculptDepth:{value:1}});
    shader.vertexShader=shader.vertexShader.replace('void main() {',`
      attribute vec4 finish;
      varying vec4 vSurface;
      void main() {
        float code=floor(finish.w*255.+.5);
        vSurface=vec4(finish.xy,0.,1.);
        if(${portrait?'true':'false'} && finish.z==0.)
          vSurface.zw=vec2(floor(code/64.),mod(code,64.)/62.);
        ${emissiveLenses?'if (code==63. && finish.z==0.) vSurface.zw=vec2(4.,1.);':''}
    `);
    pose(shader);
    shader.fragmentShader=shader.fragmentShader
      .replace('void main() {',`uniform sampler2D sculptRelief;
        uniform float sculptDepth;
        varying vec4 vSurface;
        ${SCULPT_PAINT}
        void main() {`)
      .replace('#include <map_fragment>','diffuseColor *= sculptPaint(map, vMapUv);')
      .replace('#include <normal_fragment_maps>',RELIEF)
      .replace(hook,finish+(portraitFill?`
        if(group>1.5) {
          ao=max(ao,.82);
          if(group<2.5) {
            scattered+=base*.22;
          } else if(group<3.5) {
            rough=.76;
            coat=0.;
            direct*=.79;
            scattered+=base*.39;
          }
        }
      `:'')+(emissiveLenses?lens:'')+(silverHair?`
        if(group>.5 && group<1.5) {
          rough=.65;
          float silver=smoothstep(.12,.43,dot(base,vec3(.33)));
          scattered+=base*silver*.25;
        }
      `:'')+(matteHair?`
        if(group>.5 && group<1.5) {
          rough=.93;
        }
      `:'')+(smokeFilm?`
        rough=.31;
        coat=.62;
        diffuseColor.a=mix(.34,.79,pow(1.-abs(dot(N,V)),2.6));
      `:''));
  };
  material.customProgramCacheKey=()=>smokeFilm?'gear-smoke-film-v1':silverHair?'gear-silver-portrait-v1':
    matteHair?'gear-matte-hair-v1':
    emissiveLenses?'gear-lens-v1':portraitFill?'gear-portrait-fill-v1':
    portrait?'gear-portrait-v1':'gear-folk-v1';
  material.userData.dispose=()=>{
    for(const map of [colour,relief]) {map?.image?.close?.();map?.dispose();}
    material.dispose();
  };
  return inked(material,{...ink,line:0});
}
