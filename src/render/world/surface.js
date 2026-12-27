// Evaluating road ribbons at the fragment's world position avoids decal flicker on banks and hills.
// Only upload segments intersecting this tile. Neighbouring tiles share the same arc-length origin.
import { Vector4 } from 'three';
export function ribbonSegments(roads,{x,z,w,l}){
  const lines=[],sizes=[];
  for(const {path,width} of roads){
    let arc=0;
    const r=width*.5+8;
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],length=Math.hypot(c-a,d-b);
      if(!length)continue;
      if(Math.max(a,c)+r>=x&&Math.max(b,d)+r>=z&&Math.min(a,c)-r<=x+w&&Math.min(b,d)-r<=z+l){
        lines.push(new Vector4(a,b,(c-a)/length,(d-b)/length));
        sizes.push(new Vector4(width*.5,length,arc,0));
      }
      arc+=length;
    }
  }
  return {lines,sizes};
}
const top=`
varying float worldWet;
uniform float inkTime;
uniform vec4 ribbonLine[RIBBONS];
uniform vec4 ribbonSize[RIBBONS];
float stripe(float d,float r,float aa){
  return 1.-smoothstep(r-aa*.6,r+aa*.6,d);
}
vec3 pavement(vec3 paint,vec2 p,vec4 noise){
  float edge=100.,second=100.,s=0.,d=0.,w=1.;
  float aa=max(.025,length(fwidth(p)));
  for(int i=0;i<RIBBONS;i++){
    vec4 line=ribbonLine[i],size=ribbonSize[i];
    vec2 offset=p-line.xy;
    float along=clamp(dot(offset,line.zw),0.,size.y);
    float dist=length(offset-along*line.zw);
    float delta=dist-size.x;
    if(delta<edge){
      second=edge;
      edge=delta;
      s=along+size.z;
      d=dist;
      w=size.x;
    }else second=min(second,delta);
  }
  float grain=dot(noise.xyz,vec3(.24,.18,.31))-.365;
  vec3 grit=paint*(1.+grain*.93);
  #ifdef VEGAS
    vec3 verge=vec3(.125,.089,.14)*(1.+grain);
    verge+=vec3(.38,.048,.11)*stripe(abs(edge-.22),.19,aa);
    float gutter=5.;
    float lanes=w>15.?4.:2.;
  #elif defined(BOULEVARD)
    vec3 verge=vec3(.53,.425,.32);
    float joint=abs(fract(s*.42)-.5);
    verge*=1.-.18*stripe(joint,.016,aa*.4);
    verge=mix(verge,vec3(.77,.68,.57),stripe(abs(edge-.23),.23,aa));
    float gutter=4.5;
    float lanes=w>12.?3.:2.;
  #else
    vec3 verge=vec3(.26,.215,.147)*(1.+grain*1.8);
    float gutter=1.6+noise.r*1.3;
    float lanes=1.;
  #endif
  vec3 ground=mix(verge,grit,smoothstep(gutter-aa,gutter+aa,edge));
  float clear=smoothstep(-1.,1.,second);
  float divider=abs(fract(d*lanes/w+.5)-.5)*w/lanes;
  float tracks=abs(abs(fract(d*lanes/w)-.5)*w/lanes-1.3);
  vec3 road=vec3(.083,.096,.122)*(1.+grain-.16*stripe(tracks,.37,aa));
  #ifdef VEGAS
    road*=vec3(.57,.5,.82);
    float wash=.5+.5*sin(s*.141+noise.r*.9);
    road+=mix(vec3(.13,.008,.037),vec3(.004,.07,.12),wash)*exp(-abs(edge)*.19);
  #endif
  float edgeLine=stripe(abs(edge+.55),.095,aa);
  float dashed=stripe(divider,.095,aa)*step(1.,d)*step(1.1,-edge)*step(fract(s*.125),.44);
  float center=stripe(abs(d-.19),.086,aa);
  float fade=1.-smoothstep(.42,2.2,aa);
  road=mix(road,vec3(.84,.81,.72),max(dashed,edgeLine)*clear*fade);
  road=mix(road,vec3(.95,.52,.09),center*clear*fade);
  return mix(road,ground,smoothstep(-aa*.6,aa*.6,edge));
}
`;
const body=`
vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
vec4 surfaceNoise=texture2D(inkNoise,pos*.17);
vec3 dry=pavement(diffuseColor.rgb,pos,surfaceNoise);
float swell=texture2D(inkNoise,pos*vec2(.015,.094)+vec2(.015,.042)*inkTime).a;
float wave=texture2D(inkNoise,pos*vec2(.037,.21)-vec2(.012,.025)*inkTime).r;
float foam=smoothstep(.63,.71,.52*swell+.48*wave);
vec3 river=mix(vec3(.017,.164,.207),vec3(.048,.361,.366),smoothstep(.38,.63,swell));
river+=vec3(.26,.28,.26)*foam;
river+=vec3(.25,.32,.33)*(1.-smoothstep(.34,.94,worldWet));
#ifdef VEGAS
  float radius=length((pos-vec2(-148.,223.))/vec2(110.,161.));
  float lake=1.-smoothstep(.995,1.005,radius);
  river=mix(vec3(.013,.042,.14),vec3(.02,.39,.47),wave*.82+swell*.26);
  river+=vec3(.66,.16,.36)*pow(wave,5.);
  diffuseColor.rgb=mix(dry,river,lake);
#else
  diffuseColor.rgb=mix(dry,river,smoothstep(.25,.45,worldWet));
#endif
`;
export function paintSurface(material,area,plan){
  const {lines,sizes}=ribbonSegments(plan.roads,area);
  const n=2**Math.ceil(Math.log2(Math.max(1,lines.length)));
  while(lines.length<n){lines.push(new Vector4(0,0,0,0));sizes.push(new Vector4(-200,0,0,0));}
  material.defines={...material.defines,RIBBONS:n};
  if(plan.stage.theme==='gilded'||plan.streamTerrain)material.defines.BOULEVARD=1;
  if(plan.stage.theme==='vegas')material.defines.VEGAS=1;
  material.onBeforeCompile=shader=>{
    shader.uniforms.ribbonLine={value:lines};shader.uniforms.ribbonSize={value:sizes};
    shader.vertexShader='attribute float wet; varying float worldWet;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nworldWet=wet;');
    shader.fragmentShader=top+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+body);
  };
  material.customProgramCacheKey=()=>'road-ribbons';
}
