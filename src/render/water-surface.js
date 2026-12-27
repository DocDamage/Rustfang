import { Vector4 } from 'three';
import { MAX_RINGS, spectrum, LIFETIME } from '../physics/waves.js';
import { SHARED } from './ink/shared.js';

const uniforms = {
  seaTime: { value: 0 }, seaNoise: SHARED.inkNoise,
  ringCount: { value: 0 },
  rings: { value: Array.from({length: MAX_RINGS}, () => new Vector4()) },
};
export function syncWater(world) {
  uniforms.seaTime.value = world.time;
  const rings = world.rings ?? [];
  uniforms.ringCount.value = rings.length;
  rings.forEach(({x,z,time,strength}, i) => uniforms.rings.value[i].set(x,z,world.time-time,strength));
}

// Generate the analytic gradient along with elevation from the simulation's spectrum.
const waves = `
uniform float seaTime;
vec3 waveField(vec2 p) {
  vec3 field = vec3(0.);
  ${spectrum.map(({x,z,w,amplitude}) => `{
    vec2 k = vec2(${x}, ${z});
    float phase = dot(k,p) - seaTime * ${w};
    field += ${amplitude} * vec3(sin(phase), k * cos(phase));
  }`).join('\n')}
  return field;
}
`;

const shade = `
if (seaMask > .02) {
  vec3 ray = (vec4(-vViewPosition,0.) * viewMatrix).xyz;
  vec2 p = cameraPosition.xz + ray.xz;
  vec3 eye = -normalize(ray);
  float nearSea = 1. - smoothstep(28., 150., length(ray));
  vec3 field = waveField(p);
  vec2 drift = vec2(.018,-.013) * seaTime;
  vec2 ripple = texture2D(seaNoise, p*vec2(.037,.105) - drift).rg - .5;
  vec2 grain = texture2D(seaNoise, p.yx*vec2(.075,.19) + drift*1.7 + ripple*.023).ga - .5;
  vec2 slope = field.yz + ripple*.24 + grain*.21*nearSea;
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
  float glint = max(0.,dot(reflected,normalize(vec3(.603,.324,-.729))));
  vec3 body = mix(vec3(.006,.043,.066),vec3(.016,.146,.16),clamp(.46+field.x*2.+ripple.x,0.,1.));
  body = mix(body,vec3(.06,.26,.22),bank);
  vec3 sea = mix(body,sky,fresnel);
  sea += vec3(1.,.78,.47)*(.34*pow(glint,34.) + 2.8*pow(glint,410.));
  float froth = texture2D(seaNoise,p*.074+drift*.52+grain*.016).b;
  float bubbles = clamp(.4 + 1.4*(froth-.42) + grain.x*.58, .09, .96);
  float foam = smoothstep(.27, 1.12, spray + bank*.84 + grain.x*.71 + ripple.y*.36) * bubbles;
  sea = mix(sea,vec3(.78,.92,.92),foam*.89);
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
    uniform sampler2D seaNoise;
    uniform int ringCount;
    uniform vec4 rings[${MAX_RINGS}];
  ` + shader.fragmentShader.replace('#include <opaque_fragment>', shade + '\n#include <opaque_fragment>');
}
