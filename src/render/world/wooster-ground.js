// Follow the two disjoint named centerlines. The elevated highway interrupts Wooster east of Franklin.
// The one-way restaurant block has no center stripe. Walk joints are painted at pixel scale in world space.
import { CanvasTexture,Vector4 } from 'three';

const finish=`
{
  vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec2 uvW=(pos-woosterRect.xy)/woosterRect.zw;
  vec3 maskW=texture2D(woosterPaving,uvW).rgb;
  vec4 inkW=texture2D(inkNoise,pos*.082);
  float grain=texture2D(inkNoise,pos*.291).b;
  vec2 p=vec2(pos.x+.055*pos.y,pos.y-.055*pos.x);
  vec2 aa=clamp(fwidth(p)*.63,.005,.25);
  float factor=.68+.29*inkW.r+.21*grain+.19*smoothstep(.01,.27,diffuseColor.r);
  vec2 joint=abs(fract(p/vec2(1.52,1.73))-.5)*vec2(1.52,1.73);
  vec2 edge=1.-smoothstep(.013-aa,.013+aa,joint);
  float tile=.67+.33*fract(sin(dot(floor(p/vec2(1.52,1.73)+.5),vec2(17.43,11.51)))*819.);
  vec3 walk=vec3(.468,.404,.32)*(.72+.28*tile)*(1.-.38*max(edge.x,edge.y));
  vec3 tar=vec3(.118,.118,.146)*(.91+.12*inkW.g);
  float row=step(.5,fract(p.y/.238))*.5;
  vec2 bond=abs(fract(p/vec2(.242,.119)+vec2(row,0.))-.5)*vec2(.242,.119);
  vec2 mortar=1.-smoothstep(.006-aa,.006+aa,bond);
  vec3 paver=vec3(.36,.132,.078)+vec3(.13,.08,.055)*max(mortar.x,mortar.y);
  float apron=step(.35,maskW.g)*(1.-step(.8,maskW.g))*step(maskW.r,.01);
  vec3 base=mix(diffuseColor.rgb,tar*factor,.953*maskW.r);
  base=mix(base,mix(walk,paver,apron)*factor,smoothstep(.0,.48,maskW.g)*.96);
  diffuseColor.rgb=mix(base,vec3(.87,.79,.66),maskW.b*(.65+.29*inkW.a));
}`;

function mark(c,paths){
  c.lineCap='butt';c.lineJoin='round';
  // The Spot's parking court, aligned to the west wall of the adjacent shop.
  c.save();c.translate(-207.85,608.79);c.rotate(.056);
  c.fillStyle='#f20000';c.fillRect(0,0,22.86,31.18);
  c.fillStyle='#00ff00';c.fillRect(0,0,13.2,1.58);
  c.fillStyle='#0000ed';
  for(let j=0;j<=9;j++){
    c.fillRect(.18,2.53+2.69*j,5.08,.125);
    c.fillRect(17.32,2.53+2.69*j,5.08,.125);
  }
  c.restore();
  for(const [width,tint] of [[16.92,'#00ff00'],[9.77,'#009900'],[9.06,'#ff0000']]){
    c.strokeStyle=tint;c.lineWidth=width;
    for(const path of paths){
      c.beginPath();for(const p of path)c.lineTo(...p);c.stroke();
    }
  }
  // Keep junctions and the rear pizzeria's driveway clear through the sidewalk.
  c.fillStyle='#ff0000';
  for(const [x,z,w,h] of [[-380,637,8.65,5.9],[-278.9,630,8.18,7.5],[-178.2,648,8.07,6.5],
    [-91.15,639,8.45,7.42],[-196,634,7.4,8.1]]){
    c.fillRect(x-w/2,z,w,h);
  }
  c.fillStyle='#0000ff';
  for(const [x,z] of [[-384.996,633.808],[-286.352,639.209],[-159.671,646.185]]){
    c.save();c.translate(x,z);c.rotate(.055);
    for(let j=0;j<10;j++)c.fillRect(-1.29,-4.318+.91*j,2.58,.407);
    c.restore();
  }
}
export function woosterFinish(material,area,paths){
  if(!paths?.length||typeof document==='undefined')return;
  const x=Math.max(-482,area.x),z=Math.max(595,area.z);
  const w=Math.min(area.x+area.w,365)-x,h=Math.min(area.z+area.l,682)-z;
  if(w<=0||h<=0)return;
  const canvas=document.createElement('canvas'),scale=6;
  canvas.width=(w+2)*scale;canvas.height=(h+2)*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,(1-x)*scale,(1-z)*scale);
  mark(c,paths);
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.anisotropy=4;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>map.dispose());
  material.customProgramCacheKey=()=>'wooster-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.woosterRect={value:new Vector4(x-1,z-1,w+2,h+2)};
    shader.uniforms.woosterPaving={value:map};
    const prefix='uniform sampler2D woosterPaving;uniform vec4 woosterRect;\n';
    shader.fragmentShader=prefix+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n'+finish);
  };
}
