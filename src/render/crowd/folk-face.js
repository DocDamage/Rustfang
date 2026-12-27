// Head UVs wrap across the front seam of the pedestrian atlas.
// Move the chin in object space before skeletal skinning. The fragment pass
// separates the painted lips and lids without changing the rest of the sheet.
export const faceVertex=`
attribute vec4 landmarks;
attribute vec4 speech;
flat varying vec4 faceMarks;
flat varying vec4 faceAct;
`;
export const moveJaw=`
 faceMarks=landmarks;
 faceAct=speech;
 if(position.z==1. && landmarks.x>0.){
   float jaw=smoothstep(landmarks.x-6.,landmarks.x+12.,folkPoint.w*83.);
   float front=1.-smoothstep(.06,.25,min(abs(position.y*512.-208.5),abs(position.y*512.-415.5))/207.);
   folkPoint.y-=jaw*speech.x*(.004+.016*front);
   folkPoint.z+=front*jaw*(.007*speech.y-.004)*speech.x;
 }
`;
export const faceFragment=`
flat varying vec4 faceMarks;
flat varying vec4 faceAct;
vec3 expression(){
 if(vTube!=1.||faceMarks.x<1.)return texture(folkPaint,vPaint).rgb;
 vec2 p=vPaint.xy*vec2(512.,256.)-vec2(208.5,.5);
 p.x=mod(p.x+103.5,207.)-103.5;
 vec2 m=p-vec2(faceMarks.z,faceMarks.x);
 float jaw=faceAct.x,rounding=faceAct.y,bright=faceAct.z;
 float smile=faceAct.w,blink=faceMarks.w;
 float width=7.6+smile*1.25-rounding*2.8;
 float u=m.x/width,arch=clamp(1.-u*u,0.,1.);
 float gap=jaw*(3.0+rounding*1.15)*sqrt(arch);
 float corner=smile*smoothstep(.2,1.,abs(u))*1.4;
 float line=m.y+corner-jaw*1.45;
 float zone=(1.-smoothstep(8.,14.,abs(m.x)))*(1.-smoothstep(4.,13.,abs(m.y)));
 p.y+=zone*(corner-jaw*1.45-clamp(line,-gap,gap));
 p.x+=zone*m.x*jaw*rounding*.31;
 float eye=m.y+faceMarks.x-faceMarks.y;
 float socket=faceMarks.y>0.?1.-smoothstep(4.7,7.8,abs(abs(m.x)-9.)):0.;
 socket*=smoothstep(1.,4.,abs(m.x));
 p.y+=socket*(1.-smoothstep(1.,5.,abs(eye)))*clamp(eye*5.,-4.,4.)*blink;
 p.y+=socket*(1.-smoothstep(1.,5.,abs(eye+6.)))*(smile+jaw)*1.6;
 vec2 uv=(vec2(208.5,.5)+vec2(mod(p.x,207.),p.y))/vec2(512.,256.);
 vec3 paint=textureLod(folkPaint,vec3(uv,vPaint.z),0.).rgb;
 float lid=socket*blink*(1.-smoothstep(.35,1.15,abs(eye-.5)));
 paint=mix(paint,vec3(.026,.012,.01),lid);
 float lip=arch>0.?smoothstep(-.45,.55,gap-abs(line))*smoothstep(.03,.19,jaw):0.;
 vec3 inside=mix(vec3(.024,.003,.006),vec3(.31,.046,.063),smoothstep(.2,1.,line/max(.25,gap)));
 float tooth=(1.-smoothstep(.3,1.15,line+gap-.45-bright*1.25))*smoothstep(.5,1.6,gap);
 inside=mix(inside,vec3(.86,.71,.58),tooth*(1.-rounding*.85));
 return mix(paint,inside,lip);
}
`;
