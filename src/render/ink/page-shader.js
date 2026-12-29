// Camera effects operate on scene-linear radiance. The final sheet is display encoded.
import { PANELS } from '../../config/comic.js';
import { MARK } from '../../config/ink.js';

export const PAGE_VERTEX = `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const PAGE_FRAGMENT = `
precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 page;
uniform sampler2D tColor,tInk,tNoise,tGlare;
uniform highp sampler2D tDepth;
uniform vec2 uSize,uUsed,uClip;
uniform float uTime,uTan,uPenSize,uPanel,uAnyBurn,uBlur,uMotion,uExposure;
uniform int uLevel;
uniform float uSubmerged;
uniform vec4 uImpact;
uniform vec3 uEdges[4];
uniform float uBurn[${MARK.most}];
uniform vec3 uMarks[${MARK.most}];
uniform vec3 sunScreen;

vec2 inside(vec2 p){
  vec2 border=.5/uSize;
  return clamp(p,border,uUsed-border);
}
vec3 radiance(vec2 p){return textureLod(tColor,inside(p),0.).rgb;}
vec4 tags(vec2 p){return textureLod(tInk,inside(p),0.);}
float depth(vec2 p){
  float z=textureLod(tDepth,inside(p),0.).r;
  return uClip.x*uClip.y/(uClip.y-z*(uClip.y-uClip.x));
}
vec3 positionAt(vec2 p){
  return vec3((p-.5*uUsed)*uSize*uTan,1.)*depth(p);
}
vec3 derivative(vec2 p,vec2 d,vec3 center){
  vec3 a=positionAt(p+d)-center,b=center-positionAt(p-d);
  return abs(a.z)<abs(b.z)?a:b;
}
// Reduce self-occlusion on sloped surfaces. Reject geometry outside the local depth range.
float occlusion(vec2 uv,vec3 pos,vec3 n){
  float span=clamp(pos.z*uTan*23.,.21,1.42);
  vec2 stride=clamp(span/(pos.z*uTan),2.,32.)/uSize;
  vec2 dir=vec2(.874,.486);
  float ao=0.;
  int count=uLevel>=3?5:10;
  for(int i=0;i<10;i++){
    if(i>=count)break;
    float t=(float(i)+.75)/float(count);
    vec3 v=positionAt(inside(uv+stride*t*dir))-pos;
    float d=length(v);
    ao+=max(0.,dot(n,v)/max(.002,d)-.095)*(1.-smoothstep(.07*span,span,d));
    dir=mat2(-.737,.676,-.676,-.737)*dir;
  }
  return 1.-min(.64,ao*(2.7/float(count)));
}
// View space with positive depth. Only accept a hit when the ray crosses a visible surface.
vec3 reflection(vec3 color,vec3 pos,vec3 n,float weight){
  vec3 v=normalize(pos),r=reflect(v,n);
  vec3 start=pos+n*max(.032,.003*pos.z);
  float previous=-1.;
  for(int i=1;i<=22;i++){
    float t=float(i)*(.044+.032*float(i));
    vec3 q=start+r*t;
    if(q.z<uClip.x)break;
    vec2 p=.5*uUsed+q.xy/(q.z*uSize*uTan);
    vec2 edge=min(p,uUsed-p)/uUsed;
    float border=min(edge.x,edge.y);
    if(border<=0.)break;
    float gap=q.z-depth(p);
    if(previous<0. && gap>=0. && gap<.08+.08*t){
      float confidence=smoothstep(.0,.125,border)*(1.-smoothstep(8.,16.,t));
      float fresnel=.21+.79*pow(1.-clamp(-dot(n,v),0.,1.),3.);
      return mix(color,radiance(p),weight*confidence*fresnel);
    }
    previous=gap;
  }
  return color;
}
vec3 lens(vec2 p){
  vec2 uv=p/uUsed,y=vec2(0.,1./float(textureSize(tGlare,0).y));
  vec3 halo=texture(tGlare,uv).rgb*.37;
  halo+=(texture(tGlare,uv+y).rgb+texture(tGlare,uv-y).rgb)*.22;
  halo+=(texture(tGlare,uv+2.*y).rgb+texture(tGlare,uv-2.*y).rgb)*.095;
  return halo*1.32;
}

