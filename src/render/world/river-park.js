// Fair Haven's river walk along Front Street. All fixtures use the same stationing as the collision model.
import { CanvasTexture, LinearFilter } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { framed, drawBeam } from '../arena/boxes.js';

export function riverParkFinish(material,area,park){
  if(!park||typeof document==='undefined')return;
  const {x,z,w,l}=area;
  if(x+w<1943||x>2180||z+l< -35||z>414)return;
  const canvas=document.createElement('canvas');
  canvas.width=560;canvas.height=960;
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,-3840,120);
  for(const ring of [park.bounds,park.lawn]){
    c.beginPath();c.moveTo(...ring[0]);
    for(const p of ring.slice(1))c.lineTo(...p);
    c.closePath();c.clip();
  }
  c.fillStyle='#ff0000';c.fillRect(1920,-60,280,480);
  c.lineCap='round';c.lineJoin='round';
  for(const [width,style] of [[2.75,'#0000ff'],[2.13,'#00ff00']]){
    c.lineWidth=width;c.strokeStyle=style;c.beginPath();
    for(const path of park.walks){
      c.moveTo(...path[0]);
      for(const pt of path.slice(1))c.lineTo(...pt);
    }
    c.stroke();
  }
  const mask=new CanvasTexture(canvas);
  mask.flipY=false;mask.magFilter=LinearFilter;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>mask.dispose());
  material.customProgramCacheKey=()=>'river-park-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.riverParkMap={value:mask};
    shader.fragmentShader='uniform sampler2D riverParkMap;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec2 pos=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        vec3 path=texture2D(riverParkMap,(pos-vec2(1920.,-60.))/vec2(280.,480.)).rgb;
        float tone=dot(diffuseColor.rgb,vec3(.25,.65,.1));
        float noise=texture2D(inkNoise,pos*.083).a;
        float light=.58+smoothstep(.012,.126,tone)*.65+.08*(noise-.5);
        vec3 lawn=mix(vec3(.092,.186,.058),vec3(.188,.264,.075),smoothstep(.28,.72,noise));
        diffuseColor.rgb=mix(diffuseColor.rgb,lawn*light,path.r*.82);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.13,.11),path.b*.9);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.23,.21)*(.88+.24*noise),path.g*.92);
      }`);
  };
}

const metal=0x273136,edge=0x495657,black=0x161d21;
function box(q,frame,y,u,v,width,depth,h0,h1,color){
  const [x,,z]=framed(frame)(u,0,v);
  drawBeam(q,{x,z,yaw:frame.yaw,hx:width/2,hz:depth/2,y0:y+h0,y1:y+h1},color,'plain',999);
}
function turn(q,at,steps,n){
  for(let i=1;i<steps.length;i++){
    const [h,r]=steps[i-1],[H,R,color]=steps[i];
    const p=(k,height,radius)=>at(radius*Math.cos(k*2*Math.PI/n),height,radius*Math.sin(k*2*Math.PI/n));
    for(let j=0;j<n;j++){
      q.quad([p(j,h,r),p(j,H,R),p(j+1,H,R),p(j+1,h,r)],color);
    }
  }
}
function lantern(q,f,y,detail){
  const at=framed(f);
  const profile=detail?[
    [-.16,.17],[.05,.17,black],[.09,.13,edge],[.34,.11,metal],[.43,.075,edge],
    [.53,.075,black],[.55,.053,edge],[2.88,.042,metal],[2.92,.073,edge],[2.99,.073,black],
    [3.02,.056,edge],[3.11,.13,metal],[3.145,.13,black],[3.48,.204,0xffe6a2],
    [3.5,.23,edge],[3.54,.23,black],[3.63,.074,metal],[3.65,.037,edge],[3.71,.036,black],[3.75,0,metal],
  ]:[[-.1,.09],[3.1,.068,metal],[3.47,.21,0xffe6a2],[3.66,.02,black]];
  turn(q,(u,h,v)=>at(u,y+h,v),profile,detail?6:4);
  if(!detail)return;
  const p=(r,h,a)=>at(r*Math.cos(a),y+h,r*Math.sin(a));
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    q.quad([p(.132,3.13,a-.072),p(.208,3.49,a-.052),p(.208,3.49,a+.052),p(.132,3.13,a+.072)],black);
  }
}
function bench(q,f,y,detail){
  const board=(u,v,w,l,h,H,c)=>box(q,f,y,u,v,w,l,h,H,c);
  for(const side of [-.68,.68]){
    board(0,side,.11,.068,-.12,.395,metal);
    board(.01,side,.51,.055,.366,.405,black);
    board(-.252,side,.05,.045,.38,.87,metal);
    if(detail){
      board(.16,side,.035,.045,.411,.62,black);
      board(-.043,side,.444,.047,.606,.638,edge);
      board(-.012,side,.335,.078,0,.04,black);
    }
  }
  const count=detail?5:1;
  for(let i=0;i<count;i++){
    board(-.197+(i+.5)*.48/count,0,.454/count,1.86,.405,.45,i%2?0x83857a:0x999687);
    board(-.202,0,.045,1.86,.515+i*.36/count,.515+(i+.89)*.36/count,i%2?0x909085:0xa8a495);
  }
}

function promenade(q,f,y,detail){
  const {length,width}=f,at=framed(f),half=length/2;
  const beam=(u,v,w,l,h,H,c)=>box(q,f,y,u,v,w,l,h,H,c);
  if(width){
    // Build the joints into the pavement so the edges remain continuous at low viewing angles.
    beam(-width/2,0,width,length,-.78,-.048,0x646667);
    const count=detail?Math.round(length/4.9):1;
    const paving=(start,end,tint)=>{
      const p=(u,v)=>at(u,y,v);
      q.quad([p(-.41,start),p(-width,start),p(-width,end),p(-.41,end)],tint);
    };
    for(let i=0;i<count;i++){
      const v=length*i/count-half,end=length*(i+1)/count-half;
      if(i)paving(v,v+.021,0x696969);
      paving(i?v+.021:v,end,[0x797877,0x7b7a7a,0x767777,0x777674][i%4]);
    }
    beam(-width+.076,0,.152,length,-.08,.035,0xafa895);
    beam(-.728,0,.075,length,-.04,.018,0xe9e2cd);
  }
  // Tidal staining at the base of the wall, cap stones, then the double rail with ball finials.
  beam(-.29,0,.58,length,-y-.64,-.28,0x686c68);
  beam(-.289,0,.596,length,-y-.05,-y+.43,0x3f4945);
  beam(-.29,0,.60,length,-.31,.112,0x878581);
  beam(-.308,0,.74,length,-.023,.148,0xc5c0af);
  beam(-.16,0,.052,length,.241,.28,black);
  beam(-.16,0,.064,length,1.16,1.225,metal);
  const bays=Math.max(1,Math.round(length/2.5)),pitch=length/bays;
  for(let i=0;i<=bays;i++){
    const v=i*pitch-half;
    beam(-.16,v,.095,.095,.148,1.25,black);
    if(!detail)continue;
    beam(-.16,v,.168,.168,.148,.218,edge);
    turn(q,(u,h,d)=>at(u-.16,y+h,d+v),[[1.235,.038],[1.3,.076,metal],[1.35,.048,edge],[1.37,0,metal]],6);
    if(i===bays)continue;
    const count=Math.max(1,Math.round(pitch/.148));
    for(let j=1;j<count;j++){
      const z=v+j*pitch/count,w=.015;
      q.quad([at(-.16,y+.275,z+w),at(-.16,y+.275,z-w),at(-.16,y+1.16,z-w),at(-.16,y+1.16,z+w)],metal);
    }
    beam(-.32,v,.69,.018,.148,.152,0x625f58);
  }
}

export function riverParkMesh(park,detail){
  const q=createMeshBuilder();
  for(const f of park.spans)promenade(q,f,park.height,detail);
  for(const f of park.fixtures)(f.kind==='lamp'?lantern:bench)(q,f,park.height,detail);
  return q.build();
}
