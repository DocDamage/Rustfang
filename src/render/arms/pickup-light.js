import {AdditiveBlending,DoubleSide,FrontSide,MeshBasicMaterial} from 'three';
import {inked} from '../ink/shared.js';

const top=`
varying vec3 beaconPoint;
varying float incidence;
`;

const ring=`
float r=length(beaconPoint.xz);
float fade=clamp(fwidth(r)*.63,.002,.16);
float theta=atan(beaconPoint.x,beaconPoint.z);
float notch=abs(fract(theta*1.27324+.5)-.5);
float band=1.-smoothstep(.03,.047+fade,abs(r-1.372));
float edge=1.-smoothstep(.006,.019+fade,abs(r-1.208));
float tick=step(.465,notch)*step(r,1.36);
float raised=max(max(band,edge*.62),tick);
float dim=smoothstep(.006,.068,notch);
diffuseColor.a=clamp((.19+raised)*dim,.0,1.);
outgoingLight*=.21+raised*1.35;
`;

const shaft=`
float height=beaconPoint.y;
float taper=pow(max(0.,incidence),1.64);
float glare=pow(taper,7.)*exp(-height*3.1);
float core=exp(-height*14.)*.67;
float scatter=(.23+core)*taper+.19*glare;
diffuseColor.a=scatter*(1.-smoothstep(.29,1.,height));
outgoingLight*=1.2+glare;
`;

// Keep tall pickups readable on approach. Fade the shaft before it crosses the chase camera.
export function beacon(beam){
  const mat=new MeshBasicMaterial({side:beam?FrontSide:DoubleSide,transparent:true,depthWrite:false,
    blending:AdditiveBlending});
  mat.onBeforeCompile=s=>{
    s.vertexShader=top+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beaconPoint=position;
      vec4 center=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      vec2 eye=cameraPosition.xz-center.xz;
      incidence=dot(normalize(position.xz),eye/max(length(eye),.00001));
    `);
    s.fragmentShader=top+s.fragmentShader.replace('#include <opaque_fragment>',
      (beam?shaft:ring)+'\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey=()=>beam?'pickup-beam':'pickup-ring';
  return inked(mat);
}
