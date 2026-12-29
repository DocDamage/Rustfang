// Weather owns the sky. Avoid multiplying it by a second painted sky and stationary sun on world maps.
import {LOOK,WORLD_REACH} from '../../config/look.js';

const mist={tokyo:0xa2819c,vegas:0x744471,elm:0xd0d4be,timber:0xa3bcba,gilded:0xebb489};

export function setWorldSky(scene,theme){
  const sky=scene.userData.stageSky;
  const tint=mist[theme]??LOOK.haze;
  if(scene.fog){
    scene.fog.color.set(tint);
    scene.fog.near=mist[theme]?190:LOOK.fogNear;
    scene.fog.far=theme==='tokyo'?385:mist[theme]?WORLD_REACH:LOOK.fogFar;
  }
  if(!sky)return;
  scene.background.set(tint);
  const alpine=sky.material.userData.timber;
  if(alpine)alpine.value=Number(theme==='timber');
  sky.userData.theme=theme;
}
