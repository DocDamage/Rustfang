// Satin catches light across the fold. The knit underneath has narrower vertical ribs.
export const bellowsFinish=`
if(kind==10.||kind==11.||kind==12.){
  float satin=kind==11.?1.:0.;
  // The collar and exposed upper chest share the same UV grid.
  float flesh=kind==10.?smoothstep(.033,.11,base.r-base.b)*smoothstep(1.55,1.62,unposed.y):0.;
  if(kind==10.)flesh=max(flesh,smoothstep(1.68,1.709,unposed.y));
  #ifdef RF_DERBY
    float ribs=0.;
  #else
    float ribs=kind==10.?sin(unposed.x*1410.)*visible*(1.-flesh):0.;
  #endif
  skin=flesh;
  base*=mix(vec3(1.),vec3(.78,.72,.68),flesh);
  base*=1.+grain*mix(.17,.041,flesh)+ribs*.055;
  rough=.76-.24*satin+.081*grain-.18*wet;
  coat=.074*satin+.13*wet;
  #ifdef USE_MAP
    vec3 bodyDye=textureLod(map,vMapUv,2.).rgb;
    float height=(value-dot(bodyDye,vec3(.25,.63,.12)))*.002*(1.-flesh)+.000053*ribs;
    vec3 a=dFdx(P),b=dFdy(P);
    vec3 u=cross(b,N),v=cross(N,a);
    float det=dot(a,u);
    vec3 slope=(dFdx(height)*u+dFdy(height)*v)*sign(det)/max(.00000005,abs(det));
    N=normalize(N-clamp(slope,vec3(-.27),vec3(.27)));
  #endif
}
#ifdef RF_FACE_ATLAS
  if(kind==1.){
    // Retain skin contrast in shade without adding a second hard shadow to the brow.
    float socket=1.-smoothstep(.009,.032,abs(unposed.y-1.862));
    socket*=1.-smoothstep(.019,.041,abs(abs(unposed.x)-.041));
    socket*=smoothstep(.07,.103,unposed.z);
    base*=1.+.23*socket;
    rough=.71-.16*socket-.13*wet;
    coat=.006+.03*socket+.11*wet;
    N=normalize(mix(N,V,.084*socket));
    float hairline=mix(1.80,1.938,smoothstep(-.034,.087,unposed.z));
    float hair=smoothstep(hairline-.025,hairline+.031,unposed.y)*(1.-smoothstep(.039,.16,value));
    skin*=1.-hair;
    rough=mix(rough,.92-.15*wet,hair);
    coat*=1.-.94*hair;
  }
#endif
if(kind==13.){
  rough=.694+.08*grain-.16*wet;
  base*=.8+.20*smoothstep(1.708,1.756,unposed.y);
}
`;
