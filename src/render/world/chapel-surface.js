// Ground markings run in the terrain's own pass. The seams of the 4 m terrain mesh never cover a line.
import { CanvasTexture,Vector4 } from 'three';

const pitch=`
{
  vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec2 uvPark=(pos-vec2(840.,555.))/vec2(220.,300.);
  vec3 layer=texture2D(chapelGround,uvPark).rgb;
  vec4 n=texture2D(inkNoise,pos*.061);
  float grit=texture2D(inkNoise,pos*.32).b;
  float tone=dot(diffuseColor.rgb,vec3(.22,.66,.12));
  float light=.75+.22*n.r+.29*smoothstep(.014,.17,tone)+.08*(grit-.5);
  float row=smoothstep(.24,.58,fract((pos.y-.112*pos.x)/8.5));
  vec3 lawn=mix(vec3(.083,.174,.046),vec3(.23,.317,.091),.61*n.a+.31*n.b+.08*row);
  diffuseColor.rgb=mix(diffuseColor.rgb,lawn*light,layer.r*.91);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.246,.211,.18)*(.86+.21*n.b),layer.g*.93);
  float plaza=length(pos-vec2(881.,611.5));
  vec3 stone=mix(vec3(.43,.394,.33),vec3(.585,.534,.431),grit);
  diffuseColor.rgb=mix(diffuseColor.rgb,stone*light,1.-smoothstep(6.32,6.46,plaza));
  vec3 clay=mix(vec3(.365,.152,.081),vec3(.561,.299,.151),n.a);
  diffuseColor.rgb=mix(diffuseColor.rgb,clay*(.88+.27*grit),layer.b*.96);
  vec2 ball=pos-chapelPlate.xy;
  ball=vec2(dot(ball,chapelPlate.zw),dot(ball,vec2(-chapelPlate.w,chapelPlate.z)));
  vec2 base=abs(abs(ball-vec2(-9.144,9.144))-vec2(9.144));
  float delta=max(base.x,base.y);
  float bag=1.-smoothstep(.182,.22+fwidth(delta),delta);
  float foul=min(abs(ball.x)+max(0.,-ball.y),abs(ball.y)+max(0.,ball.x));
  float chalk=(1.-smoothstep(.026,.074+fwidth(foul),foul))*(1.-smoothstep(23.,50.,length(ball)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.825,.62),max(bag,.65*chalk));
  vec2 mat=pos-chapelCourt.xy;
  mat=abs(vec2(dot(mat,chapelCourt.zw),dot(mat,vec2(-chapelCourt.w,chapelCourt.z))));
  vec2 q=vec2(abs(mat.x-9.12),mat.y);
  float border=max(mat.x-19.96,mat.y-15.65);
  vec2 aa=clamp(fwidth(q)*.58,.008,.2);
  float outside=max(q.x-7.63,q.y-12.96);
  float t=max(aa.x,aa.y);
  float key=max(q.x-1.86,7.22-q.y);
  float outer=abs(length(q-vec2(0.,11.64))-6.14);
  float stripe=min(abs(outside),min(abs(key),min(outer,q.y)));
  stripe=min(stripe,abs(length(q)-1.82));
  stripe=min(stripe,abs(length(q-vec2(0.,7.22))-1.86));
  vec3 court=mix(vec3(.117,.294,.214),vec3(.36,.108,.098),smoothstep(-t,t,outside));
  float white=(1.-smoothstep(.039-t,.039+t,stripe))*(1.-smoothstep(.045,.045+t,outside));
  court=mix(court,vec3(.94,.875,.722),white);
  diffuseColor.rgb=mix(diffuseColor.rgb,court*(.85+.13*grit+.14*n.a),1.-smoothstep(-t,t,border));
}`;
function site({x,z,yaw}){
  return new Vector4(x,z,Math.cos(yaw),-Math.sin(yaw));
}
export function chapelParkFinish(material,area,park){
  if(!park||typeof document==='undefined')return;
  const {x,z,w,l}=area;
  if(x+w<846||x>1057||z+l<563||z>864)return;
  const canvas=document.createElement('canvas');
  canvas.width=880;canvas.height=1200;
  const c=canvas.getContext('2d');
  c.setTransform(4,0,0,4,-3360,-2220);
  c.save();
  for(const ring of [park.bounds,park.lawn]){
    c.beginPath();for(const p of ring)c.lineTo(...p);c.closePath();c.clip();
  }
  c.fillStyle='#ff0000';c.fillRect(840,555,220,300);
  c.lineCap='round';c.lineJoin='round';c.lineWidth=2.12;c.strokeStyle='#00ff00';
  for(const path of park.walks){
    c.beginPath();for(const pt of path)c.lineTo(...pt);c.stroke();
  }
  c.fillStyle='#00ff00';c.beginPath();c.arc(park.monument.x,park.monument.z,6.42,0,Math.PI*2);c.fill();
  c.fillStyle='#0000ff';
  for(const [u,v,a,b] of [[1021.8,747.3,8.1,12.1],[883,678,10.4,19.8]]){
    c.beginPath();c.ellipse(u,v,a,b,-.09,0,Math.PI*2);c.fill();
  }
  c.translate(park.plate.x,park.plate.z);c.rotate(-park.plate.yaw);
  c.beginPath();c.moveTo(1.8,-2.8);c.quadraticCurveTo(3.1,-2.8,3.1,-1.3);
  c.lineTo(3.1,14);c.bezierCurveTo(3,30,-13,37,-25,26);
  c.bezierCurveTo(-37,16,-31,-2.8,-13,-2.8);c.closePath();c.fill();
  c.restore();
  c.strokeStyle='#00ff00';c.lineWidth=2.48;c.lineJoin='round';
  c.beginPath();for(const pt of park.riverPath)c.lineTo(...pt);c.stroke();
  const map=new CanvasTexture(canvas);map.flipY=false;map.anisotropy=4;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>map.dispose());
  material.customProgramCacheKey=()=>'chapel-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.chapelGround={value:map};
    shader.uniforms.chapelCourt={value:site(park.court)};
    shader.uniforms.chapelPlate={value:site(park.plate)};
    const params='uniform sampler2D chapelGround;uniform vec4 chapelCourt;uniform vec4 chapelPlate;\n';
    shader.fragmentShader=params+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>'+pitch);
  };
}
