// Narrow masks follow the two routes. Keep driveways, trees and lots outside the curb in the source image.
import { CanvasTexture,Vector4 } from 'three';

function roads({poplar,grand,crossings}){
  const lines=[{points:poplar.slice(1),radius:4.52},
    {points:grand.filter(([x])=>x>1000&&x<2170),radius:5.77}];
  for(const {name,x,z,crossAxis:a} of crossings){
    if(name==='Grand Avenue')continue;
    const dx=35*Math.cos(a),dz=35*Math.sin(a);
    lines.push({points:[[x-dx,z-dz],[x+dx,z+dz]],radius:name==='Chapel Street'?5.1:4.45});
  }
  return lines;
}
function mask(area,paths,zone){
  const {x,z,w,l}=area,lines=[];
  let x0=x+w,z0=z+l,x1=x,z1=z;
  for(const {points,radius} of paths){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],u=Math.min(a[0],b[0])-10,v=Math.min(a[1],b[1])-10;
      const r=Math.max(a[0],b[0])+10,t=Math.max(a[1],b[1])+10;
      if(r<x||u>x+w||t<z||v>z+l)continue;
      x0=Math.min(x0,u);x1=Math.max(x1,r);z0=Math.min(z0,v);z1=Math.max(z1,t);
      lines.push({a,b,radius});
    }
  }
  if(!lines.length)return;
  x0=Math.max(x,Math.floor(x0));z0=Math.max(z,Math.floor(z0));
  x1=Math.min(x+w,Math.ceil(x1));z1=Math.min(z+l,Math.ceil(z1));
  const canvas=document.createElement('canvas');
  const scale=4;
  canvas.width=(x1-x0)*scale;canvas.height=(z1-z0)*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,-scale*x0,-scale*z0);
  c.lineCap='round';
  for(const [width,tint] of [[1.89,'#00fd00'],[.35,'#005600'],[0,'#ff0000']]){
    c.strokeStyle=tint;
    for(const {a,b,radius} of lines){
      c.lineWidth=2*(radius+width);
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
    }
  }
  c.fillStyle='#0000ff';
  zone.crossings.forEach(({x,z,axis,name})=>{
    if(name==='Grand Avenue'||name==='Lombard Street')return;
    c.save();c.translate(x,z);c.rotate(axis);
    for(const t of [-7.5,-5.6,5.6,7.5])c.fillRect(t,-4.31,.26,8.62);
    c.restore();
  });
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.anisotropy=4;
  return {map,frame:new Vector4(x0,z0,x1-x0,z1-z0)};
}
export function fairFinish(material,area,zone){
  if(!zone||typeof document==='undefined')return;
  const tile=mask(area,roads(zone),zone);
  if(!tile)return;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>tile.map.dispose());
  material.customProgramCacheKey=()=>'fair-surface-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.fairMap={value:tile.map};
    shader.uniforms.fairRect={value:tile.frame};
    shader.fragmentShader='uniform sampler2D fairMap;uniform vec4 fairRect;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        vec2 cell=(pos-fairRect.xy)/fairRect.zw;
        vec3 mark=texture2D(fairMap,cell).rgb;
        if(all(greaterThanEqual(cell,vec2(0.)))&&all(lessThanEqual(cell,vec2(1.)))){
          vec4 n=texture2D(inkNoise,pos*.093);
          float grit=texture2D(inkNoise,pos*.37).b;
          float sun=.79+.29*n.a+.19*(grit-.5)+.14*smoothstep(.02,.35,diffuseColor.r);
          vec3 tar=vec3(.125,.127,.156)*sun;
          vec3 walk=vec3(.39,.348,.296)*sun;
          vec2 d=pos-vec2(1487.01,-25.554);
          float k=d.y<0.?.1906:.1107;
          vec2 p=vec2(d.x-k*d.y,d.y+.091*d.x);
          vec2 aa=clamp(fwidth(p)*.64,vec2(.008),vec2(.22));
          float edge=abs(abs(p.y)-.165);
          float line=1.-smoothstep(.057-aa.y,.057+aa.y,edge);
          line*=step(8.,abs(p.x))*(1.-smoothstep(49.,59.,abs(p.x)));
          vec2 band=abs(abs(abs(p)-vec2(6.11,7.02))-1.09);
          vec2 stripe=1.-smoothstep(.125-aa,.125+aa,band);
          float paint=max(stripe.x*step(abs(p.y),5.8),stripe.y*step(abs(p.x),4.58));
          paint=max(paint,step(abs(p.x),4.3)*(1.-smoothstep(.185-aa.y,.185+aa.y,abs(p.y-9.15))));
          // Two parking rows at 243 Grand. Leave the southwest cut and centre aisle open.
          vec2 off=pos-vec2(1506.,-48.);
          vec2 lot=vec2(.993*off.x-.118*off.y,.118*off.x+.993*off.y);
          vec2 edgeDist=vec2(15.1,9.28)-abs(lot);
          float paving=smoothstep(0.,.3,min(edgeDist.x,edgeDist.y));
          float bay=abs(fract((lot.x+.43)/2.62)-.5)*2.62;
          float stall=1.-smoothstep(.048-aa.x,.048+aa.x,bay);
          float limit=lot.y<0.?14.4:10.72;
          float lane=step(3.96,abs(lot.y))*step(abs(lot.y),9.04)*step(abs(lot.x),limit);
          paint=max(paint,paving*lane*stall);
          diffuseColor.rgb=mix(diffuseColor.rgb,tar*.79,paving*.982);
          float alongWalk=abs(p.x)<7.1?p.y:p.x;
          float joint=abs(fract(alongWalk*.573)-.5);
          walk*=.71+.29*smoothstep(.002,.016+fwidth(alongWalk),joint);
          walk*=.83+.17*smoothstep(.3,.96,mark.g);
          diffuseColor.rgb=mix(diffuseColor.rgb,tar,.94*mark.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,walk,.88*mark.g);
          float age=.73+.26*smoothstep(.25,.67,n.a+grit*.22);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.58,.072),age*line);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.851,.71),age*max(paint,mark.b));
        }
      }`);
  };
}
