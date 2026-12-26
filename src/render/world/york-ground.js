import { CanvasTexture,Vector4 } from 'three';

// Roads share their OSM centre lines with the vehicle tests. Leave the unmarked block by Toad's open.
function routeMask(x,z,w,h,ways){
  const canvas=document.createElement('canvas'),scale=4;
  canvas.width=w*scale;canvas.height=h*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,-x*scale,-z*scale);
  c.lineJoin='round';
  for(const {geometry:g,tags} of ways){
    c.beginPath();
    for(const v of g)c.lineTo(...v);
    c.lineCap='round';
    c.setLineDash([]);c.lineWidth=tags.highway==='residential'?7.3:tags.lanes==='3'?10.25:8.64;
    c.strokeStyle='#ff0000';c.stroke();
  }
  for(const {geometry:g,tags} of ways){
    if(tags.lane_markings==='no'||tags.highway==='residential')continue;
    const one=tags.oneway==='yes';
    c.setLineDash(one?[2.82,6.4]:[]);
    c.lineWidth=.165;c.lineCap='butt';
    for(const offset of one?(tags.lanes==='3'?[-1.63,1.63]:[0]):[-.155,.155]){
      c.beginPath();
      for(let i=0;i<g.length;i++){
        const a=g[Math.max(0,i-1)],b=g[Math.min(g.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1];
        const u=(offset+(one?0:tags.lanes==='3'?1.63:0))/(Math.hypot(dx,dz)||1);
        c.lineTo(g[i][0]+dz*u,g[i][1]-dx*u);
      }
      c.strokeStyle=one?'#ffff00':'#ff00ff';c.stroke();
    }
  }
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.anisotropy=4;
  return map;
}

// The York Street stores share a brick pavement, a stone curb and a narrow gutter.
// Project to the existing terrain so there is no floating edge or vertical step in the road mesh.
export function yorkFinish(material,area,ways){
  if(!ways?.length||typeof document==='undefined')return;
  const x=Math.max(-1820,area.x)-1,z=Math.max(-500,area.z)-1;
  const w=Math.min(-1120,area.x+area.w)-x+1,h=Math.min(608,area.z+area.l)-z+1;
  if(w<3||h<3)return;
  const map=routeMask(x,z,w,h,ways);
  material.addEventListener('dispose',()=>map.dispose());
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>'york-brick-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.yorkRoad={value:map};
    shader.uniforms.yorkRect={value:new Vector4(x,z,w,h)};
    const prefix='uniform sampler2D yorkRoad;uniform vec4 yorkRect;\n';
    shader.fragmentShader=prefix+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        vec2 uvY=(pos-yorkRect.xy)/yorkRect.zw;
        vec3 markY=texture2D(yorkRoad,uvY).rgb;
        if(all(greaterThan(uvY,vec2(0.)))&&all(lessThan(uvY,vec2(1.)))){
          float grain=.77+.31*texture2D(inkNoise,pos*.07).g+.15*texture2D(inkNoise,pos*.33).b;
          vec3 tar=vec3(.102,.111,.125)*grain;
          tar=mix(tar,vec3(.87,.825,.747),markY.g);
          tar=mix(tar,vec3(.89,.557,.103),markY.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,tar,markY.r*.931);
        }
        vec2 pt=pos-vec2(-1229.601,-327.801);
        vec2 p=vec2(dot(pt,vec2(-.50031,.86585)),dot(pt,vec2(.86585,.50031)));
        vec2 size=fwidth(p);
        float reach=smoothstep(-3.5,0.,p.x)*(1.-smoothstep(91.,95.,p.x));
        float d=p.y-.006*p.x;
        if(reach>.001&&d<17.8&&p.y>-.9){
          vec4 grain=texture2D(inkNoise,p*.081);
          float noise=texture2D(inkNoise,p*.24).b;
          float value=.763+.32*grain.g+.19*noise;
          vec2 unit=vec2(p.x/.284,d/.142);
          unit.x+=.5*mod(floor(unit.y),2.);
          vec2 delta=abs(fract(unit)-.5);
          float soft=clamp(.61*length(size)/.142,.005,.52);
          float line=smoothstep(.465-soft,.488+soft,max(delta.x,delta.y));
          float variation=texture2D(inkNoise,(floor(unit)+.5)/256.).b;
          vec3 brick=mix(vec3(.227,.082,.059),vec3(.408,.19,.12),variation);
          brick=mix(brick,vec3(.088,.065,.069),line*.65);
          brick*=value*(.74+.26*smoothstep(0.,1.75,d));
          float curb=smoothstep(3.74,3.79,d)-smoothstep(4.07,4.12,d);
          float joints=smoothstep(.47,.49+size.x,abs(fract(p.x*.67)-.5));
          vec3 kerb=vec3(.44,.40,.35)*value*(1.-.46*joints);
          vec3 street=vec3(.115,.12,.142)*value;
          street*=.6+.4*smoothstep(4.2,4.62,d);
          vec3 ink=mix(brick,street,smoothstep(3.97,4.,d));
          ink=mix(ink,kerb,curb);
          // The club block has a cycle lane on the right, with no centre stripe.
          float cw=clamp(.64*size.y,.012,.19);
          float lane=1.-smoothstep(.053-cw,.053+cw,abs(d-11.12));
          ink=mix(ink,vec3(.86,.824,.721),lane*.89);
          float gap=abs(fract((d-13.1)/1.52)-.5)*1.52;
          float seam=1.-smoothstep(.016,.032+cw,gap);
          vec3 walk=vec3(.386,.349,.301)*value*(1.-.29*max(joints,seam));
          ink=mix(ink,walk,smoothstep(12.85,12.91,d));
          ink=mix(ink,kerb,smoothstep(12.79,12.83,d)-smoothstep(13.09,13.14,d));
          float fade=reach*smoothstep(-.8,-.3,p.y)*(1.-smoothstep(16.8,17.8,d));
          diffuseColor.rgb=mix(diffuseColor.rgb,ink,.956*fade);
        }
      }`);
  };
}
