import { DoubleSide, MeshBasicMaterial } from 'three';
import { inked } from '../render/ink/shared.js';
import { MARK } from '../config/ink.js';

const vertex=`
attribute float cell;
varying vec3 volume;
`;
const projection=`
#include <project_vertex>
#ifdef USE_INSTANCING
if(cell<0.){
  // A lit driver billow stretches along its stream and faces either rendering camera.
  vec4 center=modelViewMatrix*instanceMatrix[3];
  vec3 way=mat3(modelViewMatrix)*instanceMatrix[2].xyz;
  vec2 direction=way.xy-center.xy*way.z/min(-.01,center.z);
  float span=length(direction);
  vec2 tangent=span<.001?vec2(1.,0.):direction/span;
  vec2 normal=vec2(-tangent.y,tangent.x);
  float along=mix(length(instanceMatrix[1].xyz),length(instanceMatrix[0].xyz),min(1.,span));
  center.xy+=tangent*position.x*along+normal*position.y*length(instanceMatrix[1].xyz);
  mvPosition=center;
  gl_Position=projectionMatrix*mvPosition;
}
#endif
`;
const header=`
uniform sampler2D inkNoise;
uniform vec3 inkSun;
uniform float inkTime,inkCompact;
varying vec3 volume;
`;

// March the chord through a sphere around each moving particle, accumulating light front to back.
const fragment=`
vec2 point=volume.xy;
float radius=1.-dot(point,point);
if(radius<=0.)discard;
float halfChord=sqrt(radius);
float seed=floor(abs(volume.z))*.137;
float life=fract(abs(volume.z));
float travel=inkTime*.23;
float transmit=1.;
vec3 scatter=vec3(0.);
int steps=inkCompact>.5?3:8;
for(int i=0;i<8;i++){
  if(i>=steps||transmit<.018)break;
  float distanceIn=(float(i)+.5)/float(steps);
  vec3 ray=vec3(point,(distanceIn*2.-1.)*halfChord);
  vec2 uv=ray.xy*.101+ray.z*vec2(.083,.057)+vec2(seed,-travel);
  vec4 field=texture2D(inkNoise,uv);
  float v=field.a*.72+.28*texture2D(inkNoise,uv*2.71+field.rg*.046).b;
  float density=max(0.,1.-dot(ray,ray)-.51+v*.88);
  #ifdef COMBUSTION
    float channel=texture2D(inkNoise,uv*2.76+field.rg*.162).a;
    float fuel=max(0.,density+.78*(channel-.49)-.24*abs(ray.x))*(1.-.61*ray.y);
    float warmth=smoothstep(.16,.97,fuel)*min(1.,life*2.);
    vec3 light=mix(vec3(.55,.026,.002),vec3(3.8,.68,.018),warmth);
    light=mix(light,vec3(6.,2.2,.4),smoothstep(.84,1.,warmth));
    density*=1.5*warmth;
    if(volume.z<0.){
      light=mix(vec3(.80,.12,.018),light,.34);
      density*=.78;
    }
  #else
    vec3 lamp=mix(vec3(.23,.28,.36),inkSun,.5+.28*ray.y-.18*ray.z);
    vec3 light=diffuseColor.rgb*lamp*(.71+.47*v);
  #endif
  float pass=exp(-density*halfChord*3.8/float(steps));
  scatter+=light*transmit*(1.-pass);
  transmit*=pass;
}
float amount=1.-transmit;
if(amount<.005)discard;
diffuseColor.a*=amount*smoothstep(0.,.32,life);
outgoingLight=scatter/max(.005,amount);
#include <opaque_fragment>
`;

export function vapor(fire=false){
  const m=new MeshBasicMaterial({transparent:true,depthWrite:false,side:DoubleSide});
  m.forceSinglePass=true;
  if(fire)m.defines={COMBUSTION:''};
  m.onBeforeCompile=s=>{
    s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvolume=vec3(uv*2.-1.,cell);');
    if(fire)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',projection);
    s.fragmentShader=header+s.fragmentShader.replace('#include <opaque_fragment>',fragment);
  };
  m.customProgramCacheKey=()=>fire?'combustion':'vapor';
  return inked(m,{mark:MARK.effects});
}

export const phase=(k,b)=>b.i+Math.min(.999,Math.max(0,k));
