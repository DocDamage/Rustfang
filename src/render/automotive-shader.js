// Rigid parts carry their own material class and rest-space coordinates through both forms.
// Estimate a surface gradient in screen space instead of storing a tangent per corner.
export const AUTO_TOP = `
flat varying float vFamily;
varying vec3 vRest;
vec3 relief(vec3 p,vec3 n,float height,float limit){
  vec3 x=dFdx(p),y=dFdy(p),u=cross(y,n),v=cross(n,x);
  float det=dot(x,u);
  vec3 slope=(dFdx(height)*u+dFdy(height)*v)*sign(det)/max(.00000001,abs(det));
  return normalize(n-clamp(slope,vec3(-limit),vec3(limit)));
}
float groove(float cycle,float w){
  float fuzz=clamp(fwidth(cycle)*.57,.006,.49);
  float d=abs(fract(cycle+.5)-.5);
  return (1.-smoothstep(w-fuzz,w+fuzz,d))*(1.-smoothstep(.25,.66,fuzz));
}
`;

// Skin xy holds normalized lateral distance and radius on tyre parts.
// The sidewall stamp is a relief mask. It never becomes white lettering.
export const AUTO_ART=`
vec2 skinUV=vSkin.xy;
if(vFamily==9.){
  vec2 radial=vRest.zy/max(.0001,length(vRest.zy));
  skinUV=.5+.485*vec2(-radial.x*sign(vRest.x),-radial.y)*vSkin.y;
}
vec4 art=texture(skins,vec3(skinUV,floor(vSkin.z+.5)));
float stamp=0.;
if(vFamily==9.){
  stamp=art.a;
  art=vec4(0.);
}else if(vFamily>0.){
  // Bare steel, glass and rubber have their own grain. Retain art on the painted panels.
  art*=vFamily==7.?.38:.13;
}else if(vPaint>.5&&inkCompact<.5){
  vec4 blurred=texture(skins,vec3(skinUV,floor(vSkin.z+.5)),1.15);
  art=mix(art,blurred,.29);
}
diffuseColor.rgb=diffuseColor.rgb*(1.-art.a)+art.rgb;
`;

