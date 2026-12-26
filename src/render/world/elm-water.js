// Tide line derived from the same 4 m CT height samples and sea-level cutoff as the simulation.
// Shade only submerged terrain. Leave the bridge mesh, exposed banks and dry orthophoto alone.
import { Float32BufferAttribute } from 'three';

const water=`
if(elmTide>.001){
  vec3 ray=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
  vec2 p=cameraPosition.xz+ray.xz;
  vec3 viewRay=normalize(ray);
  float distanceToEye=length(ray);
  vec2 current=vec2(dot(p,vec2(.90,.435)),dot(p,vec2(-.435,.90)));
  vec2 drift=vec2(.01,.025)*inkTime;
  float bank=smoothstep(.25,.87,elmTide);
  float swell=texture2D(inkNoise,current*vec2(.005,.014)-drift*.4).a;
  float chop=texture2D(inkNoise,current*vec2(.012,.086)+drift+vec2(.013,-.03)*swell).g;
  float ripple=texture2D(inkNoise,current*vec2(.028,.224)-drift*1.8+vec2(.005,.034)*chop).r;
  float nearEye=1.-smoothstep(24.,108.,distanceToEye);
  float crests=mix(chop,chop*.46+ripple*.54,nearEye);
  float sky=1.-smoothstep(.04,.72,abs(viewRay.y));
  float wind=smoothstep(.31,.69,crests);
  float flicker=smoothstep(.68,.77,crests)*(1.-smoothstep(55.,172.,distanceToEye));
  vec3 channel=mix(vec3(.022,.097,.134),vec3(.043,.194,.226),swell);
  channel=mix(channel,vec3(.112,.272,.404),sky*.74);
  channel*=.78+.44*wind;
  channel+=vec3(.11,.16,.18)*flicker;
  // Match the warm disc on the Elm sky sphere (u=.64, elevation .33 radians).
  float sun=max(0.,dot(viewRay,vec3(.603,-.324,-.729)));
  float flare=pow(sun,56.)*(.23+smoothstep(.52,.74,crests)*1.4);
  channel+=vec3(.74,.49,.21)*flare;
  channel=mix(vec3(.132,.211,.201),channel,bank);
  diffuseColor.rgb=mix(diffuseColor.rgb,channel,smoothstep(.17,.52,elmTide));
}`;

export function elmWater(material,geo,mask){
  if(!mask.includes(1))return;
  geo.setAttribute('tidal',new Float32BufferAttribute(mask,1));
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>'elm-water-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.vertexShader='attribute float tidal; varying float elmTide;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nelmTide=tidal;');
    shader.fragmentShader='varying float elmTide; uniform float inkTime;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+water);
  };
}
