import {skinScatter} from '../render/subsurface.js';
import { MeshLambertMaterial } from 'three';
import {bellowsFinish} from './bellows.js';
import { inked } from '../render/ink/shared.js';

// The look and blink morphs move the eye surface with the underlying skin.
const eyes=`
  vec2 q=irisAt;
  float aperture=abs(q.y+.09*q.x*q.x)*1.39+.88*q.x*q.x;
  float open=1.-smoothstep(.61,.89,aperture);
  float iris=length(q*vec2(2.37,1.19));
  vec3 radial=vec3(.045,.026,.012)*(.54+1.43*pore.r);
  radial*=smoothstep(.24,.37,iris);
  radial+=smoothstep(.87,.98,pore.b)*.09;
  vec3 eye=mix(radial,vec3(.31,.26,.21),smoothstep(.58,.78,iris));
  float blink=1.-smoothstep(.015,.19,length((q-vec2(-.103,.24))*vec2(2.,1.)));
  eye+=blink*vec3(1.37,1.45,1.51);
  skin*=1.-open;
  base=mix(base,eye,open);
  rough=mix(rough,.18,open);
  coat=max(coat,.67*open);
  base*=1.-.34*(1.-smoothstep(.75,1.53,aperture))*(1.-open);
`;

// Bind-space position keeps pores and fibres fixed while a weighted mesh bends.
const finish=`
float skin=(kind==1.||kind==2.)?1.:0.;
vec4 pore=texture2D(inkNoise,plane*5.62);
float texel=max(length(dFdx(plane)),length(dFdy(plane)));
float visible=1.-smoothstep(.0009,.006,texel);
float wet=room?0.:climate.y;
float thread=sin(plane.x*3310.)*sin(plane.y*3510.);
float grain=mix(thread,pore.b-.5,.53)*visible;
#if defined(USE_MAP) && !defined(RF_FACE_ATLAS)
  // Suppress heavy crosshatching at close range while keeping large garment panels and facial features.
  vec3 avg=textureLod(map,vMapUv,2.65).rgb;
  vec3 blurred=textureLod(map,vMapUv,3.64).rgb;
  float ink=clamp(dot(avg-base,vec3(.93,1.75,.36)),0.,1.);
  float soften=kind==1.? .63 : kind==7.? .16 : .74;
  base=mix(base,avg*.72+blurred*.28,soften*(.56+.43*ink));
  base=mix(base,vec3(dot(base,vec3(.24,.68,.08))),.126);
#endif
float value=dot(base,vec3(.25,.63,.12));
float spec=smoothstep(.47,.74,value);
rough=.84-.16*spec-.21*wet+grain*.047;
coat=.13*wet;
ao*=.89+.11*fleck.g;
if(skin>.5){
  base*=1.+(pore.a-.5)*.12;
  rough=.53-.12*wet+grain*.11;
  coat=.043+.18*wet;
  #ifdef RF_FACE_ATLAS
    rough=.694+.08*grain-.16*wet;
    coat=.012+.11*wet;
  #endif
  if(kind==1. && abs(irisAt.x)<1.39 && abs(irisAt.y)<1.8){
    ${eyes}
  }
}else if(kind==3.){
  float strand=texture2D(inkNoise,plane*vec2(5.73,.217)).b;
  base*=.79+.36*strand;
  rough=.44+.17*strand-.17*wet;
  vec3 axis=normalize(dFdy(P)+vec3(.0001));
  float highlight=1.-abs(dot(axis,normalize(V+L)));
  #if defined(RF_WAKE) || defined(RF_CRYPT) || defined(RF_KITE)
    #define RF_MATTE_HAIR
  #elif defined(RF_LACQUER) || defined(RF_BARRAGE) || defined(RF_JET) || defined(RF_GRADE)
    #define RF_MATTE_HAIR
  #endif
  #ifdef RF_MATTE_HAIR
    rough=.79+.09*strand-.17*wet;
  #else
    totalEmissiveRadiance+=direct*pow(highlight,12.)*(.012+.038*strand);
  #endif
}else if(kind==4.){
  metal=.89;
  rough=.31+.15*fleck.g+grain*.096;
  surfaceReflect=.36;
}else if(kind==5.){
  base*=.74+.35*pore.g;
  rough=.53+grain*.19-.21*wet;
  coat=.12+wet*.31;
}else if(kind==6.){
  rough=.118;
  coat=.97;
  surfaceReflect=.6;
}else if(kind==7.||kind==8.){
  coat=kind==7. ? .48 : .17;
  rough=kind==7. ? .31 : .45;
  #if defined(RF_LACQUER) || defined(RF_BARRAGE) || defined(RF_DELAY)
    rough=kind==7. ? .41 : .58;
    coat=kind==7. ? .19 : .082;
  #endif
  #ifdef RF_DELAY
    if(kind==7.){
      rough=.70;
      coat=.035;
    }
  #endif
}else{
  base*=.91+grain*.154+.087*fleck.b;
  float sheen=pow(1.-abs(dot(N,V)),4.);
  totalEmissiveRadiance+=direct*base*sheen*.051;
}
#ifdef RF_BELLOWS
if(kind==9.||kind==13.)skin=1.;
${bellowsFinish}
#endif
#ifdef RF_BARRAGE
  if(skin>.5){
    float throat=smoothstep(1.367,1.420,unposed.y)*(1.-smoothstep(1.462,1.518,unposed.y));
    throat*=smoothstep(-.057,.055,unposed.z);
    totalEmissiveRadiance+=base*throat*.069;
  }
#endif
#ifdef RF_WAKE
  if(kind==1.){
    float eye=1.-smoothstep(.009,.024,abs(unposed.y-2.018));
    eye*=1.-smoothstep(.013,.030,abs(abs(unposed.x)-.035));
    eye*=smoothstep(.055,.087,unposed.z);
    base*=1.+.28*eye;
    N=normalize(mix(N,V,.12*eye));
  }
  if(kind==8.){
    rough=.72-.14*wet;
    coat=.026+.09*wet;
  }
#endif
#ifdef RF_CRYPT
  if(kind==1.){
    float neck=smoothstep(1.60,1.68,unposed.y)*(1.-smoothstep(1.77,1.83,unposed.y));
    float mane=smoothstep(2.018,2.065,unposed.y);
    float matte=max(neck,mane);
    rough=mix(rough,.84,matte);
    coat*=1.-.61*matte;
  }else if(kind==8.){
    rough=.67-.11*wet;
    coat=.031+.08*wet;
  }
#endif
#ifdef RF_KITE
  if(kind==0.||kind==5.){
    rough=max(rough,.84-.17*wet);
    coat*=.37;
  }else if(kind==2.){
    rough=max(rough,.79-.11*wet);
    coat*=.45;
  }else if(kind==6.){
    rough=.27+.03*grain;
    coat=.62;
    surfaceReflect=.37;
  }else if(kind==7.){
    float iris=1.-smoothstep(.013,.028,abs(unposed.y-1.922));
    base*=1.+.16*iris;
  }else if(kind==8.){
    rough=.65-.09*wet;
    coat=.024+.068*wet;
  }
#endif
#ifdef RF_JET
  if(kind==12.){
    float edge=pow(1.-abs(dot(N,V)),2.5);
    rough=.81;
    coat=.013;
    totalEmissiveRadiance+=base*(.16+.23*edge)*(.83+.19*pore.b);
    base*=.98+.17*edge;
  }else if(kind==0.||kind==5.){
    rough=max(rough,.81-.14*wet);
    coat*=.46;
  }else if(kind==7.){
    rough=.45-.13*wet;
    coat=.15+.17*wet;
  }
#endif
#ifdef RF_GRADE
  if(skin>.5){
    skin*=.31;
    rough=max(rough,.81-.17*wet);
    coat=.012+.074*wet;
    float seam=smoothstep(.097,.233,base.r-base.b)*smoothstep(.23,.53,base.r);
    totalEmissiveRadiance+=base*seam*.071;
  }else if(kind==4.){
    rough=max(.50,rough);
    surfaceReflect=.22;
  }else if(kind==7.){
    rough=.52;
    coat=.082;
    float eyed=smoothstep(1.584,1.598,unposed.y)*(1.-smoothstep(1.619,1.631,unposed.y));
    totalEmissiveRadiance+=base*eyed*(.193+.14*base.g);
  }
#endif
vec3 deltaN=fwidth(N);
float curvature=clamp(.023*length(deltaN)/max(.00001,length(fwidth(P))),0.,1.);
if(skin>0.){
  // An inset nose or lip can be thin locally while still occluded by the rest of the head.
  float path=tissueMM+((kind==1.||kind==9.)?24.:0.);
  scattered=direct*skin*diffuseSkin(N,V,L,base,path,curvature);
}
vec3 tangent=normalize(cross(N,abs(N.y)<.92?vec3(0.,1.,0.):vec3(0.,0.,1.)));
N=normalize(N+visible*((pore.r-.5)*tangent+(pore.g-.5)*cross(N,tangent))*.095);
`;

export function driverMaterial(options,regions=false){
  const m=new MeshLambertMaterial(options);
  if(regions)m.defines={...m.defines,RF_SCATTER:1};
  m.onBeforeCompile=s=>{
    const io='varying float tissueMM; varying vec3 unposed; flat varying float kind; varying vec2 irisAt;\n';
    const attributes='attribute float opticalDepth; attribute float finishKind; attribute vec2 orbital;\n';
    s.vertexShader=io+(regions?attributes:'')+
      s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>\nunposed=position;
          tissueMM=${regions?'opticalDepth*.25':'63.75'};
          kind=${regions?'finishKind':'0.'};irisAt=${regions?'orbital':'vec2(8.)'};`);
    s.fragmentShader=io+skinScatter+`
      #define INK_SPOT unposed
      #define INK_FACE cross(dFdx(unposed),dFdy(unposed))
    `+s.fragmentShader.replace('// RF_FINISH',finish);
  };
  m.customProgramCacheKey=()=>regions?'driver-atlas':'driver-cloth';
  return inked(m);
}
