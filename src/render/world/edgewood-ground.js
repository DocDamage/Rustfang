// The path network, recreation surfaces and pond margins are projected into a single local mask.
import { CanvasTexture } from 'three';

function surface(park,compact){
  const canvas=document.createElement('canvas');
  const scale=compact?1:2;canvas.width=800*scale;canvas.height=1420*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,3800*scale,1910*scale);
  const path=g=>{
    c.beginPath();c.moveTo(...g[0]);
    for(const p of g.slice(1))c.lineTo(...p);
  };
  const fill=(g,p)=>{path(g);c.fillStyle=p;c.fill();};
  c.save();path(park.area);c.clip();
  c.fillStyle='#ae0000';c.fillRect(-3800,-1910,800,1420);
  for(const {geometry,tags} of park.features){
    if(tags.natural==='wood')fill(geometry,'#840000');
    if(tags.natural==='wetland')fill(geometry,'#670000');
    if(tags.sport==='soccer'||tags.leisure==='dog_park')fill(geometry,'#ea0000');
    if(tags.leisure==='playground'||tags.leisure==='fitness_station')fill(geometry,'#003400');
  }
  c.lineJoin='round';c.lineCap='round';
  for(const [width,color] of [[.75,'#002f00'],[0,'#00e500']]){
    for(const {geometry,tags} of park.features){
      if(!['footway','path','cycleway','steps'].includes(tags.highway))continue;
      path(geometry);c.lineWidth=width+(tags.highway==='path'?1.75:2.62);
      c.strokeStyle=color;c.stroke();
    }
  }
  for(const {geometry,tags} of park.features)if(['primary','tertiary','secondary'].includes(tags.highway)){
    path(geometry);c.lineWidth=tags.highway==='primary'?19:15;c.strokeStyle='#000';c.stroke();
  }
  for(const s of park.ponds)fill(s.geometry,'#000');
  c.restore();
  fill([[-3508,-1649],[-3499,-1655],[-3493,-1645],[-3503,-1638]],'#0000ff');
  fill(park.skate,'#0000ff');
  fill(park.tennis,'#00003d');
  fill(park.byId(41242322),'#00003d');
  const map=new CanvasTexture(canvas);map.flipY=false;map.anisotropy=4;
  return map;
}
const paint=`
{
  vec2 p=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec2 coord=(p+vec2(3800.,1910.))/vec2(800.,1420.);
  vec3 mark=texture2D(edgewoodMask,coord).rgb;
  if(all(greaterThan(coord,vec2(0.)))&&all(lessThan(coord,vec2(1.)))){
    vec4 n=texture2D(inkNoise,p*.037);
    float fleck=texture2D(inkNoise,p*.38).b;
    float sun=.73+.24*n.a+.17*fleck+.24*smoothstep(.015,.16,diffuseColor.g);
    vec3 meadow=mix(vec3(.062,.136,.042),vec3(.205,.323,.084),smoothstep(.18,.84,n.r));
    diffuseColor.rgb=mix(diffuseColor.rgb,meadow*sun*mark.r*1.54,smoothstep(.012,.52,mark.r)*.88);
    vec3 path=mix(vec3(.254,.163,.094),vec3(.416,.349,.242),mark.g);
    diffuseColor.rgb=mix(diffuseColor.rgb,path*sun,smoothstep(.012,.18,mark.g)*.84);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.087,.215,.129)*sun,smoothstep(.08,.225,mark.b));
    vec2 r=p+vec2(3481.,1620.);
    vec2 uv=vec2(dot(r,vec2(.829,-.559)),dot(r,vec2(.559,.829)));
    vec3 slab=uv.x< -10.?vec3(.144,.35,.386):vec3(.238,.254,.264);
    float seam=min(abs(fract(uv.x*.1667)-.5),abs(fract(uv.y*.1667)-.5));
    slab*=.84+.16*smoothstep(0.,.013,seam);
    if(uv.y>20.)slab=mix(slab,vec3(.54,.189,.09),.83);
    diffuseColor.rgb=mix(diffuseColor.rgb,slab*sun,smoothstep(.55,.87,mark.b)*.942);
    vec2 a=p+vec2(3654.78,1770.69);
    vec2 b=vec2(.9955*a.x+.0954*a.y,-.0954*a.x+.9955*a.y);
    bool small=b.x>48.&&b.y>38.;
    vec2 h=small?vec2(3.05,6.705):vec2(5.485,11.885);
    vec2 q=small?vec2(mod(b.y-38.15,11.7)-5.85,b.x-56.7):
      vec2(mod(b.x-.05,15.9)-7.95,mod(b.y+.5,37.8)-18.9);
    vec2 t=abs(q);
    float gap=max(t.x-h.x,t.y-h.y);
    float service=small?2.13:6.4;
    float white=min(abs(gap),abs(t.y-service));
    if(!small&&t.y<service)white=min(white,t.x);
    if(!small)white=min(white,abs(t.x-4.115));
    if(small&&t.y>service)white=min(white,t.x);
    float aa=clamp(fwidth(gap),.012,.25);
    float line=1.-smoothstep(.048-aa*.62,.048+aa*.62,white);
    vec3 court=mix(vec3(.076,.17,.306)*sun,vec3(.96,.91,.794),line);
    if(b.x>0.&&b.x<65.&&b.y>0.&&b.y<75.&&mark.b>.19&&mark.b<.32)
      diffuseColor.rgb=mix(diffuseColor.rgb,court,1.-smoothstep(0.,aa,gap));
    // The north basketball court uses the mapped baselines and both goals share this centre line.
    vec2 d=p+vec2(3600.87,1821.828);
    vec2 hoop=abs(vec2(.934*d.x+.354*d.y,.934*d.y-.354*d.x));
    if(hoop.x<7.65&&hoop.y<12.78){
      float side=abs(max(hoop.x-7.28,hoop.y-12.39));
      float key=max(hoop.x-1.83,6.86-hoop.y);
      float circle=abs(length(hoop)-1.83);
      float arc=abs(length(hoop-vec2(0.,11.225))-6.02);
      float lineD=min(min(hoop.y,side),min(circle,min(arc,abs(key))));
      lineD=min(lineD,abs(length(hoop-vec2(0.,6.86))-1.83));
      float w=clamp(fwidth(lineD)*.56,.013,.17);
      vec3 coat=key<0.?vec3(.43,.139,.074):vec3(.076,.202,.164);
      float stripe=(1.-smoothstep(.05-w,.05+w,lineD))*step(max(hoop.x-7.36,hoop.y-12.46),0.);
      diffuseColor.rgb=mix(coat*sun,vec3(.956,.927,.766),stripe);
    }
    // Short-sided grass pitches south of Edgewood Avenue.
    vec2 lead=p+vec2(3572.4975,799.2035);
    vec2 trail=p+vec2(3609.4855,759.53025);
    vec2 field=dot(lead,lead)<dot(trail,trail)?lead:trail;
    vec2 f=abs(vec2(.691*field.x-.723*field.y,.723*field.x+.691*field.y));
    if(f.x<24.4&&f.y<35.){
      float side=max(f.x-23.95,f.y-34.55);
      float pen=abs(max(f.x-13.1,24.55-f.y));
      float box=abs(max(f.x-6.75,30.05-f.y));
      float lineD=min(min(f.y,abs(side)),min(abs(length(f)-6.45),min(pen,box)));
      float w=clamp(fwidth(lineD)*.6,.03,.25);
      float whitewash=(1.-smoothstep(.073-w,.073+w,lineD))*step(side,.075);
      float mow=.92+.08*step(.5,fract(f.y/8.6375));
      diffuseColor.rgb=mix(diffuseColor.rgb*mow,vec3(.77,.72,.59),.84*whitewash);
    }
  }
}`;
export function edgewoodGround(material,area,park,compact=false){
  if(!park||typeof document==='undefined'||area.x> -3040||area.z>=-490||area.z+area.l<=-1900)return;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  const map=park.surface??=surface(park,compact);
  park.refs=(park.refs??0)+1;
  material.addEventListener('dispose',()=>{
    if(!--park.refs){map.dispose();map.image.width=1;park.surface=null;}
  });
  material.customProgramCacheKey=()=>'edgewood-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.edgewoodMask={value:map};
    shader.fragmentShader='uniform sampler2D edgewoodMask;\n'+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n'+paint);
  };
}
