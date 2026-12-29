// Wind translates the same density field for the main view, water, cube probes and split cameras.
export const CLOUDS=`
varying vec3 skyRay;
uniform vec4 air,sun;
uniform float layers;
uniform sampler2D cloudMap;
uniform highp sampler3D vaporCells;
uniform float timber;

float vapor(vec3 p,float h,float lod){
  vec2 uv=p.xz*.00039;
  vec4 field=textureLod(cloudMap,uv+.01,lod);
  vec3 warped=p*vec3(.0029,.0039,.0029)+.26*vec3(field.g,field.a,field.r);
  vec2 cells=textureLod(vaporCells,warped,lod).rg;
  float bulk=.7*field.r+.15+air.z*.41;
  float edge=(cells.x-.5)*.52+(cells.y-.49)*.21+(field.a-.51)*.19;
  if(layers>14.&&lod<1.3)edge+=.13*(textureLod(vaporCells,warped.yzx*2.51,lod+.36).r-.5);
  float middle=h-.42+.07*field.g;
  float profile=.49*middle*middle;
  float floorFade=smoothstep(.0,.16,h);
  float boundary=floorFade*(1.-smoothstep(.71,1.,h));
  float softness=.077+.043*lod;
  return boundary*smoothstep(.665-softness,.665+softness,bulk+edge-profile);
}

vec3 mountainSky(vec3 sky,vec3 ray,float day,vec3 sunDir,vec3 mist){
  if(timber<.5||ray.y>.42)return sky;
  vec2 p=normalize(ray.xz+vec2(.00001));
  vec3 hills=textureLod(cloudMap,p*.49+.7,0.).rgb;
  float altitude=ray.y+.025;
  float peaks=.26*hills.g+.12*hills.r+.055*hills.b;
  float snow=smoothstep(.184,.284,altitude+.079*(hills.b-.5));
  vec3 flank=textureLod(cloudMap,p*.49+.7+vec2(p.y,-p.x)*.004,0.).rgb;
  float slope=dot(flank-hills,vec3(.12,.26,.055));
  float lit=clamp(.48+dot(sunDir.xz,vec2(p.y,-p.x))*slope*33.+.29*sunDir.y,0.,1.);
  vec3 rock=mix(vec3(.061,.106,.147),vec3(.72,.83,.89),snow*lit);
  vec3 alpine=mix(rock*day,mist,.38);
  sky=mix(sky,alpine,1.-smoothstep(peaks-.005,peaks+.005,altitude));
  float low=.117*hills.r+.051*hills.g+.036*hills.b;
  vec3 ridge=mix(vec3(.048,.079,.093)*day,mist,.24);
  sky=mix(sky,ridge,1.-smoothstep(low-.004,low+.004,altitude));
  return mix(mist,sky,smoothstep(-.008,.086,ray.y));
}

vec3 atmosphere(vec3 r){
  vec3 l=normalize(sun.xyz);
  float light=smoothstep(-.15,.12,l.y),warm=1.-smoothstep(-.02,.36,abs(l.y));
  float mu=max(0.,dot(r,l)),moon=max(0.,dot(r,-l));
  float horizon=exp(-max(.0,r.y)*3.93);
  float storm=smoothstep(.38,.95,air.z);
  vec3 solar=mix(vec3(1.,.946,.86),vec3(1.,.514,.218),warm);
  vec3 haze=mix(vec3(.006,.011,.027),mix(vec3(.65,.81,1.),vec3(1.23,.54,.28),warm),light);
  haze=mix(haze,vec3(.46,.525,.61)*sun.w,storm*.82);
  vec3 zenith=mix(vec3(.001,.004,.016),vec3(.048,.158,.39),light);
  vec3 sky=mix(zenith,haze,horizon);
  sky+=light*solar*(.292*pow(mu,13.)+.61*pow(mu,375.)+16.*smoothstep(.99993,.999991,mu));
  sky+=(1.-light)*vec3(.68,.78,1.)*(.068*pow(moon,99.)+2.2*smoothstep(.99991,.999983,moon));

  float above=smoothstep(.008,.162,r.y);
  if(above>0.&&cameraPosition.y<379.){
    vec3 origin=cameraPosition-vec3(air.x,0.,air.y);
    float start=max(0.,245.-origin.y),end=379.-origin.y;
    float span=(end-start)/max(.048,r.y);
    float along=start/max(.048,r.y);
    vec3 scatter=vec3(0.);
    float trans=1.;
    float stride=span/layers;
    float lod=clamp(log2(max(1.,.054*stride)),0.,2.55);
    vec3 hash=fract(vec3(gl_FragCoord.xyx)*vec3(.1031,.103,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    float jitter=fract((hash.x+hash.y)*hash.z);
    float phase=.29+.74*pow(mu,8.)+1.57*pow(mu,68.);
    for(int i=0;i<22;i++){
      if(float(i)>=layers||trans<.018)break;
      float t=along+(float(i)+.5+(jitter-.5)*.19)*stride;
      vec3 p=origin+r*t;
      float h=(p.y-245.)/134.;
      float d=vapor(p,h,lod);
      if(d<.007)continue;
      float occlusion=.6*d;
      if(layers>8.){
        occlusion+=vapor(p+l*31.,h+l.y*.231,lod+.42);
        if(layers>14.)occlusion+=.89*vapor(p+l*86.,h+l.y*.642,lod+.84);
      }else occlusion+=.65*d;
      float shadow=exp(-occlusion*1.49);
      vec3 bounce=mix(vec3(.098,.122,.177),vec3(.79,.836,.922),smoothstep(-.13,.83,h));
      vec3 rim=solar*(.125+shadow*(1.03+phase))*light*(1.-.84*storm);
      float extinction=exp(-d*.033*min(47.,stride));
      scatter+=trans*(1.-extinction)*(bounce*sun.w+rim)*(1.-.31*air.w);
      trans*=extinction;
    }
    sky=mix(sky,scatter+trans*sky,above*(1.-.48*horizon));
  }
  sky=mountainSky(sky,r,sun.w,l,haze);
  return mix(sky,haze,clamp(air.w*.72+1.-smoothstep(-.09,.055,r.y),0.,1.));
}
`;
