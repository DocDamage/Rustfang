import {FIGURE,decodeFigure,paintFigure,releaseFigure} from './figure.js';
import {readBones,readWeights} from './skin.js';
import {BufferGeometry,BufferAttribute,Mesh,Color} from 'three';
import {driverMaterial} from './surfaces.js';
import {REBUILT,isSculpted} from '../sculpted/switch.js';
import {sculptedDriver} from '../sculpted/driver.js';
const material=driverMaterial({vertexColors:true});
const models=new Map(),pending=new Map();
const key=(id,alt)=>id+(alt?'-alt':'');
export function decodeSculpt(buffer){
  const data=new DataView(buffer);
  if(data.getUint32(0)!==0x52463234)throw Error('Invalid RF24 header');
  let [bones,cursor]=readBones(data);
  const parts={};
  const names=['hips','chest','face','arm0','hand0','leg0','shin0','arm1','hand1','leg1','shin1'];
  for(const name of names){
    const n=data.getUint32(cursor,true),count=data.getUint32(cursor+4,true);
    cursor+=8;
    if(!n||n>65535||!count||count%3||count>500000)throw Error('Invalid mesh length');
    const pos=new Float32Array(3*n),colors=new Float32Array(3*n),index=new Uint16Array(count);
    for(let i=0;i<pos.length;i++,cursor+=2)pos[i]=data.getInt16(cursor,true)/20000;
    const rgb=new Color();
    for(let i=0;i<colors.length;i+=3,cursor+=3){
      rgb.setRGB(data.getUint8(cursor)/255,data.getUint8(cursor+1)/255,data.getUint8(cursor+2)/255);
      rgb.convertSRGBToLinear().toArray(colors,i);
    }
    for(let i=0;i<count;i++,cursor+=2){
      index[i]=data.getUint16(cursor,true);
      if(index[i]>=n)throw Error('Invalid sculpt index');
    }
    const geo=parts[name]=new BufferGeometry();
    geo.setAttribute('position',new BufferAttribute(pos,3));
    geo.setAttribute('color',new BufferAttribute(colors,3));
    geo.setIndex(new BufferAttribute(index,1));
    cursor=readWeights(geo,data,cursor,bones);
    geo.computeVertexNormals();
  }
  if(cursor!==data.byteLength)throw Error('Unexpected sculpt bytes');
  Object.defineProperty(parts,'bones',{value:bones});
  return parts;
}
async function load(name){
  const embedded=await globalThis.RUSTFANG_SCULPTS?.[name];
  if(!embedded && isSculpted('drivers',name)){
    try{
      models.set(name,await sculptedDriver(name));
      return;
    }catch(error){
      console.warn('Loading original driver',name,error);
    }
  }
  const version=REBUILT.includes(name.replace(/-alt$/,''))?'25.4':'25';
  const response=embedded?new Response(Uint8Array.from(atob(embedded),c=>c.charCodeAt(0))):
    await fetch(new URL('assets/drivers/'+name+'.rfm?v='+version,document.baseURI));
  if(!response.ok)throw Error(name+' '+response.status);
  const body=response.body.pipeThrough(new DecompressionStream('gzip'));
  const data=await new Response(body).arrayBuffer();
  const type=new DataView(data).getUint32(0);
  if(type===0x52465331)models.set(name,await sculptedDriver(name,data));
  else models.set(name,type===FIGURE?await paintFigure(decodeFigure(data),name):decodeSculpt(data));
}

export function prepareSculpt(id,alt=false){
  if(typeof document==='undefined'&&!globalThis.RUSTFANG_SCULPTS)return;
  const name=key(id,alt);
  if(!pending.has(name))pending.set(name,load(name).catch(error=>{
    console.warn('Driver sculpt fallback',name,error);
    pending.delete(name);
  }));
  return pending.get(name);
}
export function releaseSculpt(d){
  const name=key(d.id,d.alt),figure=models.get(name)?.figure;
  if(models.delete(name))pending.delete(name);
  if(figure)releaseFigure(figure);
}
export function sculptOf(d){return models.get(key(d.id,d.alt));}
export function mount(parent,geo){
  const m=new Mesh(geo,geo.userData.material??material);
  m.castShadow=m.receiveShadow=true;
  parent.add(m);
  return m;
}
