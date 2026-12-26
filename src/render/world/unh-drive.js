// Painted arrows and crosswalk at 300 Boston Post. Coordinates follow the Connecticut ECO
// ortho export at 5 cm per pixel with upper left in game metres (-3975,1810).
import { CanvasTexture } from 'three';
function markings(){
  const canvas=document.createElement('canvas');
  canvas.width=1000;canvas.height=800;
  const c=canvas.getContext('2d');
  c.fillStyle='#ffffff';c.lineJoin='round';
  function paint(s,width=0,color='#ffffff'){
    const p=new Path2D(s);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p);}
    else c.fill(p);
  }
  for(let i=0;i<13;i++){
    const x=381+i*19.85,y=246-i*9.92;
    c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y-4);c.lineTo(x+8,y+61);c.lineTo(x,y+65);
    c.closePath();c.fill();
  }
  for(let i=0;i<14;i++){
    const x=181+4.09*i,y=316-24.4*i;
    paint('M'+x+' '+y+' l49 -23',9);
  }
  paint('M496 281 L529 802',7,'#fff087');
  paint('M492 281 L633 269',6);
  paint('M565 276 L582 521',3);
  paint('M550 340 l12 31 -9 -4 4 55 -7 0 Q549 397 535 397 L536 412 518 392 535 374 535 386 Q547 388 549 394 '+
    'L546 367 540 372 Z');
  paint('M590 417 Q584 388 608 381 L603 367 625 382 610 407 609 392 Q594 393 598 417 Z');
  for(let i=0;i<4;i++)c.fillRect(327+i*.7,732+18*i,49,10);
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.anisotropy=8;
  return map;
}
export function entryLines(material,area){
  if(area.x!==-4200||area.z!==1300||typeof document==='undefined')return;
  const texture=markings();
  material.addEventListener('dispose',()=>texture.dispose());
  const initial=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>'pruden-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    initial.call(material,shader,renderer);
    shader.uniforms.prudenMask={value:texture};
    shader.fragmentShader='uniform sampler2D prudenMask;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      {
        vec2 p=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
        vec2 uv=(p-vec2(-3975.,1810.))/vec2(50.,40.);
        vec4 mark=texture2D(prudenMask,uv);
        if(all(greaterThan(uv,vec2(.001)))&&all(lessThan(uv,vec2(.999)))){
          vec3 white=mix(vec3(.99,.61,.08),vec3(.83,.83,.781),smoothstep(.58,.83,mark.b));
          diffuseColor.rgb=mix(diffuseColor.rgb,white,mark.a*(.82+.135*texture2D(inkNoise,p*.18).b));
        }
      }`);
  };
}
