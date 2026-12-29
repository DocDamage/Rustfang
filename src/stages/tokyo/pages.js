// Coordinates within a page are signed decimetres. Decode only the cells near fighters.
const root=new URL('../../../assets/stages/tokyo/',import.meta.url);
const text=new TextDecoder();
export async function fetchPage(key){
  const response=await fetch(new URL(key+'.bin.gz',root));
  if(!response.ok)throw Error('Tokyo map page '+key+' unavailable ('+response.status+')');
  const data=new Uint8Array(await response.arrayBuffer());
  if(data[0]!==31)return data;
  return new Uint8Array(await new Response(new Blob([data]).stream()
    .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
export function readPage(key,data,details){
  const [i,j]=key.split('_').map(Number),x=i*2000,z=j*2000;
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if(text.decode(data.subarray(0,4))!=='TYO1')throw Error('Invalid Tokyo page '+key);
  const mask=4+201*201*2,offsets=[];
  let n=mask+250000;
  for(let a=0;a<64;a++){
    const length=view.getUint32(n,true);n+=4;offsets.push([n,n+length]);n+=length;
  }
  if(n!==data.length)throw Error('Truncated Tokyo page '+key);
  function cover(X,Z){
    const u=Math.floor((X-x)/2),v=Math.floor((Z-z)/2),bit=128>>(u&7),index=mask+125*v+(u>>3);
    return data[index]&bit?2:data[index+125000]&bit?1:0;
  }
  function height(X,Z){
    const u=(X-x)/10,v=(Z-z)/10,c=Math.floor(u),r=Math.floor(v),dx=u-c,dz=v-r;
    const off=4+(c+r*201)*2;
    const row=k=>view.getInt16(k,true)*(1-dx)+view.getInt16(k+2,true)*dx;
    return (row(off)*(1-dz)+row(off+402)*dz)*.1;
  }
  function decode(col,row){
    const [start,end]=offsets[col+row*8];
    let p=start;
    const byte=()=>data[p++],word=()=>{p+=2;return view.getUint16(p-2,true);};
    const signed=()=>{p+=2;return view.getInt16(p-2,true)*.1;};
    const point=()=>[x+signed(),z+signed()];
    const roads=[],objects=[],marks=[];
    while(p<end){
      const offset=p,id=key+':'+p,k=byte();
      if(k===1){
        const h=word()*.1,style=byte(),size=byte(),count=word(),rings=[];
        const name=size?text.decode(data.subarray(p,p+size)):'';p+=size;
        for(let j=0;j<count;j++){
          const ring=Array.from({length:word()},point);
          ring.push(ring[0]);rings.push(ring);
        }
        objects.push({id,kind:'building',h,style,name,rings,survey:details?.(offset)});
      }else if(k===2||k===3){
        const type=byte(),width=word()*.1,lanes=byte(),a=point(),b=point();
        if(k===2)roads.push({type,width,lanes,a,b});
        else objects.push({id,kind:'coast',type,width,lanes,a,b,y0:signed(),y1:signed()});
      }else if(k===4){
        const mark=String.fromCharCode(byte()),[x,z]=point();
        if(mark==='c')marks.push({x,z});
        else objects.push({id,kind:mark==='t'?'tree':'fixture',mark,x,z});
      }else throw Error('Invalid Tokyo record '+id);
    }
    if(p!==end)throw Error('Tokyo cell size mismatch');
    return {key:key+':'+start+':'+col+':'+row,x:x+250*col,z:z+250*row,objects,roads,marks,revision:0};
  }
  return {decode,cover,height};
}
