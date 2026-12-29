import { reflectedScene } from './reflections.js';
import { N } from '../physics/fluid.js';
import { DataTexture, LinearFilter, Vector4 } from 'three';
import { MAX_RINGS, spectrum, LIFETIME } from '../physics/waves.js';
import { SHARED } from './ink/shared.js';

const pixels=new Uint8Array(N*N*4);
const local=new DataTexture(pixels,N,N);
local.minFilter=local.magFilter=LinearFilter;
local.needsUpdate=true;
const uniforms = {
  ...reflectedScene,
  seaAir:{value:new Vector4(.6,.32,-.73,1)},
  flowMap:{value:local},flowArea:{value:new Vector4()},
  seaTime: { value: 0 }, seaNoise: SHARED.inkNoise,
  ringCount: { value: 0 },
  rings: { value: Array.from({length: MAX_RINGS}, () => new Vector4()) },
};
export function syncWater(world) {
  const g=world.fluid,a=world.air;
  if(a)uniforms.seaAir.value.set(a.sx,a.sy,a.sz,a.light);
  uniforms.flowArea.value.set(g?.x??0,g?.z??0,1/N,g?1:0);
  if(g) {
    for(let i=0;i<N*N;i++)pixels[4*i]=Math.max(0,Math.min(255,Math.round(128+g.h[i]*255)));
    local.needsUpdate=true;
  }
  uniforms.seaTime.value = world.time;
  const rings = world.rings ?? [];
  uniforms.ringCount.value = rings.length;
  rings.forEach(({x,z,time,strength}, i) => uniforms.rings.value[i].set(x,z,world.time-time,strength));
}

// Generate the analytic gradient along with elevation from the simulation's spectrum.
const waves = `
uniform float seaTime;
uniform sampler2D flowMap;
uniform vec4 flowArea;
float displacement(vec2 p){
  vec2 uv=(p-flowArea.xy+.5)*flowArea.z;
  vec2 edge=min(uv,1.-uv);
  float weight=smoothstep(0.,.09,min(edge.x,edge.y))*flowArea.w;
  return weight*(texture2D(flowMap,uv).r-128./255.);
}
vec3 waveField(vec2 p) {
  vec3 field = vec3(0.);
  ${spectrum.map(({x,z,w,amplitude}) => `{
    vec2 k = vec2(${x}, ${z});
    float phase = dot(k,p) - seaTime * ${w};
    field += ${amplitude} * vec3(sin(phase), k * cos(phase));
  }`).join('\n')}
  field.x+=displacement(p);
  return field;
}
`;

// Short wind waves affect reflected light without changing the long waves that drive flotation.
const capillaries=Array.from({length:7},(_,i)=>{
  const k=2*Math.PI/(2.4*.69**i),theta=.21+Math.sin(i*2.39)*1.12;
  const x=(k*Math.cos(theta)).toFixed(5),y=(k*Math.sin(theta)).toFixed(5);
  const amp=(.016*.78**i).toFixed(6),omega=Math.sqrt(9.81*k).toFixed(4);
  return `{
    vec2 k=vec2(${x},${y});
    slope+=nearSea*${amp}*k*cos(dot(k,p)-${omega}*seaTime)*smoothstep(.18,.95,nearSea);
  }`;
}).join('\n');

