// Distinctive elevations across the Green. Bay counts outside the photographed elevations
// adapt to measured footprint edges. The tower uses its tagged 26 storeys.
import { elevation } from './stonework.js';
const brown=0xa06c53,trim=0xc69877,stone=0x724b3a,night=0x34333a;
const panes=[0x465769,0x445262,0x4d5863,0x445564,0x414656,0x526675];
export function campus(q,A,B,lo,hi,sign,detail){
  const {at,l,rect,box,arch}=elevation(q,A,B,sign),r=l*.5;
  const top=hi-3.12;
  rect(-r,r,lo,hi,0,brown);
  if(l<1.45)return;
  const count=Math.max(1,Math.round(l/4.3)),w=l/count;
  box(0,r,lo,lo+1.3,.14,stone);
  box(0,r,top-.27,top,.3,trim);
  box(0,r,hi-.19,hi,.3,stone);
  q.quad([at(-r,top,.34),at(r,top,.34),at(r,hi,.02),at(-r,hi,.02)],0x566161);
  for(let j=0;j<4;j++){
    const step=(top-lo)/4,y=lo+step*j;
    box(0,r,y+step-.37,y+step-.15,.16,j%2?stone:trim);
    for(let i=0;i<count;i++){
      const u=-r+w*(i+.5),sill=y+(j?.72:1.1),lintel=y+step-.68;
      if(j===0||j===3){
        const n=j?3:1;
        for(let k=0;k<n;k++){
          const m=u+w*.76*((k+.5)/n-.5),a=w*.365/n;
          arch(m,a,sill,lintel,.06,stone);
          arch(m,a*.81,sill+.11,lintel-.2,.09,night);
          if(detail)rect(m-a*.68,m+a*.68,sill+.25,lintel-a*1.44-.12,.12,panes[(i+k)%6]);
        }
      }else{
        const a=w*.27;
        box(u,a,sill,lintel,.09,stone);
        for(let k=0;k<3;k++){
          const m=u+2*a*(k-1)/3;
          rect(m-a*.29,m+a*.29,sill+.14,lintel-.12,.12,panes[(j+i+k)%6]);
        }
        rect(u-a,u+a,lintel-.69,lintel-.6,.16,night);
      }
      box(u,w*.36,sill-.09,sill+.054,.19,trim);
    }
  }
  for(let i=0;i<count;i++){
    const u=-r+(i+.5)*w;
    if(i%4===2){
      box(u,.63,top,hi+2.6,.23,brown,-.91);
      box(u,.75,hi+2.43,hi+2.77,.31,stone,-1);
      continue;
    }
    const m=w*.38;
    box(u,m,top,top+1.76,.42,brown);
    const apex=at(u,hi+.57,.42);
    q.quad([at(u-m,top+1.76,.42),at(u+m,top+1.76,.42),apex,apex],trim);
    rect(u-m*.72,u+m*.72,top+.16,top+1.52,.48,night);
    rect(u-.068,u+.068,top+.16,top+1.52,.5,trim);
  }
}
export function financialCenter(q,A,B,lo,hi,sign,detail){
  const {l,rect,box}=elevation(q,A,B,sign),r=l*.5,step=(hi-lo)/26;
  const concrete=0xb5a390,spandrel=0x726862;
  rect(-r,r,lo,hi,0,concrete);
  if(l<1.36)return;
  const n=Math.max(1,Math.round(l/2.56)),w=l/n;
  for(let i=0;i<n;i++){
    const a=-r+w*i,b=a+w;
    box(a,.18,lo,hi-1.32,.29,concrete);
    rect(a+.1,b-.1,lo,hi-1.64,.04,spandrel);
    if(!detail){rect(a+.25,b-.25,lo+1,hi-1.8,.06,0x445461);continue;}
    for(let j=0;j<26;j++){
      const low=lo+j*step,high=low+step;
      const pane=panes[(3*i+Math.floor(j*.43))%panes.length];
      const cut=j===25?1.78:.38;
      rect(a+.23,b-.23,low+.74,high-cut,.08,pane);
      rect(a+.23,b-.23,high-cut-.2,high-cut,.13,night);
      if(j>=20)rect(a+.04,b-.04,low+.07,low+.68,.12,concrete);
    }
  }
  box(0,r,hi-1.35,hi,.2,concrete);
}
