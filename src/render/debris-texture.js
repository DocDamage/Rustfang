import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from 'three';

const tile=128,gutter=8,span=tile-2*gutter,atlasSize=2*tile;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const clamp=x=>Math.max(0,Math.min(1,x));

function hash(x,y,salt){
  let n=Math.imul(x+salt,0x45d9f3b)^Math.imul(y-salt,0x27d4eb2d);
  n=Math.imul(n^(n>>>15),0x85ebca6b);
  return ((n^(n>>>13))>>>0)/4294967296;
}

function noise(x,y,salt){
  const u=Math.floor(x),v=Math.floor(y),a=ease(x-u),b=ease(y-v);
  return mix(mix(hash(u,v,salt),hash(u+1,v,salt),a),mix(hash(u,v+1,salt),hash(u+1,v+1,salt),a),b);
}

// Broad stains survive mip filtering. Smaller chips use irregular seeded outlines instead of dots.
function aggregate(x,y,salt){
  const ix=Math.floor(x),iy=Math.floor(y);
  let fleck=0;
  for(let v=iy-1;v<=iy+1;v++)for(let u=ix-1;u<=ix+1;u++){
    const kind=hash(u,v,salt);
    if(kind<.28)continue;
    const dx=x-u-.13-hash(u,v,salt+19)*.74;
    const dy=y-v-.13-hash(u,v,salt+31)*.74;
    const a=dx+.37*dy,b=.68*dy-.15*dx;
    const radius=.10+hash(u,v,salt+7)*.28;
    const d=Math.max(Math.abs(a),Math.abs(b),.78*Math.abs(a-b))/radius;
    const core=ease(clamp((1.13-d)*3));
    const rim=ease(clamp((1.32-d)*3))-core;
    fleck+=(kind-.51)*core*57+rim*(a+b>.035?9:-17);
  }
  return fleck;
}

function surface(u,v,zone){
  const salt=57+zone*83;
  const breakFace=zone>=2;
  const dust=noise(u*6,v*6,salt)-.5;
  const stain=noise(u*11+v*3,v*9,salt+3)-.5;
  const scuff=noise(u*17+v*14,v*46,salt+8)-.5;
  const grain=noise(u*62,v*62,salt+18)-.5;
  const grit=hash(Math.floor(u*span),Math.floor(v*span),salt+1)-.5;
  const stones=breakFace?aggregate(u*28,v*26,salt)+.42*aggregate(u*61,v*63,salt+5):0;
  const crust=breakFace?220+dust*31+stain*28:228+dust*26+stain*21;
  return Math.round(Math.min(254,Math.max(127,crust+scuff*15+grain*22+grit*14+stones)));
}

export function shardUv(uv,zone,u,v){
  // All tiles have replicated borders so distant shards avoid atlas seams.
  uv.push(((zone&1)*tile+gutter+.5+clamp(u)*(span-1))/atlasSize,
    ((zone>>1)*tile+gutter+.5+clamp(v)*(span-1))/atlasSize);
}

export function shardMap(){
  const rgba=new Uint8Array(4*atlasSize*atlasSize);
  for(let zone=0;zone<4;zone++){
    const x0=(zone&1)*tile,y0=(zone>>1)*tile;
    for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
      const light=surface(clamp((x-gutter)/(span-1)),clamp((y-gutter)/(span-1)),zone);
      const offset=4*((y+y0)*atlasSize+x+x0);
      rgba[offset]=rgba[offset+1]=rgba[offset+2]=light;
      rgba[offset+3]=255;
    }
  }
  const texture=new DataTexture(rgba,atlasSize,atlasSize,RGBAFormat);
  texture.generateMipmaps=true;
  texture.minFilter=LinearMipmapLinearFilter;
  texture.magFilter=LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
