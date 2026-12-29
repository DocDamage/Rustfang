import { cloudVolume } from './cloud-volume.js';
import { CLOUDS } from './clouds.js';
import { Color, Vector3, Vector4 } from 'three';
import { SHARED } from './ink/shared.js';
import { INK } from '../config/ink.js';
import { LOOK } from '../config/look.js';

export function skyWeather(material) {
  const air={value:new Vector4(0,0,.27,0)},sun={value:new Vector4(.4,.78,-.48,1)};
  const layers={value:12},timber={value:0};
  material.userData.timber=timber;
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{air,sun,cloudMap:SHARED.inkNoise,layers,timber,vaporCells:{value:cloudVolume()}});
    s.vertexShader='varying vec3 skyRay;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nskyRay=position;').replace('#include <project_vertex>',`
      vec4 mvPosition=vec4(mat3(viewMatrix)*position,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_Position.z=gl_Position.w;`);
    s.fragmentShader=CLOUDS+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=diffuseColor.rgb*atmosphere(normalize(skyRay));
      #include <opaque_fragment>`);
  };
  return {air,sun,layers};
}

const gold=new Color(0xff9a52),day=new Color(0xfef6df),moon=new Color(0x90afff);
export function outdoorLighting(scene,sky,sun,fill){
  const u=skyWeather(sky.material),direction=new Vector3(62,118,-74);
  const haze=new Color(),light=new Color();
  return {
    direction,
    setSteps(level,ultra){ u.layers.value=ultra?22:[16,14,11,7][level]; },
    update(a,active){
      SHARED.climate.value.set(active?a.cloud:0,Math.min(1,a.water*.28+a.rain*.5),a.dx,a.dz);
      SHARED.roadWeather.value.set(a.water,a.rain,a.soil,a.dx*.15);
      SHARED.climate.value.set(active?a.cloud:0,Math.min(1,a.water*.28+a.rain*.5),a.dx,a.dz);
      scene.userData.air=active?a:null;
      if(!active){
        direction.set(62,118,-74);
        u.air.value.set(a.dx,a.dz,.42,.28);
        u.sun.value.set(.4,.78,-.48,1);
        sun.color.copy(SHARED.inkSun.value).multiplyScalar(1/INK.sunGain);
        return;
      }
      u.air.value.set(a.dx,a.dz,a.cloud,a.fog);
      u.sun.value.set(a.sx,a.sy,a.sz,a.light);
      direction.set(a.sx,a.sy,a.sz).multiplyScalar(a.sy<0?-150:150);
      const warm=Math.max(0,1-Math.abs(a.sy)*3.6);
      light.copy(day).lerp(gold,warm).lerp(moon,Math.min(1,Math.max(0,-a.sy*8)));
      SHARED.inkSun.value.copy(light).multiplyScalar(INK.sunGain*(.14+.86*a.light));
      SHARED.inkShadeTint.value.setHex(INK.shade).multiplyScalar(INK.shadeGain*(.3+.7*a.light));
      sun.color.copy(light);sun.intensity=LOOK.sunPower*a.light;
      fill.intensity=LOOK.fillPower*(.2+.8*a.light);
      haze.setRGB(.49,.65,.79).lerp(gold,warm*.6).multiplyScalar(a.light);
      scene.fog.color.copy(haze);scene.background.copy(haze);
      scene.fog.near=4+65*(1-a.fog);
      scene.fog.far=85+400*(1-a.fog)*(1-.28*a.rain);
    }
  };
}
