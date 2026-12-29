// Shared linear-light surface model. Local material coordinates travel with rigid and skinned parts.
export const TONE_TOP = `
uniform sampler2D inkNoise;
uniform vec3 inkPen;
uniform float inkCompact;
uniform vec3 inkSun;
uniform vec3 inkShadeTint;
uniform vec3 inkRoom;
uniform vec3 inkRoomShade;
uniform vec4 inkRoomLow[4];
uniform vec4 inkRoomHigh[4];
uniform float inkLift;
uniform float inkStroke;
uniform vec4 climate;
uniform vec4 lightPos[8];
uniform vec4 lightRGB[8];
uniform vec4 lightAxis[8];
uniform int lampCount;

vec2 inkPlane(vec3 p,vec3 n){
  vec3 a=abs(n);
  if(a.y>=a.x&&a.y>=a.z)return p.xz;
  return a.x>a.z?p.zy:p.xy;
}

bool inkIndoors(vec3 p){
  for(int i=0;i<4;i++){
    vec4 lo=inkRoomLow[i],hi=inkRoomHigh[i];
    if(p.y<=lo.y||p.y>=hi.y)continue;
    vec2 halfSize=(hi.xz-lo.xz)*.5;
    vec2 offset=p.xz-lo.xz-halfSize;
    if(hi.w!=0.||lo.w!=0.)offset=mat2(hi.w,lo.w,-lo.w,hi.w)*offset;
    if(all(lessThan(abs(offset),halfSize)))return true;
  }
  return false;
}

// Sample consecutive, texel-stabilized shadow volumes. Blend inside the outgoing border.
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
float coverage(vec4 h){
  vec3 edge=abs(h.xyz/h.w-.5);
  return 1.-smoothstep(.409,.492,max(edge.x,max(edge.y,edge.z)));
}
float visibility(){
  float strength=0.,total=0.;
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
    {
      vec4 h=vDirectionalShadowCoord[i];
      float w=coverage(h)*(1.-strength);
      if(w>.001){
        DirectionalLightShadow s=directionalLightShadows[i];
        total+=w*getShadow(directionalShadowMap[i],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,h);
        strength+=w;
      }
    }
  }
  #pragma unroll_loop_end
  return total+1.-strength;
}
#endif

// Trowbridge-Reitz distribution with correlated Smith masking, Schlick Fresnel.
float grazing(float c){
  float a=1.-clamp(c,0.,1.);
  return a*a*a*a*a;
}
float lobe(float nh,float nv,float nl,float rough){
  float a=rough*rough,a2=a*a;
  float d=nh*nh*(a2-1.)+1.;
  float gv=nl*sqrt(nv*nv*(1.-a2)+a2);
  float gl=nv*sqrt(nl*nl*(1.-a2)+a2);
  return .5*a2/max(.000001,PI*d*d*(gv+gl));
}
vec3 surfaceLight(vec3 n,vec3 v,vec3 l,vec3 base,vec3 f0,float rough,float coat){
  float nl=max(dot(n,l),0.),nv=max(dot(n,v),.002);
  vec3 h=normalize(l+v);
  float nh=max(dot(n,h),0.),vh=dot(v,h);
  float g=grazing(vh);
  vec3 f=mix(f0,vec3(1.),g);
  vec3 radiance=base*(1.-f)*RECIPROCAL_PI+f*lobe(nh,nv,nl,rough);
  if(coat>0.){
    float cf=coat*(.04+.96*g);
    radiance=radiance*(1.-cf)+cf*lobe(nh,nv,nl,.156);
  }
  return nl*radiance;
}

vec3 localLighting(vec3 p,vec3 n,vec3 v,vec3 base,vec3 f0,float r,float coat){
  vec3 result=vec3(0.);
  for(int j=0;j<8;j++){
    if(j>=lampCount)break;
    vec3 delta=lightPos[j].xyz-p;
    float d2=max(.01,dot(delta,delta)),att=max(0.,1.-d2*lightPos[j].w);
    if(att<=0.)continue;
    vec3 l=delta*inversesqrt(d2);
    vec4 axis=lightAxis[j];
    if(axis.w>0.)att*=smoothstep(axis.w,1.,-dot(l,axis.xyz));
    vec3 light=lightRGB[j].rgb*att*att/(d2+lightRGB[j].w);
    result+=surfaceLight(n,v,l,base,f0,r,coat)*light;
  }
  return result;
}
`;

