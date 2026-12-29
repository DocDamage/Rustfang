import {aggregateMap, ROAD_TOP, ROAD_FINISH} from './aggregate.js';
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

export function withPuddles(material,dirt=false,terrain=false){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(s,r)=>{
    before.call(material,s,r);
    Object.assign(s.uniforms,{roadWeather:SHARED.roadWeather,wheelMap:{value:ruts},trackOrigin:origin,
      dirtRoad:{value:+dirt},terrainRoad:{value:+terrain}});
    s.uniforms.aggregate={value:aggregateMap()};
    const top=`
      uniform vec2 trackOrigin;
      uniform vec4 roadWeather;
      uniform sampler2D wheelMap;
      uniform float dirtRoad,terrainRoad;
    `;
    const ground=ROAD_FINISH.replace('WINDOW_METRES',String(windowSize/SCALE));
    s.fragmentShader=top+ROAD_TOP+s.fragmentShader.replace('// RF_FINISH',ground);
  };
  material.customProgramCacheKey=()=>key+'-rain-'+dirt+'-'+terrain;
  return material;
}
