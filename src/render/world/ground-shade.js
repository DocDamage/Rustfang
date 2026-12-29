// Ground contact across the whole streaming radius, including quality steps without shadow maps.
// Project the silhouettes once per loaded tile. Store occlusion, not a second copy of the colour map.
import {CanvasTexture,DataTexture,LinearFilter,LinearMipmapLinearFilter,RGBAFormat} from 'three';
import { queryArea } from '../../physics/colliders.js';
import { palmSeed } from './palm-shape.js';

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
// Rasterize Elm masks on one shared CPU canvas. A resident tile owns only its uploaded bytes.
let scratch;
// Past the live shadow volumes keep a cheap spread of actual frond-shaped silhouettes.
function palmShade(ctx,t,u,v){
  const seed=palmSeed(t.x,t.z),turn=seed/4294967296*Math.PI*2;
  for(let i=0;i<9;i++){
    const a=turn+i*2.399963,c=Math.cos(a),s=Math.sin(a),w=t.w*(.8+.5*((seed>>>i)&7)/7);
    const reach=(f,side)=>[u+w*(f*c-.24*side*s),v+w*(f*s+.24*side*c)];
    ctx.moveTo(u,v);
    ctx.quadraticCurveTo(...reach(.44,-.79),...reach(1,0));
    ctx.quadraticCurveTo(...reach(.57,.83),u,v);
    ctx.closePath();
  }
}
function shadowTile(plan,{x,z,w,l},texture){
  const cpu=plan.stage?.theme==='elm';
  const map=cpu?(scratch??=document.createElement('canvas')):texture?.image??document.createElement('canvas');
  const scale=plan.geo||plan.vegas?1:2;
  map.width=scale*w;map.height=scale*l;
  const c=map.getContext('2d',{alpha:false,willReadFrequently:cpu}),items=[];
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
    else if(t.kind==='palm')palmShade(c,t,u,v);
    else{
      c.moveTo(t.x-t.h*.13-t.w*.74,t.z+t.h*.15-t.w*.61);
      c.lineTo(t.x-t.h*.49,t.z+t.h*.6);c.lineTo(t.x-t.h*.13+t.w*.74,t.z+t.h*.15+t.w*.61);
    }
    c.closePath();c.fill();
    if(t.kind==='fir'){
      // Store the extent of the drip line in the remaining channel of the streamed shadow tile.
      const r=t.w*1.38;
      const layer=c.createRadialGradient(t.x,t.z,.01,t.x,t.z,r);
      layer.addColorStop(0,'#0000ff');layer.addColorStop(.53,'#0000b8');layer.addColorStop(1,'#000000');
      c.fillStyle=layer;
      c.fillRect(t.x-r,t.z-r,2*r,2*r);
    }
    c.fillStyle='#00d000';c.beginPath();c.ellipse(t.x,t.z,1.25,.95,.2,0,Math.PI*2);c.fill();
  }
  c.strokeStyle='#00ae00';c.lineWidth=1.9;
  for(const s of items){
    if(Math.min(s.hx,s.hz)<.45||s.maxY-s.minY<1.05||s.minY>plan.colliders.land.heightAt(s.cx,s.cz)+2)continue;
    c.beginPath();for(const a of footprint(s))c.lineTo(...a);c.stroke();
  }
  if(!cpu){
    const mask=texture??new CanvasTexture(map);
    mask.flipY=false;mask.needsUpdate=true;
    return mask;
  }
  const {data,width,height}=c.getImageData(0,0,map.width,map.height);
  if(texture){
    texture.image.data.set(data);
    texture.needsUpdate=true;
    return texture;
  }
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
  const mask=new DataTexture(bytes,width,height,RGBAFormat);
  mask.generateMipmaps=true;
  mask.magFilter=LinearFilter;
  mask.minFilter=LinearMipmapLinearFilter;
  mask.needsUpdate=true;
  return mask;
}
export function shadeGround(material,plan,area){
  if(typeof document==='undefined')return;
  const mask=shadowTile(plan,area),before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.refreshShadow=()=>shadowTile(plan,area,mask);
  material.addEventListener('dispose',()=>{
    mask.dispose();
    if(mask.isDataTexture)mask.image.data=null;
    else mask.image.width=1;
  });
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