export const AUTO_FINISH=`
if(vFamily>0.){
  float intact=1.-exposed;
  #ifdef COATED
    intact*=1.-goo;
  #endif
  float damp=room?0.:climate.y;
  vec3 tone=base;
  float fine=fleck.b-.5;
  if(vFamily==9.||vFamily==5.||vFamily==12.||vFamily==14.){
    float scuff=.64*fleck.r+.36*worn;
    tone=mix(vec3(.0095,.011,.013),vec3(.039,.036,.032),smoothstep(.29,.84,scuff));
    tone*=.78+.29*clean+fine*.22;
    rough=.76+.13*fine-damp*.29;
    metal=0.;
    coat=damp*.23;
    if(vFamily==9.){
      float side=smoothstep(.72,.937,abs(vSkin.x));
      float rubber=vSkin.y;
      float outer=smoothstep(.92,.99,rubber);
      float radius=length(vRest.yz);
      float angle=atan(vRest.z,vRest.y)/6.283185;
      float raised=stamp*side*(1.-smoothstep(.925,.966,rubber));
      float channel=groove(vSkin.x*2.51,.055);
      float ribs=groove(angle*92.+abs(vSkin.x)*2.41,.131);
      float shoulder=groove(angle*82.+rubber*3.,.176)*smoothstep(.9,.98,rubber);
      float split=max(channel,ribs)*outer*(1.-side);
      float mould=groove(radius*74.,.16)*side*smoothstep(.861,.923,rubber);
      float notch=max(split,shoulder*.72);
      tone*=1.01+.91*raised-.42*notch-.09*mould;
      tone*=1.+.62*outer*scuff;
      rough+=.09*raised-.14*outer;
      if(inkCompact<.5){
        N=relief(P,N,.0012*raised-.0018*notch-.00025*mould+.00022*fine,.32);
      }
    }
    if(vFamily==12.||vFamily==14.)tone*=.43;
  }else if(vFamily==6.||vFamily==13.){
    float mirror=float(vFamily==13.);
    float grimeEdge=smoothstep(.48,.77,texture2D(inkNoise,plane*vec2(.93,.16)).r);
    float rim=min(vCrease.x,min(vCrease.y,vCrease.z));
    float seal=1.-smoothstep(.001,.008,rim);
    tone=base*vec3(.175,.219,.224)+vec3(.002,.004,.006);
    tone*=1.-.59*seal;
    rough=.083+.138*grimeEdge+.43*seal+.03*fine;
    coat=1.-.72*seal;
    metal=mirror;
    tone=mix(tone,vec3(.71,.73,.75),mirror);
    if(inkCompact<.5){
      vec4 drops=texture2D(inkNoise,plane*vec2(2.33,1.71));
      float bead=smoothstep(.66,.77,drops.b)*damp;
      N=relief(P,N,.00105*bead+.00018*grimeEdge,.13);
      rough+=bead*.22;
    }
  }else if(vFamily==7.){
    rough=.51+.13*fine-.16*damp;
    metal=0.;
    coat=.075;
  }else{
    float bright=float(vFamily==2.||vFamily==11.);
    float castIron=float(vFamily==3.);
    float forged=float(vFamily==8.);
    float copper=float(vFamily==4.);
    float rotor=float(vFamily==10.);
    float scale=1.-smoothstep(.002,.021,max(screenFootprint.x,screenFootprint.y));
    float cut=texture2D(inkNoise,plane*vec2(.086,5.7)).b-.5;
    float pits=smoothstep(.47,.78,worn)*filthy;
    tone=mix(base,vec3(.33,.348,.362),.51*(1.-copper)*(1.-forged)*(1.-castIron));
    tone=mix(tone,vec3(.69,.723,.738),bright*.73);
    tone*=1.-pits*.36+cut*.29;
    metal=.938-.34*pits-.09*castIron;
    rough=.332-.177*bright+.198*castIron+.07*forged+.178*pits+cut*.23;
    coat=forged*.32+wet*.34;
    if(vFamily==15.){
      tone=vec3(.47,.29,.112)*(.84+cut*.43+.23*fine);
      rough=.32+.15*pits;
      metal=.89;
    }
    if(rotor>.5){
      float r=length(vRest.yz);
      float machining=groove(r*121.,.145);
      float heat=.5+.5*sin(r*89.+1.4*fleck.r);
      float d=length(vSkin.xy);
      float brakeDust=1.-smoothstep(.48,.64,d);
      float edge=1.-smoothstep(.011,.017,abs(d-.937));
      float theta=atan(vSkin.y,vSkin.x)/6.283185;
      vec2 uv=vec2(theta*22.+d*1.63,d*10.-.2);
      float vent=length(fract(uv)-.5);
      float aa=clamp(fwidth(d)*3.,.035,.183);
      float holes=(1.-smoothstep(.104-aa,.104+aa,vent))*step(.63,d)*step(d,.89);
      tone=mix(vec3(.241,.25,.27),vec3(.42,.376,.313),heat)*(1.-.2*machining-.49*brakeDust);
      tone*=1.-.87*holes-.37*edge;
      rough=.34+.17*machining+fine*.18+.21*holes;
      metal=.914;
    }
    if(inkCompact<.5)N=relief(P,N,scale*(cut*.00024+fine*.00015+pits*.00041),.28);
  }
  base=mix(base,tone,intact);
  rough=clamp(rough,.075,.97);
  metal=mix(.9,metal,intact);
  coat*=intact;
}
`;

export const AUTO_ENVIRONMENT=`
if(vFamily==6.){
  float glaze=.056+.89*grazing(nv);
  fresnel=vec3(glaze);
  // Reflected skylight naturally fades toward the darker dashboard at steep viewing angles.
  skyRadiance*=mix(.61,.97,smoothstep(-.13,.32,R.y));
}
`;
