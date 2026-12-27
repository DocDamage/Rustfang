import { waterShader } from "../water-surface.js";
import { Float32BufferAttribute } from 'three';

export function elmWater(material,geo,mask){
  if(!mask.includes(1))return;
  geo.setAttribute('tidal',new Float32BufferAttribute(mask,1));
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>'elm-water-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    waterShader(shader);
  };
}
