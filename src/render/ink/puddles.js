import { DataTexture, LinearFilter, RedFormat } from 'three';
import { CELLS,SCALE } from '../../physics/soil.js';
import { SHARED } from './shared.js';

const windowSize=384;
const bytes=new Uint8Array(windowSize*windowSize);
const ruts=new DataTexture(bytes,windowSize,windowSize,RedFormat);
const origin={value:new Float32Array(2)};
ruts.minFilter=ruts.magFilter=LinearFilter;
ruts.needsUpdate=true;
export function syncRuts(world){
  const body=world.hero?.body??world.fighters[0]?.body;
  if(!body||!world.ruts)return;
  const x=Math.max(0,Math.min(CELLS-windowSize,Math.floor(body.x*SCALE)+(CELLS-windowSize)/2));
  const z=Math.max(0,Math.min(CELLS-windowSize,Math.floor(body.z*SCALE)+(CELLS-windowSize)/2));
  origin.value[0]=(x-CELLS/2)/SCALE;origin.value[1]=(z-CELLS/2)/SCALE;
  for(let j=0;j<windowSize;j++){
    const from=(z+j)*CELLS+x;
    bytes.set(world.ruts.subarray(from,from+windowSize),j*windowSize);
  }
  ruts.needsUpdate=true;
}

const wetGround=`
{
  if(roadWeather.x>0. || dirtRoad>.5){
  vec3 groundSpot=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
  vec2 road=groundSpot.xz;
  float depth=max(0.,roadWeather.x-1.95-.68*sin(dot(road,vec2(.67,.32)))
    -.61*sin(dot(road,vec2(-.23,1.4)))-.4*cos(dot(road,vec2(1.94,.87))));
  float film=clamp(.08*roadWeather.x+.32*depth,0.,1.);
  float slope=abs((vec4(normal,0.)*viewMatrix).y);
  if(slope>.94 && abs(groundSpot.y)<.32 || slope>.965 && terrainRoad>.5){
    vec2 trackUV=(road-trackOrigin)/${windowSize/SCALE}.;
    float tire=dirtRoad>.5 && all(lessThan(abs(trackUV-.5),vec2(.496)))?texture2D(wheelMap,trackUV).r:0.;
    float trench=smoothstep(.04,.43,tire);
    float clay=texture2D(inkNoise,road*.068).a;
    depth=max(0.,depth-dirtRoad*(.58+clay*.93));
    float edge=clamp(fwidth(tire)*3.,0.,1.);
    outgoingLight*=1.-film*.39;
    outgoingLight*=1.-dirtRoad*(.38*roadWeather.z+.37*tire);
    float pool=smoothstep(.0,.45,depth+tire*.24*roadWeather.z);
    vec3 ray=normalize(groundSpot-cameraPosition);
    float rim=pow(1.-abs(ray.y),4.);
    float ripples=texture2D(inkNoise,road*.18+vec2(.02,.07)*roadWeather.w).r;
    vec3 sky=mix(vec3(.075,.12,.18),vec3(.54,.67,.75),rim);
    sky*=.3+.7*clamp(inkSun.g,0.,1.);
    sky+=vec3(.18)*smoothstep(.58,.78,ripples)*roadWeather.y;
    sky=mix(sky,vec3(.135,.08,.045)+sky*.42,dirtRoad*.85);
    outgoingLight=mix(outgoingLight,sky,pool*(.44+.43*rim));
    if(dirtRoad>.5){
      float rib=.5+.5*sin((road.x+road.y)*27.+clay*3.);
      outgoingLight*=.77+.42*clay;
      outgoingLight=mix(outgoingLight,vec3(.041,.016,.008)*(.57+rib*.74),trench*.92);
      outgoingLight+=edge*(1.-trench)*vec3(.12,.065,.031);
    }
  }
  }
}
`;

export function withPuddles(material,dirt=false,terrain=false){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(s,r)=>{
    before.call(material,s,r);
    Object.assign(s.uniforms,{roadWeather:SHARED.roadWeather,wheelMap:{value:ruts},trackOrigin:origin,
      dirtRoad:{value:+dirt},terrainRoad:{value:+terrain}});
    s.fragmentShader='uniform vec2 trackOrigin;uniform vec4 roadWeather;uniform sampler2D wheelMap;' +
      'uniform float dirtRoad,terrainRoad;\n'+
      s.fragmentShader.replace('#include <opaque_fragment>',wetGround+'\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=>key+'-rain-'+dirt+'-'+terrain;
  return material;
}
