// Paint in metres on the CT ground. One atlas is shared by all intersecting terrain tiles.
import { CanvasTexture,SRGBColorSpace } from 'three';
const paper='#fcf9ef',gold='#ffc832',blue='#073375',chalk='#fffedf';
function polygon(c,pts,color){
  c.beginPath();
  for(const p of pts)c.lineTo(...p);
  c.closePath();c.fillStyle=color;c.fill();
}
function word(c,name,x,z,width,h,r=0,ink=blue){
  c.save();c.translate(x,z);c.rotate(r);c.fillStyle=ink;
  c.textBaseline='middle';c.textAlign='center';c.font='italic 900 100px serif';
  c.scale(width/c.measureText(name).width,h/67);
  c.fillText(name,0,0);c.lineWidth=1.3;c.strokeStyle=ink;c.strokeText(name,0,0);
  c.restore();
}
function round(c,u,v,r,color,line=0){
  c.beginPath();c.arc(u,v,r,0,2*Math.PI);
  if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke();}
  else{c.fillStyle=color;c.fill();}
}
function charger(c){
  // Original layered horse profile, facing the visitor sideline.
  c.save();c.rotate(Math.PI*.5);
  const crest=[[-8,1],[-6,-2],[-3,-5],[2,-6],[6,-4],[5,-3],[8,.3],[6,2.6],[3,2],[1,2],[0,4],[1,8],[-4,3]];
  c.strokeStyle=paper;c.lineJoin='round';c.lineWidth=.94;
  polygon(c,crest,blue);c.stroke();c.lineWidth=.38;c.strokeStyle=gold;c.stroke();
  polygon(c,[[-6,.4],[-3,-3],[1,-4.5],[-2,-1.4],[0,-1.9],[-2,1.8]],paper);
  polygon(c,[[-3,2.1],[2,-2.8],[4,-2.7],[1.2,-.3],[-.6,3.6]],paper);
  polygon(c,[[1,-4.5],[5,-3.2],[6.9,.3],[5.3,-1.2],[3,-1.7],[4.2,-2.75]],gold);
  polygon(c,[[1.4,.6],[3.87,.57],[5.7,1.8],[3,1.3],[.1,2.8]],gold);
  polygon(c,[[2.1,-4.1],[3.5,-6.55],[4.5,-3.82]],gold);
  round(c,4.48,-1.57,.27,paper);round(c,6.45,.28,.27,gold);
  c.restore();
}
export function gridiron(c){
  const yard=.9144,w=24.384;
  c.fillStyle='#15468f';c.fillRect(-35.9,-59.5,71.8,119);
  c.fillStyle=paper;c.fillRect(-26.02,-56.5,52.04,113);
  c.fillStyle=gold;c.fillRect(-w,-54.86,2*w,109.72);
  for(let i=-10;i<10;i++){
    c.fillStyle=i%2?'#124994':'#134694';c.fillRect(-w,i*yard*5,2*w,yard*5+.02);
  }
  c.fillStyle=paper;
  for(let i=-50;i<=50;i++){
    const z=i*yard;
    if(i%5===0)c.fillRect(-w,z-.075,2*w,.15);
    else for(const side of [-1,1]){
      c.fillRect(6.11*side-.301,z-.061,.602,.122);
      c.fillRect(23.36*side-.301,z-.061,.602,.122);
    }
    if(i%10===0&&Math.abs(i)<50){
      for(const t of [-1,1])word(c,String(50-Math.abs(i)),t*16.77,z,3.36,1.83,-t*Math.PI/2,paper);
    }
  }
  word(c,'NEW HAVEN',0,-50.29,43.2,5.4);
  word(c,'CHARGERS',0,50.29,41.9,5.4,Math.PI);
  for(const s of [-1,1]){
    c.fillStyle=gold;c.fillRect(s*29.79-1.93,-22.86,3.86,45.72);
    for(const z of [-9,9]){
      polygon(c,[[s*31.83,z-4.3],[s*29.89,z],[s*31.83,z+4.3]],paper);
      polygon(c,[[s*31.9,z-3.4],[s*30.64,z],[s*31.9,z+3.4]],blue);
    }
    word(c,'KAYO FIELD',s*10.95,-s*22.97,14.94,1.76,-s*Math.PI/2,gold);
  }
  charger(c);
}
function diamond(c,soft){
  const b=soft?18.288:27.432,d=soft?9.267:13.035;
  c.save();
  if(soft)c.scale(-1,1);
  const edge=soft?[[6,-7],[55,-8],[58,1],[60,14],[59,25],[54,37],[46,47],[36,54],
    [27,58],[17,60],[2,59],[-10,55],[-8,3],[-3,-7]]:
    [[-15,-5],[-7,-15],[68,-14],[76,-16],[101,-13],[103,12],[101,55],[98,68],[93,79],[87,85],
      [75,90],[44,97],[-2,105],[-12,101]];
  polygon(c,edge,'#668145');c.save();c.clip();
  const grass=['#617f3d','#668443','#63823e','#5d7939'];
  for(let i=0;i<136;i+=4){
    if(soft)round(c,0,0,i+2,grass[(i/4)%4],4.1);
    else{c.fillStyle=grass[(i/4)%4];c.fillRect(i-11,-17,4.05,130);}
  }
  c.lineWidth=soft?2.1:2.7;c.strokeStyle='#967451';
  c.beginPath();for(const p of edge)c.lineTo(...p);
  c.closePath();c.stroke();c.restore();
  const clay=soft?'#dba36b':'#ce8e57';
  // The circular skinned outfield edge is clipped by the foul lanes. Retain grass on
  // either side of home and cut an apron into the infield at all three bags.
  c.save();
  const edgeClay=soft?-5.25:-2.55;
  c.beginPath();c.rect(edgeClay,edgeClay,69,69);c.clip();
  round(c,d,d,soft?18.43:28.43,clay);
  c.restore();
  if(!soft){
    c.fillStyle='#618040';c.fillRect(-3.15,-3.15,b+2.1,b+2.1);
    c.fillStyle=clay;c.fillRect(-1.1,0,2.2,b);c.fillRect(0,-1.1,b,2.2);
    for(const [x,z] of [[0,b],[b,0],[b,b]])round(c,x,z,2.73,clay);
    round(c,d,d,2.77,clay);
  }else round(c,d,d,2.44,chalk,.104);
  round(c,0,0,soft?5.26:4.32,clay);
  c.fillStyle=chalk;
  for(const [u,v] of [[0,b],[b,b],[b,0],[0,0]])c.fillRect(u-.219,v-.219,.438,.438);
  const length=soft?58.3:101.6;
  c.fillRect(-.068,0,.136,length);c.fillRect(0,-.068,length,.136);
  c.rotate(-Math.PI/4);c.strokeStyle=chalk;c.lineWidth=.111;
  for(const side of [-1,1])c.strokeRect(side*.844-.51,-.986,1.02,1.98);
  c.fillRect(-.37,d*Math.SQRT2-.11,.74,.22);
  c.restore();
}
function courts(c){
  for(const k of [-22.47,22.47]){
    c.fillStyle='#839481';c.fillRect(-23,k-18.5,46,37);
    for(const u of [-14.91,0,14.91]){
      c.save();c.translate(u,k);
      c.fillStyle='#1267a9';c.fillRect(-5.485,-11.885,10.97,23.77);
      c.lineWidth=.117;c.strokeStyle=chalk;
      c.strokeRect(-5.485,-11.885,10.97,23.77);c.strokeRect(-4.115,-11.885,8.23,23.77);
      c.strokeRect(-4.115,-6.4,8.23,12.8);c.fillStyle=chalk;c.fillRect(-.06,-6.4,.12,12.8);
      c.restore();
    }
  }
}
function prepare(site,compact){
  const canvas=document.createElement('canvas');
  const scale=compact?4:10;canvas.width=400*scale;canvas.height=256*scale;
  const c=canvas.getContext('2d');
  c.scale(scale,scale);c.translate(4480,-1244);
  const draw=(s,fn)=>{
    c.save();c.translate(s.x,s.z);c.rotate(-s.yaw);fn(c);c.restore();
  };
  draw(site.football,gridiron);
  draw(site.baseball,c=>diamond(c,false));
  draw(site.softball,c=>diamond(c,true));
  draw(site.tennis,courts);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;map.flipY=false;map.anisotropy=8;
  return {map,refs:0};
}

const turf=new WeakMap();
const fragment=`
{
  vec2 posSport=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec2 uvSport=(posSport-vec2(-4480.,1244.))/vec2(400.,256.);
  vec4 paint=texture2D(unhGround,uvSport);
  vec4 noiseSport=texture2D(inkNoise,posSport*.073);
  float scaleSport=.899+.155*noiseSport.r+.12*(noiseSport.g-.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,paint.rgb*scaleSport,paint.a);
}`;
export function unhSportsFinish(material,area,s,compact=false){
  if(!s||area.x> -4080||area.x+area.w< -4480||area.z>1500||area.z+area.l<1244)return;
  const entry=turf.get(s)??prepare(s,compact);
  turf.set(s,entry);entry.refs++;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.addEventListener('dispose',()=>{
    if(--entry.refs===0){entry.map.dispose();entry.map.image.width=1;turf.delete(s);}
  });
  material.customProgramCacheKey=()=>'unh-athletics-'+key;
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    shader.uniforms.unhGround={value:entry.map};
    shader.fragmentShader='uniform sampler2D unhGround;\n'+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>'+fragment);
  };
}
