import { STREET } from './street-facades.js';

export const streetFunctions=`
float streetHash(vec2 id){
  vec3 p=fract(vec3(id.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float edgeFade(float domain,float a,float aa){
  return smoothstep(a-aa,a+aa,domain);
}
vec3 mortar(vec2 p,float block,float fade,float water,out float seam){
  vec2 size=mix(vec2(.207,.069),vec2(.40,.20),block);
  vec2 q=p/size;
  q.x+=floor(q.y)*.5;
  vec2 tile=floor(q),at=abs(fract(q)-.5);
  vec2 band=max(fwidth(q),vec2(.004));
  vec2 border=mix(vec2(.022,.072),vec2(.016,.043),block);
  vec2 join=1.-smoothstep(.5-border-band,.5-border+band,at);
  seam=(1.-join.x*join.y)*fade;
  float salt=streetHash(tile);
  vec3 way=vec3((salt-.5)*.26,(salt-.5)*.20,(salt-.5)*.176);
  return max(vec3(.38),vec3(1.)+way*fade-seam*mix(.06,.19,water));
}
float openShade(vec2 p,vec2 fine,float style){
  float inner=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
  float frame=1.-edgeFade(inner,.060,max(fine.x,fine.y));
  float rail=1.-edgeFade(abs(p.y-(style<.5?.48:.65)),.015,fine.y);
  float bar=1.-edgeFade(abs(p.x-.5),.012,fine.x);
  float div=1.-edgeFade(abs(p.x-.25),.009,fine.x);
  div=max(div,1.-edgeFade(abs(p.x-.75),.009,fine.x));
  if(style>.5&&style<1.5)bar*=edgeFade(p.y,.47,fine.y);
  if(style>1.5&&style<2.5)bar=max(bar,div);
  if(style>2.5&&style<3.5)rail*=.05;
  if(style>3.5)bar*=.08;
  return max(frame,max(rail,bar));
}
vec3 streetRoom(vec2 p,vec3 n,vec3 v,float mood,float night,float detail,out float glow){
  vec3 tangent=normalize(cross(n,vec3(0.,1.,0.)));
  vec2 shift=vec2(dot(v,tangent)*.32,v.y*.28)/max(.34,dot(n,v));
  vec2 q=p-shift;
  float roomEdge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
  float visibility=smoothstep(-.2,.19,roomEdge);
  vec3 dye=vec3(.036,.044,.041)+mood*vec3(.005,.003,.002);
  float shade=smoothstep(.1,.64,q.y)*(.66+.34*smoothstep(.0,.5,roomEdge));
  vec3 inside=dye*(.46+.88*shade)*(.53+.47*visibility);
  glow=0.;
  if(mood>4.5&&night>.001){
    float cone=1.-smoothstep(.06,.52,abs(q.x-.54));
    float lamp=(.2+.8*cone)*smoothstep(.05,.87,q.y)*visibility;
    glow=lamp*night*mix(.42,.89,step(6.5,mood));
    inside+=glow*vec3(.36,.24,.107);
  }
  if(detail>.0&&mood>1.5&&mood<4.5){
    float shadeUp=(mood<2.5?.47:mood<3.5?.59:.26);
    float cloth=smoothstep(shadeUp-.012,shadeUp+.012,q.y);
    float strip=.8+.2*cos(q.y*111.);
    if(mood<2.5){
      cloth=1.-smoothstep(.14,.28,min(q.x,1.-q.x)-q.y*.07);
      strip=.82+.18*cos(q.x*133.);
    }
    inside=mix(inside,vec3(.115,.101,.076)*strip,cloth*visibility*detail);
  }
  return inside;
}
`;

