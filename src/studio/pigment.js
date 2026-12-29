import { rgb } from './palettes.js';

export const clamp=x=>Math.max(0,Math.min(1,x));
export function dyes(colors) {
  return Object.fromEntries(Object.entries(colors).map(([name,hex])=>[name,rgb(hex)]));
}
export const light=(a,k)=>a[k]*.3+a[k+1]*.59+a[k+2]*.11;

// Estimate midtone from cheek samples. Ignore linework, highlights and strongly saturated paint.
export function complexion(a,indices) {
  const samples=[];
  for(const k of indices) {
    const r=a[k],g=a[k+1],b=a[k+2];
    if(r>g+6 && g>b+1 && g>r*.39 && b>r*.19 && r>43)samples.push(k);
  }
  samples.sort((i,j)=>light(a,i)-light(a,j));
  const k=samples[Math.floor(samples.length*.60)];
  if(k===undefined)return {l:155,u:.68,v:.5};
  return {l:light(a,k),u:a[k+1]/a[k],v:a[k+2]/a[k]};
}
export function skinWeight(a,k,base,face) {
  const r=a[k],g=a[k+1],b=a[k+2];
  if(!r || g>r || b>g+6)return 0;
  const delta=Math.abs(g/r-base.u)+Math.abs(b/r-base.v);
  const edge=face?.41:.25;
  return clamp((edge-delta)*9)*clamp((r-g)/10)*clamp((g-b+4)/9);
}

// Absolute dye around the source midtone, so dark hair can become blond and vice versa.
export function shade(a,k,color,mid,weight=1) {
  if(!color || weight<=0)return;
  const l=light(a,k);
  weight*=clamp((l-11)/23)*clamp((254-l)/16);
  const gain=Math.min(1,l/mid), gloss=clamp((l-mid)/(255-mid));
  for(let i=0;i<3;i++){
    const target=color[i]*gain+(255-color[i])*gloss;
    a[k+i]+=weight*(target-a[k+i]);
  }
}

// Elliptical falloff, retaining the central pupil and white glint. This only affects paint.
export function iris(a,k,color,x,y) {
  const d=x*x+y*y;
  if(d>1||!color)return;
  const l=light(a,k);
  const strength=clamp((1-d)*4)*clamp((168-l)/60)*(.16+.68*clamp(d*6));
  for(let i=0;i<3;i++)a[k+i]+=strength*(color[i]*(.66+l/295)-a[k+i]);
}
