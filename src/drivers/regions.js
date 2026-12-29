import {BufferAttribute} from 'three';
import {skinDepth} from './tissue.js';
import {ranges} from './material-ranges.js';

// RF25 stores all objects in a section in one indexed draw, without sharing vertices across objects.
const tags='fsdhmlgwibtarc';

function locateEye(geometry,side,kind,uv){
  const move=geometry.morphAttributes.position?.find(a=>a.name==='Look');
  if(!move)return;
  const p=geometry.attributes.position;
  let x=0,y=0,z=0,area=0,xx=0,yy=0,peak=0;
  for(let i=0;i<p.count;i++){
    if(kind[i]!==1||p.getX(i)*side<=0)continue;
    const w=Math.abs(move.getX(i));
    if(!w)continue;
    area+=w;
    peak=Math.max(w,peak);
    x+=p.getX(i)*w;y+=p.getY(i)*w;z+=p.getZ(i)*w;
    xx+=p.getX(i)**2*w;yy+=p.getY(i)**2*w;
  }
  if(!area||!peak)return;
  x/=area;y/=area;z/=area;
  // Invert the elliptical falloff authored around the eye in turnaround/person.py.
  const width=Math.sqrt(Math.max(0,xx/area-x*x))*2.05;
  const height=Math.sqrt(Math.max(0,yy/area-y*y))*1.29;
  if(width<.005||height<.002||width>.058||height>.035)return;
  for(let i=0;i<p.count;i++){
    if(kind[i]!==1||p.getX(i)*side<0||p.getZ(i)<z-2*width)continue;
    uv[2*i]=(p.getX(i)-x)/width;
    uv[2*i+1]=(p.getY(i)-y)/height;
  }
}

export function setRegions(parts,name){
  const list=ranges[name]?.split('/');
  const portrait=parts.figure?.portrait;
  for(const [i,section] of ['face','body'].entries()){
    const geo=parts[section];
    const tagsForVertex=new Uint8Array(geo.attributes.position.count);
    const eyes=new Float32Array(tagsForVertex.length*2).fill(8);
    const index=geo.index.array;
    let start=0;
    for(const [,tag,n] of (list?.[i]??'').matchAll(/([a-z])(\d+)/g)){
      const end=start+3*Number(n);
      const kind=tags.indexOf(tag);
      for(let t=start;t<end&&t<index.length;t++)tagsForVertex[index[t]]=kind;
      start=end;
    }
    // A custom re-export may change the index order. Fall back to a common surface until rebaked.
    if(start!==index.length)tagsForVertex.fill(i?0:1);
    if(!i&&!portrait){
      locateEye(geo,-1,tagsForVertex,eyes);
      locateEye(geo,1,tagsForVertex,eyes);
    }
    skinDepth(geo,tagsForVertex);
    geo.setAttribute('finishKind',new BufferAttribute(tagsForVertex,1));
    geo.setAttribute('orbital',new BufferAttribute(eyes,2));
  }
}
