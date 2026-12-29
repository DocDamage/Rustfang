import {glazingMap} from './atlas/glazing.js';
import {aggregateMap} from './ink/aggregate.js';
import {inked} from './ink/shared.js';
import {withNeon} from './neon.js';
import {STREET} from './world/street-facades.js';
import {streetFunctions,streetFinish,streetEnvironment} from './world/street-finish.js';

const header = `
uniform sampler2D aggregate;
uniform vec4 roadWeather;
#ifdef RF_CITY
  uniform sampler2D glazing;
#endif
#if defined(RF_CITY) || defined(RF_STREET)
  uniform samplerCube probeMap;
  uniform float probeStrength;
#endif
`;

const pane = 'float glass=0.,warm=0.;';
// World scale runoff crosses tile boundaries. Derive the relief of mortar and reveals from the atlas.
const finish = `
#ifdef RF_CITY
  vec2 pane=texture2D(glazing,vMapUv).rg;
  glass=pane.r;
  warm=pane.g;
#endif
float side=1.-smoothstep(.25,.86,abs(N.y));
float shower=clamp(roadWeather.x*.77+roadWeather.y*.23,0.,1.);
float nearWall=1.-smoothstep(27.,105.,distanceToEye);
vec3 grainN=N;
float scale=mix(.25,.57,side);
vec4 stone=texture2D(aggregate,plane*scale);
vec2 runoffUV=vec2(plane.x*.25,plane.y*.013);
vec4 drip=texture2D(inkNoise,runoffUV);
float salts=smoothstep(.51,.86,drip.a*.68+drip.r*.32)*side;
float seams=smoothstep(.33,.79,drip.r*.52+drip.g*.48);
float streak=(.29*salts+.13*seams)*mix(.25,1.,side);
float pores=stone.b*.52+stone.a*.48-.48;
float damp=shower*mix(.91,.28+seams*.25,side);
vec3 soot=vec3(.95,.93,.88)-vec3(.63,.78,.87)*streak;
float value=dot(base,vec3(.21,.72,.07));
float chalk=mix(1.,.64,glass);
base=mix(base,vec3(value),.088);
base*=mix(vec3(1.),soot*(1.+pores*.57+(.5-fleck.r)*.13),chalk);
base*=1.-damp*.32;
rough=clamp(.79-damp*.48+pores*.26+salts*.085,.24,.97);
if(inkCompact<.5){
  vec3 U=abs(N.y)>.75?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N));
  vec3 W=cross(N,U);
  grainN+=nearWall*mix(.31,.018,glass)*((stone.r-.5)*U+(stone.g-.5)*W);
  vec3 ax=dFdx(P),ay=dFdy(P);
  vec3 tx=cross(ay,N),ty=cross(N,ax);
  float det=dot(ax,tx);
  float h=.007*value-.009*glass;
  vec3 slope=dFdx(h)*tx+dFdy(h)*ty;
  grainN-=nearWall*clamp(slope*sign(det)/max(.000001,abs(det)),vec3(-.32),vec3(.32));
}
N=normalize(grainN);
rough=mix(rough,.104+streak*.27+stone.b*.049,glass);
surfaceReflect=max(glass*.55,damp*(1.-side)*.31);
ao*=1.-.17*salts;
#ifdef RF_CITY
  // Dark interiors pick up the surrounding street. The lamp silhouettes stay dark.
  totalEmissiveRadiance+=warm*base*smoothstep(.11,.59,value)*vec3(1.93,1.46,1.09);
  base*=1.-glass*.38;
#endif
`;

const environment = `
#ifdef RF_CITY
  if(glass>.005&&probeStrength>0.){
    vec3 street=textureLod(probeMap,R,rough*7.).rgb;
    skyRadiance=mix(skyRadiance,street,glass);
  }
  fresnel=mix(fresnel,vec3(.105+.895*grazing(nv)),glass);
#endif
`;

export function architecture(material,{street=false}={}) {
  const city = !!material.map?.userData.cityFacade;
  if (city) withNeon(material);
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  const surface=street
    ? pane + `bool street=vMapUv.y>=${STREET.lane}.;if(!street){${finish}}` + streetFinish
    : pane + finish;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.aggregate = {value:aggregateMap()};
    if (city) shader.uniforms.glazing = {value:glazingMap()};
    const prefix=(city?'#define RF_CITY\n':'')+(street?'#define RF_STREET\n':'');
    if(street)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      if(vMapUv.y<${STREET.lane}.){
        #include <map_fragment>
      }`);
    shader.fragmentShader=prefix+header+(street?streetFunctions:'')+shader.fragmentShader
      .replace('// RF_FINISH',surface)
      .replace('// RF_ENVIRONMENT',environment+(street?streetEnvironment:''));
  };
  material.customProgramCacheKey = () => key + '-structure-' + city + (street?'-street':'');
  return inked(material);
}
