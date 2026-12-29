// Four metres of tileable aggregate. RG store the tangent gradient, B height and A mineral variation.
import {DataTexture,LinearMipmapLinearFilter,LinearFilter,RepeatWrapping} from 'three';
import {createRng} from '../../core/rng.js';

const size=512;
let cached;
export function aggregateMap(){
  if(cached)return cached;
  const random=createRng(91347);
  const height=new Float32Array(size*size),data=new Uint8Array(height.length*4);
  const index=(x,y)=>(y&511)*size+(x&511);
  const fade=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  const clip=n=>Math.min(255,Math.max(0,n*255));
  const grids=[6,13,29,57,127,251].map(n=>{
    const noise=Float32Array.from({length:n*n},()=>random.next());
    const sample=(x,y)=>noise[(y%n)*n+x%n];
    return (i,j)=>{
      const x=i*n/size,y=j*n/size,a=Math.floor(x),b=Math.floor(y);
      const u=fade(x-a),v=fade(y-b);
      return mix(mix(sample(a,b),sample(a+1,b),u),mix(sample(a,b+1),sample(a+1,b+1),u),v);
    };
  });
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=index(x,y);
    let ridge=0,weight=1,amp=.28;
    for(const sample of grids){
      const n=1-Math.abs(2*sample(x,y)-1);
      const gain=n*n*weight;
      ridge+=amp*gain;
      weight=.39+.61*Math.min(1,gain*2);
      amp*=.77;
    }
    const grain=random.next();
    height[i]=.16+ridge*.78+grain*.16;
    data[i*4+3]=clip(grain*.67+.33*grids[4](x,y));
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=index(x,y);
    data[i*4]=clip(.5+(height[index(x-1,y)]-height[index(x+1,y)])*1.36);
    data[i*4+1]=clip(.5+(height[index(x,y-1)]-height[index(x,y+1)])*1.36);
    data[i*4+2]=clip(height[i]);
  }
  cached=new DataTexture(data,size,size);
  cached.wrapS=cached.wrapT=RepeatWrapping;
  cached.generateMipmaps=true;
  cached.anisotropy=4;
  cached.minFilter=LinearMipmapLinearFilter;
  cached.magFilter=LinearFilter;
  cached.needsUpdate=true;
  return cached;
}

export const ROAD_TOP=`
uniform sampler2D aggregate;
uniform vec4 contactPoint[8],contactAxis[8];
uniform int contactCount;

vec4 roadDetail(vec2 uv,vec3 v,float scale){
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  vec4 tex=textureGrad(aggregate,uv,dx,dy);
  if(scale<=.0001)return tex;
  vec2 p=uv,stepUV=scale*v.xz/max(.24,v.y)/10.;
  float gap=1.-tex.b;
  for(int i=1;i<=10;i++){
    p-=stepUV;
    vec4 nextTex=textureGrad(aggregate,p,dx,dy);
    float d=1.-nextTex.b-float(i)*.1;
    if(d<=0.)return mix(tex,nextTex,gap/max(.0001,gap-d));
    gap=d;
    tex=nextTex;
  }
  return tex;
}
`;

export const ROAD_FINISH=`
if(N.y>.75){
  vec2 uv=P.xz*.25;
  float closeUp=inkCompact>.5?0.:1.-smoothstep(4.,15.,distanceToEye);
  vec4 grit=roadDetail(uv,V,closeUp*mix(.0016,.008,dirtRoad));
  vec4 large=texture2D(aggregate,uv*.206);
  vec4 variation=texture2D(inkNoise,P.xz*.024);
  float grain=(grit.a-.5)*.69+(grit.b-.44)*.8+(large.a-.5)*.34;
  float aggregateHeight=grit.b*.42+large.b*.25+variation.a*.33;
  // The larger world tiles include sloped, porous ground outside the paved network.
  float drainage=terrainRoad*smoothstep(.012,.21,1.-N.y);
  float soaked=clamp(.11*roadWeather.x+.53*roadWeather.y+.38*roadWeather.z*dirtRoad,0.,1.);
  float fillLevel=.18+.106*roadWeather.x-.083*dirtRoad;
  float puddle=(1.-drainage)*smoothstep(.0,.9,roadWeather.x)*
    (1.-smoothstep(fillLevel-.047,fillLevel+.06,aggregateHeight));
  vec2 trackUV=(P.xz-trackOrigin)/WINDOW_METRES.;
  float track=0.;
  if(dirtRoad>.5 && all(lessThan(abs(trackUV-.5),vec2(.496)))){
    track=texture2D(wheelMap,trackUV).r;
    puddle=max(puddle,soaked*track*.62);
  }
  vec2 gradient=(grit.rg-.5)*1.35+(large.rg-.5)*.51;
  gradient*=mix(.54,1.16,dirtRoad)*(1.-puddle*.95);
  vec2 rings=texture2D(inkNoise,P.xz*.33+vec2(.02,.07)*roadWeather.w).rg;
  gradient+=(rings-.5)*puddle*roadWeather.y*.164;
  N=normalize(N+vec3(gradient.x,0.,gradient.y));
  base*=max(.27,1.+grain+(variation.a-.5)*.42);
  base*=1.-.42*soaked;
  base*=1.-.47*track;
  base=mix(base,base*vec3(.39,.45,.52),puddle);
  rough=mix(clamp(.81+.19*grain-.29*soaked,.3,.96),.105+.085*roadWeather.y,puddle);
  coat=max(.15*soaked,puddle*.94);
  surfaceReflect=clamp(.12*soaked+.73*puddle,0.,.8);
  ao*=clamp(.69+.62*aggregateHeight,.6,1.);
  for(int i=0;i<8;i++){
    if(i>=contactCount)break;
    vec3 delta=P-contactPoint[i].xyz;
    if(abs(delta.y)>1.9)continue;
    vec4 axis=contactAxis[i];
    vec2 q=vec2(dot(delta.xz,axis.xy),dot(delta.xz,vec2(axis.y,-axis.x)))*axis.zw;
    float footprint=dot(q*q,q*q);
    float under=(1.-smoothstep(.14,1.8,footprint))*(1.-smoothstep(.19,1.9,abs(delta.y)));
    ao*=1.-under*.76;
    direct*=1.-under*.74;
  }
}
`;