export const streetFinish=`
  float streetKind=floor(vMapUv.y/${STREET.lane}.);
  float night=1.-smoothstep(.19,.63,max(inkSun.r,max(inkSun.g,inkSun.b)));
  vec2 local=vec2(vMapUv.x,vMapUv.y-streetKind*${STREET.lane}.);
  if(street){
    float fine=1.-smoothstep(34.,96.,distanceToEye);
    float damp=clamp(roadWeather.y*.78+roadWeather.x*.12,0.,1.);
    float dampFoot=1.-smoothstep(.11,.87,local.y);
    vec2 coursing=vec2(dot(P.xz,normalize(vec2(N.z,-N.x))),P.y);
    float seam=0.;
    vec2 streakUV=vec2(local.x*.41,local.y*.18);
    float marks=(texture2D(inkNoise,streakUV).r-.5)*.18;
    if(streetKind<4.5){
      if(streetKind<1.5||streetKind>3.5){
        base*=mortar(coursing,step(3.5,streetKind),fine,damp,seam);
        base=mix(base,vec3(.25,.231,.193)*(1.-damp*.37),seam*.52);
      }else if(streetKind<2.5){
        float laps=fract(coursing.y/.153);
        float gap=1.-smoothstep(.011,.095+fwidth(local.y)*3.,laps);
        base*=1.-gap*.42*fine;
        base*=1.+fine*(streetHash(vec2(floor(coursing.y/.153),0.))-.5)*.11;
      }
      base*=.98+marks*(.5+fine)-dampFoot*.14-damp*.18;
      rough=clamp(.76-damp*.27+marks,.36,.89);
      if(inkCompact<.5&&fine>.01){
        vec3 grain=texture2D(aggregate,coursing*.76).rgb;
        N=normalize(N+fine*(grain-.5)*.13);
      }
    }else if(streetKind==${STREET.soldier}.){
      base*=mortar(vec2(coursing.y,coursing.x),0.,fine,damp,seam);
      base=mix(base,vec3(.25,.232,.198),seam*.48);
      rough=.68;
    }else if(streetKind<5.5){
      base*=.92+marks*.55-damp*.12;
      rough=.58-damp*.19;
    }else{
      vec2 aa=clamp(fwidth(local),vec2(.002),vec2(.09));
      if(streetKind<${STREET.window-0.5}){
        vec2 inset=abs(local-vec2(.5,.53));
        float inner=(1.-edgeFade(inset.x,.381,aa.x))*(1.-edgeFade(inset.y,.431,aa.y));
        float insetEdge=(1.-edgeFade(inset.x,.29,aa.x))*(1.-edgeFade(inset.y,.384,aa.y));
        float field=(1.-edgeFade(inset.x,.275,aa.x))*(1.-edgeFade(inset.y,.376,aa.y));
        float rail=1.-edgeFade(abs(local.y-.495),.046,aa.y);
        float stile=1.-edgeFade(abs(local.x-.5),.026,aa.x);
        float pull=(1.-edgeFade(abs(local.x-.817),.013,aa.x))*(1.-edgeFade(abs(local.y-.456),.029,aa.y));
        vec3 paint=mix(vec3(.076,.085,.079),base*.62,.28);
        paint*=1.+marks+cos(local.x*142.)*.024*fine;
        base=mix(base*.65,paint,inner);
        base*=1.-(insetEdge-field)*.35-field*(1.-max(rail,stile))*.18;
        base=mix(base,vec3(.34,.296,.205),pull);
        rough=.51;
      }else{
        float code=streetKind-${STREET.window}.;
        float mood=mod(code,8.),style=floor(code/8.);
        float sash=openShade(local,aa,style);
        float glow;
        float glassDetail=inkCompact<.5?fine:0.;
        vec3 interior=streetRoom(local,N,V,mood,night,glassDetail,glow);
        float clarity=.84-.14*damp;
        glass=1.-sash;
        base=mix(base*.73,interior*clarity+vec3(.062,.082,.097),glass);
        rough=mix(.48,.135+damp*.025,glass);
        coat=glass*.27;
        surfaceReflect=glass*.24;
        totalEmissiveRadiance+=vec3(1.15,.66,.30)*glow*glass;
      }
    }
  }
`;

export const streetEnvironment=`
  if(street&&glass>.005){
    float skyPart=smoothstep(-.32,.50,R.y);
    vec3 reflectSky=mix(vec3(.072,.086,.093),vec3(.41,.56,.74),skyPart);
    reflectSky*=mix(1.,.15,night);
    if(probeStrength>0. && inkCompact<.5){
      vec3 streetView=textureLod(probeMap,R,rough*7.).rgb;
      reflectSky=mix(reflectSky,streetView,.44);
    }
    skyRadiance=mix(skyRadiance,reflectSky,glass);
    fresnel=mix(fresnel,vec3(.24+.63*grazing(nv)),glass);
  }
`;
