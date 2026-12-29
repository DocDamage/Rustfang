import {forestFloor} from './timber-forest.js';
// Evaluating road ribbons at the fragment's world position avoids decal flicker on banks and hills.
// Only upload segments intersecting this tile. Neighbouring tiles share the same arc-length origin.
import { Vector4,DataTexture,FloatType,RGBAFormat } from 'three';
export function ribbonSegments(roads,{x,z,w,l}){
  const lines=[],sizes=[],profiles=[];
  for(const {path,width,sections,divided} of roads){
    let arc=0,k=0;
    const r=width*.5+8;
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],length=Math.hypot(c-a,d-b);
      if(!length)continue;
      if(Math.max(a,c)+r>=x&&Math.max(b,d)+r>=z&&Math.min(a,c)-r<=x+w&&Math.min(b,d)-r<=z+l){
        lines.push(new Vector4(a,b,(c-a)/length,(d-b)/length));
        while(sections&&k+1<sections.length&&sections[k+1].first<=i-1)k++;
        const q=sections?.[k];
        sizes.push(new Vector4((q?.width??width)*.5,length,arc,q?(divided?1:2):0));
        profiles.push(q);
      }
      arc+=length;
    }
  }
  return {lines,sizes,profiles};
}
const top=`
varying float worldWet;
uniform float inkTime;
uniform highp sampler2D ribbons;
uniform int segments;
float stripe(float d,float r,float aa){
  return 1.-smoothstep(r-aa*.6,r+aa*.6,d);
}
float wildGround=0.;
vec3 pavement(vec3 paint,vec2 p,vec4 noise){
  int row=0;float side=0.,kind=0.;
  float edge=100.,second=100.,s=0.,d=0.,w=1.;
  float aa=max(.025,length(fwidth(p)));
  for(int i=0;i<segments;i++){
    vec4 line=texelFetch(ribbons,ivec2(0,i),0),size=texelFetch(ribbons,ivec2(1,i),0);
    vec2 offset=p-line.xy;
    float along=clamp(dot(offset,line.zw),0.,size.y);
    float dist=length(offset-along*line.zw);
    float delta=dist-size.x;
    if(delta<edge){
      second=edge;
      edge=delta;
      s=along+size.z;
      d=dist;
      w=size.x;row=i;side=dot(offset,vec2(line.w,-line.z));kind=size.w;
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
    float gutter=kind==1.?1.05:4.5;
    float lanes=w>12.?3.:2.;
  #else
    vec3 verge=vec3(.26,.215,.147)*(1.+grain*1.8);
    float gutter=1.6+noise.r*1.3;
    float lanes=1.;
  #endif
  wildGround=smoothstep(gutter-.57,gutter+.85,edge);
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
  if(kind>0.){
    vec4 a=texelFetch(ribbons,ivec2(2,row),0);
    vec4 b=texelFetch(ribbons,ivec2(3,row),0);
    vec4 c=texelFetch(ribbons,ivec2(4,row),0);
    side-=c.z;
    float shoulder=abs(side)-c.x*.5;
    road*=1.-.13*smoothstep(.0,.24,shoulder);
    road*=1.-.18*stripe(abs(shoulder-.14),.028,aa);
    float start=-c.x*.5,dist=100.;
    for(int j=0;j<7;j++){
      start+=j<4?a[j]:b[j-4];
      if(start<c.x*.5-.1)dist=min(dist,abs(side-start));
    }
    edgeLine=stripe(abs(shoulder+.10),.08,aa);
    dashed=stripe(dist,.08,aa)*step(fract(s/12.192),.25);
    center=kind==1.?step(0.,side*c.w)*edgeLine:stripe(abs(side-c.y),.09,aa);
  }
  float fade=1.-smoothstep(.42,2.2,aa);
  road=mix(road,vec3(.84,.81,.72),max(dashed,edgeLine)*clear*fade);
  road=mix(road,vec3(.95,.52,.09),center*clear*fade);
  return mix(road,ground,smoothstep(-aa*.6,aa*.6,edge));
}
`;
const body=`
vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
vec4 surfaceNoise=texture2D(inkNoise,pos*.17);
#ifdef GRIFTWORLD
  vec2 plaza=mod(pos+155.,310.)-155.;
  float lane=min(abs(plaza.x),abs(plaza.y));
  float widthAA=max(.03,length(fwidth(pos)));
  vec2 cell=abs(fract(pos*.5)-.5);
  float grout=stripe(min(cell.x,cell.y),.02,.5*widthAA)*(1.-smoothstep(.18,.7,widthAA));
  diffuseColor.rgb*=1.-.25*grout;
  if(lane<11.&&max(abs(pos.x),abs(pos.y))<465.){
    float ring=length(plaza);
    float rim=stripe(abs(lane-9.),.3,widthAA);
    float medallion=stripe(abs(ring-7.),.55,widthAA);
    float rays=step(ring,6.)*step(0.,cos(12.*atan(plaza.y,plaza.x+.0001)));
    float dots=stripe(abs(lane-7.5),.35,widthAA)*step(.5,fract((pos.x+pos.y)*.28));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.09,.12),clamp(rim+medallion+.52*rays,0.,1.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.78,.17),dots);
  }
#endif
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
// A collapse changes the terrain and its shadows, not the surveyed lane
// profiles. Retain the packed CPU data for recent tiles only. Each material
// still owns its GPU texture and disposes it when the tile streams out.
const laneTiles=new WeakMap();
export function tileRibbons(plan,area){
  let cache=laneTiles.get(plan);
  if(!cache){cache=new Map();laneTiles.set(plan,cache);}
  const key=[area.x,area.z,area.w,area.l].join(',');
  const old=cache.get(key);
  if(old&&old.source===plan.roads&&old.length===plan.roads?.length&&old.child===plan.nycPlan&&
      old.inland===plan.inland&&old.sound===plan.soundStreetAt){
    cache.delete(key);cache.set(key,old);
    return old;
  }
  const base=plan.baseStreetAt&&area.x%250===0&&area.z%250===0&&area.w<=250&&area.l<=250
    ?plan.baseStreetAt(area.x,area.z):plan.soundBase;
  const city=plan.nyc??plan.rio;
  const source=city?(city.streets.get(area.x/250*1000+area.z/250)??[]):plan.roads;
  const roads=plan.soundStreetAt?plan.soundStreetAt(area.x,area.z).concat(base):source;
  const {lines,sizes,profiles}=ribbonSegments(roads,area);
  if(plan.nycPlan){
    const {dx,dz,nyc}=plan.nycPlan,x=area.x-dx,z=area.z-dz;
    const local=ribbonSegments(nyc.streets.get(x/250*1000+z/250)??[],{...area,x,z});
    for(const v of local.lines){v.x+=dx;v.y+=dz;}
    lines.push(...local.lines);sizes.push(...local.sizes);profiles.push(...local.profiles);
  }
  if(plan.inland){
    const streets=new Set();
    for(let i=Math.floor(area.x/250);i<Math.ceil((area.x+area.w)/250);i++)
      for(let j=Math.floor(area.z/250);j<Math.ceil((area.z+area.l)/250);j++)
        for(const road of plan.inland.cells.get(i*4096+j)??[])streets.add(road);
    const local=ribbonSegments(streets,area);
    lines.push(...local.lines);sizes.push(...local.sizes);profiles.push(...local.profiles);
  }
  if(plan.parkRoads){
    const access=ribbonSegments(plan.schoolRoads?plan.parkRoads.concat(plan.schoolRoads):plan.parkRoads,area);
    lines.push(...access.lines);sizes.push(...access.sizes);profiles.push(...access.profiles);
  }
  const pixels=new Float32Array(Math.max(1,lines.length)*20);
  lines.forEach((line,i)=>{
    const at=i*20;
    line.toArray(pixels,at);sizes[i].toArray(pixels,at+4);
    const lanes=profiles[i]?.lanes;
    if(!lanes)return;
    pixels.set(lanes,at+8);
    pixels[at+16]=lanes.reduce((a,b)=>a+b,0);
    pixels[at+18]=profiles[i].offset??0;
    pixels[at+19]=profiles[i].flow??1;
    pixels[at+17]=lanes.slice(0,Math.floor(lanes.length/2)).reduce((a,b)=>a+b,0)-pixels[at+16]/2;
  });
  const data={pixels,count:lines.length,source:plan.roads,length:plan.roads?.length,
    child:plan.nycPlan,inland:plan.inland,sound:plan.soundStreetAt};
  cache.set(key,data);
  if(cache.size>96)cache.delete(cache.keys().next().value);
  return data;
}
export function paintSurface(material,area,plan){
  const {pixels,count}=tileRibbons(plan,area);
  const texture=new DataTexture(pixels,5,Math.max(1,count),RGBAFormat,FloatType);
  texture.needsUpdate=true;
  material.addEventListener('dispose',()=>texture.dispose());
  material.defines={...material.defines};
  if(plan.stage.theme==='gilded'||plan.streamTerrain)material.defines.BOULEVARD=1;
  if(plan.stage.theme==='vegas')material.defines.VEGAS=1;
  if(plan.resort)material.defines.GRIFTWORLD=1;
  const forest=plan.stage.theme==='timber'&&typeof document!=='undefined';
  material.onBeforeCompile=shader=>{
    shader.uniforms.ribbons={value:texture};shader.uniforms.segments={value:count};
    shader.vertexShader='attribute float wet; varying float worldWet;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nworldWet=wet;');
    if(forest)shader.fragmentShader=shader.fragmentShader.replace('// RF_FINISH',forestFloor+'\n// RF_FINISH');
    shader.fragmentShader=top+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+body);
  };
  material.customProgramCacheKey=()=>forest?'timber-floor':'road-ribbons';
}
