import { joinStrips } from '../render/crowd/folk-layout.js';
import { irisOffset } from '../studio/palettes.js';
import { complexion, dyes, iris, light, shade, skinWeight } from '../studio/pigment.js';

// The front of the face straddles the seam. Search for a matching dark stroke on both cheeks.
export function landmarks(a,width) {
  const s=width/512;
  const at=(side,x,y)=>4*(Math.floor(y*s)*width+(side?416*s-1-Math.floor(x*s):208*s+Math.floor(x*s)));
  const samples=[];
  for(let y=46;y<57;y++)for(let x=3;x<16;x++)samples.push(at(0,x,y),at(1,x,y));
  let best=-Infinity,cx=12,cy=42;
  for(let y=38;y<=48;y++)for(let x=8;x<=17;x++){
    let score=-12*Math.abs(42-y)-5*Math.abs(12-x);
    for(let side=0;side<2;side++){
      const l=(u,v)=>light(a,at(side,x+u,y+v));
      score+=.4*(l(0,4)+l(0,-3))+.1*(l(-4,0)+l(4,0))-l(0,0);
    }
    if(score>best){best=score;cx=x;cy=y;}
  }
  // A sideways glance shifts the two pupils in opposite directions along the strip.
  // Prefer a dark center between two lighter edges just below the shared lash line.
  const eyes=[0,1].map(side=>{
    let peak=-Infinity,center;
    for(let y=cy;y<=cy+2;y++)for(let x=Math.max(7,cx-5);x<=Math.min(18,cx+5);x++){
      const l=offset=>light(a,at(side,x+offset,y));
      const score=.5*(l(-3)+l(3))-l(0)-5*Math.abs(x-12)-8*Math.abs(y-cy-1);
      if(score>peak){peak=score;center=[x+.5,y+.5];}
    }
    return center;
  });
  return {eyes,base:complexion(a,samples)};
}
export function tintPerson(a,width,colors) {
  const {eyes,base}=landmarks(a,width), dye=dyes(colors);
  const [dx,dy,size]=irisOffset(colors.iris);
  const s=width/512;
  let hair=0,count=0;
  for(let y=10;y<33;y++)for(let x=256;x<360;x++){
    hair+=light(a,4*(Math.floor(y*s)*width+Math.floor(x*s)));
    count++;
  }
  for(let k=0;k<a.length;k+=4){
    const x=(k/4%width+.5)/s,y=(Math.floor(k/4/width)+.5)/s;
    const face=x>=208 && x<416 && y<84;
    const u=Math.min(x-208,416-x);
    const skin=skinWeight(a,k,base,face);
    if(face){
      const [cx,cy]=eyes[x<312?0:1];
      const eyeX=(u-cx-11*dx)/Math.max(.01,2.25*size);
      const eyeY=(y-cy+13*dy)/Math.max(.01,1.67*size);
      if(size>0 && eyeX*eyeX+eyeY*eyeY<=1) {
        iris(a,k,dye.eyes,eyeX,eyeY);
        continue;
      }
      if(y<73){
        const locks=y<23 || u>27 && (u>65 || y<41 || skin<.18) || y<32 && skin<.18;
        if(locks)shade(a,k,dye.hair,Math.max(51,hair/count),1-skin*.62);
        else shade(a,k,dye.skin,base.l,skin);
        continue;
      }
    }
    const arm=x>=416, hand=arm && y%128>=92, shoe=!arm && x>=208 && y>=217;
    const region=arm?(hand?'hands':'sleeve'):shoe?'boots':x<208&&y<181||face?'top':'pants';
    const exposed=!shoe && (hand || arm&&y%128>43 || face || x<208&&y<65 || region==='pants'&&y>140);
    if(exposed && !(hand&&dye.hands))shade(a,k,dye.skin,base.l,skin);
    const part=dye[region];
    // The cloth pass already dyes the woven torso. Leave its contrast pattern visible.
    const strength=region==='top'&&!face&&y>38?.24:1;
    if(part)shade(a,k,part,123,strength*(exposed&&!hand?1-skin:1));
  }
  joinStrips(a,width);
  return a;
}
