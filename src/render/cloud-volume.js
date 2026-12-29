import {Data3DTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping,RGFormat} from 'three';
import {createRng} from '../core/rng.js';

// Seamless base billows and the finer recesses between them. Build once per renderer process.
const size=48;
let volume;
function billows(rng,n){
  const centres=Float32Array.from({length:n*n*n*3},()=>rng.range(.11,.89));
  return (u,v,w)=>{
    const x=u*n/size,y=v*n/size,z=w*n/size;
    const ox=Math.floor(x)-1,oy=Math.floor(y)-1,oz=Math.floor(z)-1;
    let closest=1;
    for(let k=oz;k<=oz+2;k++){
      const dz=z-k;
      const layer=((k+n)%n)*n;
      for(let j=oy;j<=oy+2;j++){
        const dy=y-j,row=(layer+(j+n)%n)*n;
        for(let i=ox;i<=ox+2;i++){
          const idx=(row+(i+n)%n)*3;
          const a=x-i-centres[idx],b=dy-centres[idx+1],c=dz-centres[idx+2];
          closest=Math.min(closest,a*a+b*b+c*c);
        }
      }
    }
    return 1-Math.sqrt(closest);
  };
}

export function cloudVolume(){
  if(volume)return volume;
  const rng=createRng(57499),base=billows(rng,5),detail=billows(rng,11),fibre=billows(rng,19);
  const data=new Uint8Array(size**3*2);
  let cursor=0;
  for(let z=0;z<size;z++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const cells=detail(x,y,z),small=fibre(x,y,z);
    data[cursor++]=Math.round(255*(.69*base(x,y,z)+.23*cells+.08*small));
    data[cursor++]=Math.round(255*(.64*cells+.36*small));
  }
  volume=new Data3DTexture(data,size,size,size);
  volume.format=RGFormat;
  volume.wrapS=volume.wrapT=volume.wrapR=RepeatWrapping;
  volume.minFilter=LinearMipmapLinearFilter;
  volume.magFilter=LinearFilter;
  volume.generateMipmaps=true;
  volume.needsUpdate=true;
  return volume;
}
