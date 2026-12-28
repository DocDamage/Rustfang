// Ground contact across the whole streaming radius, including quality steps without shadow maps.
// Project the silhouettes once per loaded tile. Store occlusion, not a second copy of the colour map.
import { CanvasTexture } from 'three';
import { queryArea } from '../../physics/colliders.js';

function footprint({rings,cx,cz,hx,hz,cos,sin}){
  if(rings)return rings[0];
  const point=(u,v)=>[cx+cos*u+sin*v,cz+cos*v-sin*u];
  return [point(-hx,-hz),point(hx,-hz),point(hx,hz),point(-hx,hz),point(-hx,-hz)];
}
// Reuse the static planting positions. Read live damage when drawing
// each mask so a felled tree immediately loses its shadow.
const treeCells=new WeakMap();
export function* shadeTrees(trees,x,z,w,l){
  let index=treeCells.get(trees);
  if(!index||index.size!==trees.length){
    const cells=new Map();
    for(const t of trees){
      const key=Math.floor(t.x/128)+','+Math.floor(t.z/128);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(t);
    }
    index={size:trees.length,cells};
    treeCells.set(trees,index);
  }
  for(let i=Math.floor((x-45)/128);i<=Math.floor((x+w+45)/128);i++)
    for(let j=Math.floor((z-45)/128);j<=Math.floor((z+l+45)/128);j++){
      const bucket=index.cells.get(i+','+j);
      if(bucket)for(const t of bucket)if(!t.ruin?.down&&t.x>=x-45&&t.x<=x+w+45&&t.z>=z-45&&t.z<=z+l+45)yield t;
    }
}
function shadowTile(plan,{x,z,w,l},texture){
  const map=texture?.image??document.createElement('canvas'),scale=plan.geo||plan.vegas?1:2;
  map.width=scale*w;map.height=scale*l;
  const c=map.getContext('2d',{alpha:false}),items=[];
  c.setTransform(scale,0,0,scale,-x*scale,-z*scale);
  c.lineJoin='round';c.lineCap='round';
  const count=queryArea(plan.colliders,x-45,z-45,x+w+45,z+l+45,items);
  c.fillStyle='#830000';
  for(let i=0;i<count;i++){
    const s=items[i],h=Math.min(54,s.maxY-s.minY);
    if(h<1.05||Math.min(s.hx,s.hz)<.45)continue;
    const ring=footprint(s),u=-h*.49,v=h*.6;
    c.beginPath();
    for(const [a,b] of ring)c.lineTo(a+u,b+v);
    c.closePath();c.fill('evenodd');
    for(let j=1;j<ring.length;j++){
      const [a,b]=ring[j-1],[d,e]=ring[j];
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(d+u,e+v);c.lineTo(a+u,b+v);c.closePath();c.fill();
    }
  }
  // Use separate channels to keep the base of each tree and wall darker than the cast shadow.
  c.globalCompositeOperation='lighten';
  for(const t of shadeTrees(plan.trees,x,z,w,l)){
    const u=t.x-.36*t.h,v=t.z+.44*t.h;
    c.lineWidth=.44;c.strokeStyle='#8a0000';c.beginPath();c.moveTo(t.x,t.z);c.lineTo(u,v);c.stroke();
    c.fillStyle='#980000';c.beginPath();
    if(t.kind==='broadleaf')c.ellipse(u,v,t.w*1.21,t.w*1.47,.58,0,2*Math.PI);
    else if(t.kind==='palm'){
      for(let k=0;k<24;k++){
        const a=k*Math.PI/12,r=t.w*(k%2?.28:1.64);
        c.lineTo(u+r*Math.cos(a),v+r*Math.sin(a));
      }
    }else{
      c.moveTo(t.x-t.h*.13-t.w*.74,t.z+t.h*.15-t.w*.61);
      c.lineTo(t.x-t.h*.49,t.z+t.h*.6);c.lineTo(t.x-t.h*.13+t.w*.74,t.z+t.h*.15+t.w*.61);
    }
    c.closePath();c.fill();
    c.fillStyle='#00d000';c.beginPath();c.ellipse(t.x,t.z,1.25,.95,.2,0,Math.PI*2);c.fill();
  }
  c.strokeStyle='#00ae00';c.lineWidth=1.9;
  for(const s of items){
    if(Math.min(s.hx,s.hz)<.45||s.maxY-s.minY<1.05||s.minY>plan.colliders.land.heightAt(s.cx,s.cz)+2)continue;
    c.beginPath();for(const a of footprint(s))c.lineTo(...a);c.stroke();
  }
  const mask=texture??new CanvasTexture(map);mask.flipY=false;mask.needsUpdate=true;
  return mask;
}
export function shadeGround(material,plan,area){
  if(typeof document==='undefined')return;
  const mask=shadowTile(plan,area),before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.refreshShadow=()=>shadowTile(plan,area,mask);
  material.addEventListener('dispose',()=>{mask.dispose();mask.image.width=1;});
  material.customProgramCacheKey=()=>'shadow-tile-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.shadowTile={value:mask};
    shader.vertexShader='varying vec2 groundUv;\n'+shader.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\ngroundUv=uv;');
    shader.fragmentShader='uniform sampler2D shadowTile; varying vec2 groundUv;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec2 shade=texture2D(shadowTile,groundUv).rg;
        float projectedShade=shade.r;
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
          projectedShade*=smoothstep(46.,115.,length(vViewPosition));
        #endif
        outgoingLight*=vec3(1.)-vec3(.71,.63,.38)*projectedShade-vec3(.44,.45,.4)*shade.g;
        #include <opaque_fragment>`);
  };
}