const shade = `
if (seaMask > .02) {
  if(mirrorActive<0.)discard;
  vec3 ray = (vec4(-vViewPosition,0.) * viewMatrix).xyz;
  vec2 p = cameraPosition.xz + ray.xz;
  vec3 eye = -normalize(ray);
  float nearSea = 1. - smoothstep(28., 150., length(ray));
  vec3 field = waveField(p);
  field.yz+=.5*vec2(displacement(p+vec2(1,0))-displacement(p-vec2(1,0)),
    displacement(p+vec2(0,1))-displacement(p-vec2(0,1)));
  vec2 drift = vec2(.018,-.013) * seaTime;
  vec2 ripple = texture2D(seaNoise, p*vec2(.037,.105) - drift).rg - .5;
  vec2 grain = texture2D(seaNoise, p.yx*vec2(.075,.19) + drift*1.7 + ripple*.023).ga - .5;
  vec2 slope = field.yz + ripple*.24 + grain*.21*nearSea;
  ${capillaries}
  float spray = 0.;
  for (int i = 0; i < ${MAX_RINGS}; ++i) {
    if (i >= ringCount) break;
    vec4 r = rings[i];
    vec2 delta = p - r.xy;
    float radius = .65 + 3.8*r.z;
    if (dot(delta,delta) > (radius+1.)*(radius+1.)) continue;
    float d = length(delta);
    float offset = d-radius;
    float energy = r.w*(1.-smoothstep(0.,${LIFETIME},r.z));
    float front = energy * exp(-3.*offset*offset);
    slope += delta/max(.01,d)*front*.32*sin(5.*offset);
    spray += front*.80 + energy*.4*exp(-.6*d*d);
  }
  vec3 n = normalize(vec3(-slope.x,1.,-slope.y));
  vec3 reflected = reflect(-eye,n);
  float fresnel = .021 + .979*pow(1.-clamp(dot(eye,n),0.,1.),5.);
  float bank = 1.-smoothstep(.39,.98,seaMask);
  vec3 sky = mix(vec3(.64,.75,.84),vec3(.09,.24,.46),smoothstep(.0,.8,reflected.y));
  float glint = max(0.,dot(reflected,normalize(seaAir.xyz)));
  vec3 body = mix(vec3(.006,.043,.066),vec3(.016,.146,.16),clamp(.46+field.x*2.+ripple.x,0.,1.));
  body = mix(body,vec3(.06,.26,.22),bank);
  sky*=seaAir.w;
  if(mirrorActive>0. && abs(cameraPosition.y+ray.y-mirrorLevel)<.6){
    vec4 uvw=mirrorMatrix*vec4(p.x,mirrorLevel,p.y,1.);
    vec2 uv=uvw.xy/uvw.w*.5+.5+slope*.087;
    vec2 edge=min(uv,1.-uv);
    vec3 capture=texture2D(mirrorImage,uv).rgb;
    sky=mix(sky,capture,smoothstep(.0,.045,min(edge.x,edge.y)));
  }
  vec3 transmitted=body*seaAir.w;
  float column=12.;
  if(throughClip.z>.5 && abs(cameraPosition.y+ray.y-mirrorLevel)<.6){
    vec4 uvw=throughMatrix*vec4(cameraPosition+ray,1.);
    vec2 center=.5+.5*uvw.xy/uvw.w;
    vec2 hit=clamp(center+slope*.045,vec2(.001),vec2(.999));
    float z=texture2D(throughDepth,hit).r;
    float d=throughClip.x*throughClip.y/(throughClip.y-z*(throughClip.y-throughClip.x));
    if(d>vViewPosition.z){
      column=clamp(d-vViewPosition.z,0.,32.);
      vec3 bottom=texture2D(throughImage,hit).rgb;
      float caustic=1.-smoothstep(.02,.155,abs(ripple.x+grain.y));
      bottom*=1.+.36*caustic*seaAir.w;
      transmitted=mix(transmitted,bottom,exp(-vec3(.86,.48,.39)*column));
    }
  }
  vec3 sea=mix(transmitted,sky,.063+.937*fresnel);
  sea += seaAir.w*vec3(1.,.78,.47)*(.34*pow(glint,34.) + 2.8*pow(glint,410.));
  float froth = texture2D(seaNoise,p*.074+drift*.52+grain*.016).b;
  float bubbles = clamp(.4 + 1.4*(froth-.42) + grain.x*.58, .09, .96);
  float foam = smoothstep(.27, 1.12, spray + bank*.84 + grain.x*.71 + ripple.y*.36) * bubbles;
  float whitecap=smoothstep(.33,.59,length(slope))*.58;
  float shore=(1.-smoothstep(.04,.56,column))*.6;
  foam=max(foam,(whitecap+shore)*bubbles);
  sea = mix(sea,seaAir.w*vec3(.78,.92,.92),foam*.89);
  outgoingLight = mix(outgoingLight,sea,smoothstep(.18,.54,seaMask));
}
`;

export function waterShader(shader, city = false) {
  Object.assign(shader.uniforms, uniforms);
  const varying = 'varying float seaMask;\n';
  shader.vertexShader = waves + varying + (city ? '' : 'attribute float tidal;\n') +
    shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    seaMask = ${city ? '1.' : 'tidal'};
    if (seaMask > .0) {
      vec2 seaPoint = (modelMatrix * vec4(transformed,1.)).xz;
      transformed.${city ? 'z' : 'y'} += seaMask * waveField(seaPoint).x;
    }`);
  shader.fragmentShader = waves + varying + `
    uniform sampler2D mirrorImage,throughImage;
    uniform highp sampler2D throughDepth;
    uniform vec4 throughClip;
    uniform mat4 throughMatrix;
    uniform mat4 mirrorMatrix;
    uniform float mirrorActive,mirrorLevel;
    uniform vec4 seaAir;
    uniform sampler2D seaNoise;
    uniform int ringCount;
    uniform vec4 rings[${MAX_RINGS}];
  ` + shader.fragmentShader.replace('#include <opaque_fragment>', shade + '\n#include <opaque_fragment>');
}
