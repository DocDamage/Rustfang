import {DataTexture,LinearFilter} from 'three';

// Seeded value noise, precomputed once per effect pool. Soft shells overlap
// without the opaque contour used by the inked exhaust and flame sprites.
export function mineralDust(){
  const n=128,rgba=new Uint8Array(n*n*4);
  const hash=(x,y)=>((Math.imul(x*761+y*859+73,16807)^Math.imul(x+17,y*99173))>>>0)%4093/4093;
  const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
  function noise(u,v){
    const x=Math.floor(u),y=Math.floor(v);
    return mix(mix(hash(x,y),hash(x+1,y),u-x),mix(hash(x,y+1),hash(x+1,y+1),u-x),v-y);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,r=Math.hypot(x-.5,y-.5)*2;
    const f=.51*noise(5*x,5*y)+.28*noise(x*13,y*13)+.14*noise(x*29,y*29)+.07*noise(x*61,y*61);
    const shade=144+Math.round(f*102);
    const density=Math.min(1,Math.max(0,(1-r)*2.95+(f-.55)*1.55-.24));
    rgba.set([shade,shade,shade,Math.round(255*density*(.78+.22*f))],4*(i+j*n));
  }
  const map=new DataTexture(rgba,n,n);
  map.minFilter=map.magFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}