void main(){
  if(uPanel==1.){
    float margin=1e5;
    for(int i=0;i<4;i++)margin=min(margin,dot(gl_FragCoord.xy/uPenSize,uEdges[i].xy)-uEdges[i].z);
    if(margin<0.)discard;
    if(margin<${Number(PANELS.gutter).toFixed(2)}){page=vec4(.018,.02,.024,1.);return;}
  }
  vec2 p=vUv*uUsed,dx=vec2(1./uSize.x,0.),dy=vec2(0.,1./uSize.y);
  if(uSubmerged>0.){
    vec2 drift=texture(tNoise,p*vec2(.81,.91)+uTime*.038).rg-.5;
    p=inside(p+drift*.006*uMotion);
  }
  vec3 fire=vec3(0.);
  if(uAnyBurn>.5){
    vec2 noise=texture(tNoise,p*vec2(4.,1.9)-vec2(.0,uTime*.52)).rg-.5;
    vec2 source=p-dy*(18.+noise.y*23.)*uPenSize;
    int id=int(round((tags(source).r*255.-${MARK.machine}.)/${MARK.step}.));
    if(id>=0 && id<${MARK.most} && uBurn[id]>0. && depth(source)<depth(p)+1.3){
      p=inside(p+noise*5.*uPenSize/uSize*uMotion);
      fire=mix(vec3(1.,.22,.034),uMarks[id],.075)*uBurn[id]*smoothstep(.01,.41,noise.x);
    }
  }
  vec3 pos=positionAt(p),color=radiance(p);
  vec4 data=tags(p);
  if(pos.z<min(uClip.y*.96,128.)){
    vec3 norm=cross(derivative(p,dy,pos),derivative(p,dx,pos));
    vec3 n=norm*inversesqrt(max(dot(norm,norm),1.e-14));
    color*=occlusion(p,pos,n);
    if(data.g>.022 && uLevel<2)color=reflection(color,pos,n,data.g);
  }
  float tag=round(data.r*255.);
  bool driver=tag>=${MARK.driver}. && tag<${MARK.driver+MARK.step*MARK.most}.;
  if(uBlur>0. && (data.r>.773 || driver)){
    vec2 travel=(data.ba-.5)*uBlur*uUsed*.11;
    float pixels=length(travel*uSize);
    if(pixels>1.){
      travel*=min(1.,16./pixels);
      vec3 sum=color*2.;
      float count=2.;
      for(int i=1;i<=5;i++){
        vec2 q=p-travel*(float(i)*.2);
        if(abs(tags(q).r-data.r)<.009 && abs(depth(q)-pos.z)<max(.24,.064*pos.z)){
          sum+=radiance(q);
          count+=1.;
        }
      }
      color=sum/count;
    }
  }
  if(uLevel<3)color+=lens(p);
  if(sunScreen.z>.0){
    vec2 d=(vUv-sunScreen.xy)*uUsed*uSize/uSize.y;
    float sun=depth(sunScreen.xy*uUsed);
    float open=smoothstep(.5,.92,sun/uClip.y);
    color+=vec3(1.,.74,.48)*sunScreen.z*open*.087*exp(-5.*length(d));
  }
  color+=fire;
  if(uSubmerged>0.){
    vec3 trans=exp(-vec3(.28,.093,.058)*(pos.z+uSubmerged*.42));
    float light=exp(-.085*uSubmerged);
    vec2 sediment=texture(tNoise,p*3.2+vec2(.018,.04)*uTime).ba;
    vec3 scatter=vec3(.014,.149,.17)*(.65+.31*vUv.y);
    color=mix(scatter,color,trans)*light;
    color+=light*.05*smoothstep(.76,.89,sediment.x)*sediment.y;
  }
  if(uImpact.x>0.){
    float flash=exp(-3.5*length(vUv-uImpact.zw))*uImpact.x;
    color+=flash*(uImpact.y<.5?vec3(.89,.165,.062):vec3(1.,.85,.59));
  }
  vec3 x=clamp(color*uExposure,0.,128.);
  vec3 mapped=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
  page=sRGBTransferOETF(vec4(clamp(mapped,0.,1.),1.));
}
`;
