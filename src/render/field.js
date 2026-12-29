import {createRng} from '../core/rng.js';

// Sample in world metres, across sector boundaries. Valleys damp the finer octaves.
export function field(seed){
  const rng=createRng(seed);
  const samples=Float32Array.from({length:65536},()=>rng.next());
  const at=(x,z)=>samples[(x&255)+((z&255)<<8)];
  const curve=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function noise(x,z){
    const i=Math.floor(x),j=Math.floor(z);
    const u=curve(x-i),v=curve(z-j);
    return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v);
  }
  function ridge(x,z){
    let w=1,h=0,a=.53;
    for(let k=0;k<5;k++){
      const r=1-Math.abs(2*noise(x,z)-1);
      const v=r*r*w;
      h+=a*v;
      w=.16+.84*Math.min(1,v*2.43);
      const u=x;
      x=1.69*x+1.27*z+6.8;
      z=1.69*z-1.27*u+3.5;
      a*=.55;
    }
    return h;
  }
  return {noise,ridge};
}
