// A small floor-space light map per occupied venue. Keep the ink renderer's normal and depth pass.
import { CanvasTexture,DoubleSide,MeshLambertMaterial,Vector4 } from 'three';
import { inked } from '../ink/shared.js';

function bake(r,contacts){
  const map=document.createElement('canvas');
  map.width=768;map.height=768;
  const c=map.getContext('2d'),w=r.R-r.L,club=r.id==='toads';
  c.setTransform(768/w,0,0,768/r.D,-r.L*(768/w),0);
  c.fillStyle=club?'#583359':'#a18a80';c.fillRect(r.L,0,w,r.D);
  function shine(u,v,size,col){
    const g=c.createRadialGradient(u,v,0,u,v,size);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(u-size,v-size,size*2,size*2);
  }
  c.globalCompositeOperation='lighter';
  shine(r.door,.06,4.3,'#656574d4');
  for(const [i,[x,z]] of r.lights.entries()){
    const palette=['#974689','#297cdd','#ea336a','#fc9e38','#5e60e9'];
    shine(x,z,club?9:4.6,club?palette[i]+'f0':'#905f3ad6');
  }
  c.globalCompositeOperation='source-over';
  for(const {u,v,w,d,rot} of contacts){
    c.save();c.translate(u,v);c.rotate(rot);
    c.shadowColor='#130e1bcc';c.shadowBlur=9;c.fillStyle='#26131870';
    c.fillRect(-w/2,-d/2,w,d);c.restore();
  }
  const texture=new CanvasTexture(map);texture.flipY=false;
  return texture;
}
const shaderCode=`
{
  vec3 spot=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
  vec2 dx=spot.xz-spaceUV.xy;
  vec2 uv=vec2(dot(dx,spaceUV.zw),dot(dx,vec2(-spaceUV.w,spaceUV.z))*spaceH.w);
  vec2 st=vec2((uv.x-spaceH.x)/spaceH.y,uv.y/spaceH.z);
  vec3 power=texture2D(venueMap,clamp(st,0.,1.)).rgb;
  float y=spot.y-venueFloor;
  float noise=texture2D(inkNoise,uv*.15).r;
  vec3 lit=mix(power,max(power,vec3(.54,.48,.43)),smoothstep(.01,.72,y));
  diffuseColor.rgb*=lit*1.52;
  if(abs(y)<.005){
    vec2 tile=uv/.36;
    if(finish<.5){
      tile=uv*vec2(6.8,.55);
      tile.y+=fract(19.78*sin(floor(tile.x)));
      diffuseColor.rgb*=.84+.29*texture2D(inkNoise,vec2(uv.x*2.2,uv.y*.08)).r;
    }else if(finish<1.5){
      if(mod(floor(tile.x)+floor(tile.y),2.)<1.)diffuseColor.rgb*=vec3(1.57,2.85,3.11);
    }else if(finish<2.5){
      vec2 t=uv*5.;
      vec2 k=vec2(1.,1.73205);
      vec2 a=mod(t,k)-k*.5,b=mod(t+k*.5,k)-k*.5;
      vec2 p=abs(dot(a,a)<dot(b,b)?a:b);
      float edge=max(dot(p,vec2(.5,.866025)),p.x);
      diffuseColor.rgb*=mix(.91,2.15,smoothstep(.438,.493,edge));
    }
    if(finish<1.5||finish>2.5){
      vec2 m=abs(fract(tile)-.5);
      vec2 thin=vec2(.5)-min(fwidth(tile),vec2(.24));
      vec2 seam=smoothstep(thin-vec2(.014),vec2(.5),m);
      diffuseColor.rgb*=.98-.26*max(seam.x,seam.y);
    }
    diffuseColor.rgb*=.85+.27*noise;
    if(finish>3.5)diffuseColor.rgb*=power*vec3(1.12,1.12,2.27);
  }
  if(finish<-.5&&abs(y)<.031&&uv.y>9.54){
    // Reflected Hazell LED banks. Intersect the reflected view ray with the truss
    // plane so the highlight tracks the viewer through a turn. Grain breaks up the lobes.
    vec2 off=spot.xz-cameraPosition.xz;
    vec2 ray=vec2(dot(off,spaceUV.zw),dot(off,vec2(-spaceUV.w,spaceUV.z))*spaceH.w);
    vec2 p=uv+ray*8.84/max(cameraPosition.y-spot.y,.55);
    float end=1.-smoothstep(13.,17.,abs(p.x));
    float bounds=end*(1.-smoothstep(15.3,19.,abs(p.y-28.36)));
    vec2 delta=vec2(mod(abs(p.x)-.5,5.)-2.5,mod(p.y-28.36+2.555,5.11)-2.555);
    float ripple=texture2D(inkNoise,uv*vec2(.41,5.)).r;
    delta+=vec2(.14,.53)*(ripple-.5);
    float d=dot(delta*vec2(1.45,.92),delta);
    float shine=bounds*(.12*exp(-d*.75)+.46*exp(-d*7.3));
    float gloss=smoothstep(1.,18.,length(ray));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.104,.236,.504),gloss*.156);
    diffuseColor.rgb+=vec3(.81,.9,1.07)*shine*(.4+.91*ripple);
  }
  if(finish>3.5){
    diffuseColor.rgb*=vec3(.76,.74,1.38);
    if(uv.y>19.3)diffuseColor.rgb*=1.48;
  }
  if(abs(y-venueCeiling)<.005){
    vec2 grid=abs(fract(uv/vec2(.61,1.22))-.5);
    diffuseColor.rgb*=1.18-.45*smoothstep(.474,.499,max(grid.x,grid.y));
  }
}`;
export function roomMaterial(r,contacts){
  const m=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  if(typeof document!=='undefined'){
    const map=bake(r,contacts);
    m.addEventListener('dispose',()=>map.dispose());
    m.onBeforeCompile=shader=>{
      const uniforms={venueMap:map,spaceUV:new Vector4(r.x,r.z,r.c,r.t),
        spaceH:new Vector4(r.L,r.R-r.L,r.D,r.signum),venueFloor:r.y,venueCeiling:r.H,
        finish:({pepe:0,spot:0,yorkside:3,zeneli:1,sally:2,toads:4})[r.id]??r.finish??3};
      for(const [key,value] of Object.entries(uniforms))shader.uniforms[key]={value};
      const decl='uniform sampler2D venueMap; uniform vec4 spaceUV,spaceH;'+
        'uniform float venueFloor,venueCeiling,finish;';
      shader.fragmentShader=decl+'\n'+shader.fragmentShader.replace('#include <map_fragment>',shaderCode);
    };
    m.customProgramCacheKey=()=>'venue-colour';
  }
  return inked(m,{line:.68,haze:.08});
}
