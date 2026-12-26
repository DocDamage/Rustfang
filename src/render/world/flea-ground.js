// Paint across both CT terrain tiles. Absolute coordinates avoid seams where the two grids touch.
import { CanvasTexture,Vector4 } from 'three';

function paving(c,site){
  const path=pts=>{c.beginPath();for(const p of pts)c.lineTo(...p);};
  c.lineJoin='round';c.lineCap='round';
  path(site.bank);c.fillStyle='#00cf00';c.fill();
  for(const [width,color] of [[6.8,'#00ee00'],[4.76,'#b82d00'],[4.37,'#ff0000']]){
    c.strokeStyle=color;
    for(const line of [site.loop,...site.lanes,site.approach,site.apron]){
      path(line);c.lineWidth=width*(line===site.approach?1.34:1);
      c.stroke();
    }
  }
  // Screen-printed chalk corners at the merchandise edge of each space.
  c.strokeStyle='#0000bb';c.lineWidth=.059;
  for(const {x,z,yaw} of site.stalls){
    c.save();c.translate(x,z);c.rotate(-yaw);
    for(const u of [-1,1]){
      path([[u*1.84,1.84],[u*2.118,1.84],[u*2.118,1.43]]);c.stroke();
    }
    c.restore();
  }
}
const tint=`
{
  vec2 market=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec3 lanes=texture2D(marketGround,(market-marketBounds.xy)/marketBounds.zw).rgb;
  vec3 n=texture2D(inkNoise,market*.418).rgb;
  float fine=texture2D(inkNoise,market*1.52).r;
  vec3 shingle=vec3(.237,.196,.159)*(.46+.59*n.g+.54*fine);
  vec3 tar=vec3(.116,.113,.122)*(.72+.31*n.r+.27*fine);
  diffuseColor.rgb=mix(diffuseColor.rgb,shingle,lanes.g);
  diffuseColor.rgb=mix(diffuseColor.rgb,tar,lanes.r*.93);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.803,.598),lanes.b*(.54+.31*n.b));
}`;
export function fleaFinish(material,area,site){
  if(!site||typeof document==='undefined')return;
  const x=Math.max(-2618,area.x),z=Math.max(1626,area.z);
  const w=Math.min(area.x+area.w,-2433)-x,h=Math.min(area.z+area.l,1885)-z;
  if(w<=0||h<=0)return;
  const canvas=document.createElement('canvas'),scale=7;
  canvas.width=(w+2)*scale;canvas.height=(h+2)*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,(1-x)*scale,(1-z)*scale);
  paving(c,site);
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.anisotropy=4;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>map.dispose());
  material.customProgramCacheKey=()=>'flea-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.marketBounds={value:new Vector4(x-1,z-1,w+2,h+2)};
    shader.uniforms.marketGround={value:map};
    const prefix='uniform sampler2D marketGround;uniform vec4 marketBounds;\n';
    shader.fragmentShader=prefix+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n'+tint);
  };
}