export const TONE_BODY = `
#ifndef INK_SPOT
  #define INK_SPOT (cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz)
  #define INK_FACE ((vec4(normal, 0.0) * viewMatrix).xyz)
#endif
vec3 outgoingLight;
{
  vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 V=normalize(cameraPosition-P);
  vec3 L=normalize(vec3(.4,.8,-.6));
  vec3 direct=inkSun*PI;
  #if NUM_DIR_LIGHTS > 0
    L=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
    direct=directionalLights[0].color;
  #endif
  bool room=inkIndoors(P);
  float cloud=climate.x;
  float shadow=1.;
  if(room){
    L=normalize(vec3(.32,.91,.25));
    direct=inkRoom*2.42;
  }else{
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      #ifdef RF_SCATTER
        if(receiveShadow)shadow=visibility();
      #else
        if(receiveShadow&&dot(N,L)>0.)shadow=visibility();
      #endif
    #endif
    vec2 skyUV=(P.xz+L.xz*(306.-P.y)/max(.1,L.y)-climate.zw)*.00039+.01;
    float billow=texture2D(inkNoise,skyUV).r;
    float cover=smoothstep(.61,.81,.7*billow+.15+cloud*.41);
    direct*=shadow*(1.-cloud*.33)*(1.-cover*.63);
  }
  vec3 base=max(diffuseColor.rgb,vec3(.001));
  float rough=.78,metal=0.,coat=0.,ao=1.;
  vec2 plane=inkPlane(INK_SPOT,INK_FACE);
  float distanceToEye=length(vViewPosition);
  vec4 fleck=texture2D(inkNoise,plane*.47);
  vec3 scattered=vec3(0.);
  // RF_FINISH
  float nv=clamp(dot(N,V),0.,1.);
  vec3 R=reflect(-V,N);
  vec3 f0=mix(vec3(.04),base,metal);
  vec3 dielectric=base*(1.-metal);
  float skyWeight=clamp(.52+.48*N.y,0.,1.);
  vec3 upLight=vec3(.36,.48,.65),ground=vec3(.153,.119,.087);
  #if NUM_HEMI_LIGHTS > 0
    upLight=hemisphereLights[0].skyColor*RECIPROCAL_PI;
    ground=hemisphereLights[0].groundColor*RECIPROCAL_PI;
  #endif
  if(room){
    upLight=inkRoomShade*.89;
    ground=inkRoom*.095;
  }
  vec3 diffuseSky=mix(ground,upLight,skyWeight)*mix(.67,1.,skyWeight);
  vec3 fresnel=f0+(max(vec3(1.-rough),f0)-f0)*grazing(nv);
  vec3 skyRadiance=mix(ground,upLight*1.43,smoothstep(-.33,.18+rough*.57,R.y));
  // RF_ENVIRONMENT
  vec3 indirect=dielectric*(1.-fresnel)*diffuseSky+skyRadiance*fresnel*(1.-.68*rough);
  indirect=mix(indirect,skyRadiance,coat*(.04+.96*grazing(nv)));
  outgoingLight=indirect*ao+scattered+direct*surfaceLight(N,V,L,dielectric,f0,rough,coat);
  outgoingLight+=localLighting(P,N,V,dielectric,f0,rough,coat);
  outgoingLight+=totalEmissiveRadiance*(1.+inkGlow*1.55);
}
`;
