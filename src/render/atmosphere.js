import { Color, Vector3, Vector4 } from 'three';
import { SHARED } from './ink/shared.js';
import { INK } from '../config/ink.js';
import { LOOK } from '../config/look.js';

export function skyWeather(material) {
  const air={value:new Vector4()},sun={value:new Vector4()};
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{air,sun,cloudMap:SHARED.inkNoise});
    s.vertexShader='varying vec3 skyRay;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nskyRay=position;');
    s.fragmentShader='varying vec3 skyRay;uniform vec4 air,sun;uniform sampler2D cloudMap;\n'+
      s.fragmentShader.replace('#include <opaque_fragment>',`
      if(sun.w>0.){
        vec3 r=normalize(skyRay);
        vec2 uv=(r.xz/max(.085,r.y+.06)-air.xy*.0018)*.122;
        float detail=texture2D(cloudMap,uv*2.4).a;
        float billow=texture2D(cloudMap,uv+detail*.025).r*.56+detail*.27+texture2D(cloudMap,uv*5.).g*.17;
        float cover=smoothstep(.62-air.z*.39,.79-air.z*.39,billow)*smoothstep(-.02,.15,r.y);
        float warm=1.-smoothstep(.0,.36,abs(sun.y));
        float alignment=max(0.,dot(r,sun.xyz));
        vec3 horizon=mix(vec3(.58,.73,.88),vec3(1.,.36,.12),warm);
        vec3 sky=mix(horizon,vec3(.07,.27,.57),smoothstep(.0,.68,r.y));
        sky=mix(vec3(.009,.016,.06),sky,smoothstep(-.14,.09,sun.y));
        sky+=vec3(1.,.63,.26)*(pow(alignment,35.)*.8+smoothstep(.9997,.99994,alignment)*5.);
        sky+=smoothstep(.9998,.99998,dot(r,-sun.xyz))*vec3(.78,.86,1.);
        vec3 vapor=mix(vec3(.39,.48,.59),vec3(1.,.94,.85),detail);
        sky=mix(sky,vapor*sun.w,cover);
        sky=mix(sky,vec3(.62,.68,.75)*sun.w,air.w*.72);
        outgoingLight=mix(outgoingLight*sun.w,sky,smoothstep(-.075,.05,r.y));
      }
      #include <opaque_fragment>`);
  };
  return {air,sun};
}

const gold=new Color(0xff9a52),day=new Color(0xfef6df),moon=new Color(0x90afff);
export function outdoorLighting(scene,sky,sun,fill){
  const u=skyWeather(sky.material),direction=new Vector3(62,118,-74);
  const haze=new Color(),light=new Color();
  return {
    direction,
    update(a,active){
      SHARED.climate.value.set(active?a.cloud:0,Math.min(1,a.water*.28+a.rain*.5),a.dx,a.dz);
      SHARED.roadWeather.value.set(a.water,a.rain,a.soil,a.dx*.15);
      scene.userData.air=active?a:null;
      if(!active){u.sun.value.w=0;direction.set(62,118,-74);return;}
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
