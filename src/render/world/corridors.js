// Each visible tile gets one small channel mask. Paint on the sloping ground instead of an
// overlapping road mesh. R covers asphalt, G marks white paint, B marks yellow paint.
import { CanvasTexture,Vector4 } from 'three';

function stroke(ctx,g,offset,color,width,dash=[]){
  ctx.lineWidth=width;ctx.strokeStyle=color;
  ctx.setLineDash(dash);
  ctx.beginPath();
  for(let j=0;j<g.length;j++){
    const [x,z]=g[j],a=g[Math.max(0,j-1)],b=g[Math.min(g.length-1,j+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],k=offset/(Math.hypot(dx,dz)||1);
    ctx.lineTo(x+k*dz,z-k*dx);
  }
  ctx.stroke();
}
function campusWalks(c,site){
  c.setLineDash([]);
  for(const g of site.lots){
    c.beginPath();
    for(const p of g)c.lineTo(...p);
    c.fillStyle='#f30000';c.fill();
  }
  for(const {g,cross} of site.paths){
    if(!cross)stroke(c,g,0,'#920000',1.83);
  }
  for(const [,t,g] of site.roads){
    if(t.service!=='parking_aisle')continue;
    for(let i=1;i<g.length;i++){
      const [x,z]=g[i-1],[a,b]=g[i],d=Math.hypot(a-x,b-z);
      if(d<12)continue;
      for(const sign of [-1,1])for(let j=2.5;j<d-1;j+=2.75){
        const at=w=>[x+((a-x)*j-(b-z)*w*sign)/d,z+((b-z)*j+(a-x)*w*sign)/d];
        stroke(c,[at(3.2),at(7.84)],0,'#ffba00',.197);
      }
    }
  }
}
function driveway(c,site){
  c.fillStyle='#ffff00';
  for(const {g,cross,id} of site.paths){
    if(cross&&![1379413936,729371159].includes(id)){
      c.lineCap='butt';
      stroke(c,g,0,'#ffff00',2.42,[.43,.71]);
    }
  }
}
function roadMask(x,z,w,l,ways,junctions,site,compact){
  const canvas=document.createElement('canvas'),scale=compact?1.25:2.5;
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(l*scale);
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(scale,0,0,scale,-x*scale,-z*scale);
  c.lineJoin='round';c.lineCap='round';
  const tar='#ff0000',white='#ffff00',yellow='#ff00ff';
  if(site)campusWalks(c,site);
  // Draw in passes across all roads so every connecting side road opens through the gutter.
  const surface=ways.filter(r=>!r.overpass);
  for(const {g,width,link,fast} of surface){
    if(!fast&&!link)stroke(c,g,0,'#910000',width+.99);
  }
  for(const {g,width} of surface)stroke(c,g,0,'#d30000',width+.39);
  for(const {g,width} of surface)stroke(c,g,0,tar,width);
  c.lineCap='butt';
  for(const {g,major,link,lanes,one,fast,width} of surface){
    if(!major&&!link)continue;
    if(!one&&lanes>1)for(const side of [-1,1])stroke(c,g,side*.225,yellow,.213);
    for(let j=1;j<lanes;j++){
      if(!one&&j===Math.floor(lanes/2))continue;
      stroke(c,g,(j-lanes*.5)*3.24,white,.235,[3.04,7.6]);
    }
    for(const side of [-1,1])stroke(c,g,side*(width*.5-(fast?1:.52)),one&&side===1?yellow:white,.188);
  }
  for(const j of junctions){
    const {x,z,dx,dz,width,along}=j;
    c.save();c.translate(x,z);c.rotate(Math.atan2(dz,dx));
    c.fillStyle=tar;
    c.fillRect(-along+.86,-width*.5,along*2-1.72,width);
    if(j.signal)for(const k of [-1,1]){
      c.fillStyle=white;
      for(let u=-width*.5+.63;u<=width*.5-.64;u+=1.03)c.fillRect(k*(along+.7)-1.32,u,2.64,.48);
      c.fillRect(k*(along+3.41)-.21,k===1?-width*.5:0,.42,width*.5);
    }
    c.restore();
  }
  if(site)driveway(c,site);
  const texture=new CanvasTexture(canvas);
  texture.flipY=false;texture.anisotropy=4;
  return texture;
}

export function corridorFinish(material,area,net,university,compact=false){
  if(!net||typeof document==='undefined')return;
  const x=area.x-2,z=area.z-2,w=area.w+4,l=area.l+4;
  const ways=net.roads.filter(r=>r.x1>=x-15&&r.z1>=z-15&&r.x0<=x+w+15&&r.z0<=z+l+15);
  if(!ways.length)return;
  const nearby=net.junctions.filter(j=>j.x>=x-20&&j.x<x+w+20&&j.z>=z-20&&j.z<z+l+20);
  const site=x< -3650&&x+w> -4700&&z<2300&&z+l>1070?university:null;
  const texture=roadMask(x,z,w,l,ways,nearby,site,compact);
  material.addEventListener('dispose',()=>{texture.dispose();texture.image.width=1;});
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>'south-road-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.roadMask={value:texture};
    shader.uniforms.roadRect={value:new Vector4(x,z,w,l)};
    const declarations='uniform sampler2D roadMask; uniform vec4 roadRect;\n';
    shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec2 p=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        vec3 strip=texture2D(roadMask,(p-roadRect.xy)/roadRect.zw).rgb;
        float fine=texture2D(inkNoise,p*.231).r;
        float scale=.72+.18*fine+.26*texture2D(inkNoise,p*.0167).g+.15*texture2D(inkNoise,p*.072).r;
        vec3 tar=vec3(.099,.104,.126)*scale;
        tar*=.63+.37*smoothstep(.84,1.,strip.r);
        tar=mix(vec3(.414,.386,.365)*scale,tar,smoothstep(.61,.8,strip.r));
        vec3 paint=mix(vec3(.835,.798,.71),vec3(.97,.581,.052),smoothstep(.03,.21,strip.b));
        float mark=strip.g+strip.b;
        float paintEdge=mix(smoothstep(.146,.329,mark),min(1.,mark*1.88),smoothstep(.083,.57,length(fwidth(p))));
        tar=mix(tar,paint,paintEdge*(.82+.14*fine));
        diffuseColor.rgb=mix(diffuseColor.rgb,tar,.929*smoothstep(.04,.57,strip.r));
      }`);
  };
}
