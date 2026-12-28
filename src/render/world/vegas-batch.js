// Per streaming cell, one opaque batch. Mode is constant across each triangle.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial, Vector3 } from 'three';
import { inked } from '../ink/shared.js';

const vertex=`
attribute float finish;
attribute vec2 bay;
varying vec2 moduleUV;
varying float panel;
varying vec3 street;
uniform float inkTime;
`;
const deform=`
panel=finish;
moduleUV=bay;
street=position;
if(panel==6.){
  float beat=sin(inkTime*2.3+street.z*.115);
  transformed.y*=.2+.8*beat*beat;
}
`;
const finish=`
float kind=floor(panel+.5);
vec3 vLight=diffuseColor.rgb;
if(kind==1.){
  totalEmissiveRadiance+=vLight*.94;
  inkGlow=.85;
}else if(kind==2.||kind==3.){
  vec2 grid=vec2(street.x+street.z,street.y)/vec2(kind==2.?3.4:2.45,3.54);
  vec2 edge=abs(fract(grid)-.5);
  vec2 aa=min(vec2(.22),fwidth(grid)*.52);
  vec2 pane=1.-smoothstep(vec2(.394,.31)-aa,vec2(.396,.32)+aa,edge);
  float seed=fract(52.982*fract(dot(floor(grid),vec2(.06711,.005837))));
  float on=step(kind==2.?.67:.81,seed)*pane.x*pane.y;
  vec3 lamps=mix(vec3(1.,.45,.14),vec3(.3,.75,1.),step(.93,seed));
  diffuseColor.rgb*=1.-.65*pane.x*pane.y;
  totalEmissiveRadiance+=(.095+.18*step(.42,edge.y))*vLight+lamps*on*.88;
  inkGlow=on*.48;
}else if(kind>=7.&&kind<=13.){
  vec2 tile=floor(moduleUV);
  vec2 f=fract(moduleUV)-.5;
  vec2 e=abs(f);
  vec2 a=clamp(fwidth(moduleUV)*.52,vec2(.002),vec2(.2));
  float seed=fract(52.982*fract(dot(tile,vec2(.06711,.005837))));
  bool stone=kind==8.||kind==11.;
  bool deck=kind==10.;
  vec2 edge=stone?vec2(.266,.326):deck?vec2(.47,.284):vec2(.48,.422);
  if(kind==11.&&f.y>.08)e.y=.08+length(vec2(f.x*.93,f.y-.08));
  vec2 aperture=1.-smoothstep(edge-a,edge+a,e);
  float pane=kind==7.?aperture.y:aperture.x*aperture.y;
  float band=smoothstep(.43-a.y,.43+a.y,e.y);
  float accent=step(.98,fract((tile.y+.99)/4.));
  float gleam=.46+.41*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
  float reflection=.5+.5*sin(street.y*.056+sin(dot(street.xz,vec2(.078,.045))));
  vec3 glazing=mix(vLight*.29,vLight*1.42,reflection)*gleam;
  if(stone)glazing=vec3(.027,.052,.082)+.045*reflection;
  if(deck)glazing=vec3(.025,.014,.025);
  float lamp=step(stone?.67:kind==7.?.982:.89,seed)*pane;
  vec3 edgeColor=kind==7.?vec3(.95,.62,.31):vLight;
  diffuseColor.rgb=mix(vLight,glazing,pane);
  totalEmissiveRadiance+=glazing*pane*.3+lamp*vec3(.8,.43,.18)*(.35+.6*seed);
  if(kind==7.||kind==9.)totalEmissiveRadiance+=band*edgeColor*(.18+accent*.85);
  if(kind==13.)totalEmissiveRadiance+=vec3(.56,.02,.14)*band;
  inkGlow=.33*lamp+.25*accent*band;
}else if(kind==4.||kind==5.||kind==14.){
  bool globe=kind==4.;
  vec2 uv=globe?vec2(atan(street.x-695.,street.z+960.)*63.,street.y-40.):vec2(street.x,street.z+7200.);
  if(kind==14.){globe=true;uv=moduleUV*vec2(396.,112.);}
  #ifdef VEGAS_FILM
  if(!globe)uv=moduleUV*vec2(425.,34.);
  #endif
  float t=inkTime*(globe?1.1:2.4);
  float a=globe?uv.x*.127+uv.y*.052+2.6*sin(uv.y*.065+t):uv.x*.19+abs(uv.y)*.24-t;
  vec3 led=.52+.48*cos(vec3(0.,2.,4.)+a+t*.5);
  led*=.47+.53*pow(abs(sin(a*2.-t)),4.);
  float dotMask=smoothstep(.1,.23,length(fract(uv*1.25)-.5));
  inkGlow=.6;
  #ifdef VEGAS_FILM
  // Only the underside of the canopy and the exterior of the Sphere emit light.
  if(!gl_FrontFacing){
    led=vec3(0.);
    inkGlow=0.;
  }else if(showCopies>0.){
    vec2 st=vec2(fract(moduleUV.x*showCopies+(globe?.5:0.)),moduleUV.y);
    // VideoTexture samples are sRGB. The ink pass re-encodes linear radiance on output.
    led=sRGBTransferEOTF(texture2D(showFilm,st)).rgb*1.38;
    float grid=1.-smoothstep(.2,.65,max(fwidth(uv.x),fwidth(uv.y)));
    dotMask*=.55*grid;
    diffuseColor.rgb=vec3(0.);
    inkGlow=.16+.36*max(led.r,max(led.g,led.b));
  }
  #endif
  totalEmissiveRadiance+=led*(1.-.35*dotMask);
}else if(kind==15.){
  float pulse=.5+.5*sin(inkTime*3.1+dot(street,vec3(.95,1.6,.72)));
  totalEmissiveRadiance+=vLight*(.36+pulse*1.45);
  inkGlow=.4+.6*pulse;
}else if(kind==6.){
  totalEmissiveRadiance+=vec3(.32,.85,1.);
  inkGlow=.77;
}
`;
function material(channel){
  const m=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  if(channel)channel.attach(m);
  m.onBeforeCompile=s=>{
    if(channel){
      Object.assign(s.uniforms,channel.uniforms);
      s.fragmentShader='#define VEGAS_FILM\nuniform sampler2D showFilm; uniform float showCopies;\n'+s.fragmentShader;
    }
    s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+deform);
    s.fragmentShader='varying vec2 moduleUV; '+
      'varying float panel; varying vec3 street; uniform float inkTime;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>',finish);
  };
  m.customProgramCacheKey=()=>channel?'vegas-film-v1':'vegas-neon-v4';
  return inked(m,{line:.66,lift:.2});
}
export function neonBatch(channel){
  const xyz=[],layout=[],rgb=[],modes=[],indices=[],color=new Color();
  function face(points,hex,mode=0,uv=null){
    const n=modes.length;
    color.setHex(hex);
    for(const v of points){
      const tex=uv?.[modes.length-n];
      layout.push(tex?.[0]??0,tex?.[1]??0);
      xyz.push(...v);rgb.push(color.r,color.g,color.b);modes.push(mode);
    }
    indices.push(n,n+1,n+2);
    if(points.length===4)indices.push(n,n+2,n+3);
  }
  function box(x,y,z,w,h,l,c,m=0){
    const pts=[];
    for(const j of [-1,1])for(const [i,k] of [[-1,-1],[1,-1],[1,1],[-1,1]])pts.push([x+i*w/2,y+j*h/2,z+k*l/2]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face([pts[i],pts[i+4],pts[j+4],pts[j]],c,m);
    }
    face(pts.slice(0,4),c,m===1?1:0);face(pts.slice(4).reverse(),c,m===1?1:0);
  }
  function beam(a,b,r,c,m=0){
    const axis=new Vector3().subVectors(new Vector3(...b),new Vector3(...a)).normalize();
    const v=new Vector3(...(Math.abs(axis.y)<.98?[0,1,0]:[1,0,0])).cross(axis).normalize().multiplyScalar(r);
    const u=new Vector3().crossVectors(axis,v);
    const ring=p=>[v,u,v.clone().negate(),u.clone().negate()].map(d=>new Vector3(...p).add(d).toArray());
    const f=ring(a),g=ring(b);
    face([...f].reverse(),c,m);face(g,c,m);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face([f[i],f[j],g[j],g[i]],c,m);
    }
  }
  function drum(x,z,y,Y,r,R,n,c,m=0){
    const at=(i,h,d)=>[x+Math.cos(i*2*Math.PI/n)*d,h,z+Math.sin(i*2*Math.PI/n)*d];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face([at(i,y,r),at(i,Y,R),at(j,Y,R),at(j,y,r)],c,m);
      if(r)face([[x,y,z],at(i,y,r),at(j,y,r)],c,m);
      if(R)face([[x,Y,z],at(j,Y,R),at(i,Y,R)],c,m);
    }
  }
  function mesh(){
    if(!xyz.length)return null;
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new Float32BufferAttribute(rgb,3));
    geo.setAttribute('bay',new Float32BufferAttribute(layout,2));
    geo.setAttribute('finish',new Float32BufferAttribute(modes,1));
    geo.setIndex(indices);geo.computeVertexNormals();
    return new Mesh(geo,material(channel));
  }
  return {face,box,beam,drum,mesh};
}
