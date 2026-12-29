// TYO1 offsets remain stable. Index the compressed sidecar once, and only
// decode attributes of footprints in live cells.
const roles=['','home','office','retail','hotel','school','medical','industrial','faith','station','restaurant'];
const materials=['','concrete','brick','wood','glass','steel'];
const roofs=['','flat','gabled','hipped','pyramidal','skillion','half-hipped'];
export function architecture(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),pages=new Map(),decode=new TextDecoder();
  let p=0;
  while(p<bytes.length){
    const n=bytes[p],count=view.getUint32(p+1,true);p+=5;
    const key=decode.decode(bytes.subarray(p,p+n));p+=n;
    pages.set(key,{start:p,count});p+=count*12;
  }
  if(p!==bytes.length)throw Error('Truncated Tokyo architecture');
  return (region,key)=> {
    const page=pages.get(region+'/'+key);
    if(!page)return;
    return offset=>{
      let lo=0,hi=page.count;
      while(lo<hi){
        const i=(lo+hi)>>1,a=page.start+12*i,pos=view.getUint32(a,true);
        if(pos<offset)lo=i+1;
        else if(pos>offset)hi=i;
        else return {levels:bytes[a+4],use:roles[bytes[a+5]],material:materials[bytes[a+6]],
          roof:roofs[bytes[a+7]],colour:view.getUint32(a+8,true)};
      }
    };
  };
}
export function character(o){
  if(o.name==='新宿オカダヤTFビル'){
    o.okadaya=true;o.h=59.89;
  }
  const use=o.survey?.use??'';
  o.use=use||['home','office','home','industrial','faith'][o.style];
  o.material=o.survey?.material||((o.use==='home'||o.use==='faith')&&o.h<10?'wood':
    o.use==='industrial'?'steel':o.use==='office'&&o.h>=24?'glass':'concrete');
  o.colour=o.okadaya?0x9da6ae:o.survey?.colour||({brick:0xa16250,wood:0xb29379,steel:0x8897a1,
    glass:0x506c86})[o.material];
}
export function floorCount(o,height){
  const observed=(o.survey?.levels||0)-(o.room?1:0);
  // A tag may describe a neighbouring roof or a tower sharing a podium.
  if(observed>0&&height/observed>=2.18&&height/observed<=8)return observed;
  const pitch=o.use==='home'?2.96:o.use==='industrial'?4.9:o.use==='retail'?3.9:3.35;
  return Math.max(1,Math.round(height/pitch));
}
