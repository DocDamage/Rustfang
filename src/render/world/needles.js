import {CanvasTexture,LinearMipmapLinearFilter} from 'three';
import {createRng} from '../../core/rng.js';

let atlas;
// Left half stores two branch sprays, right half a distant crown. RGB encodes
// brightness, fresh growth and the woody midrib. Always sample as linear data.
export function needles(){
  if(atlas)return atlas;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d'),rng=createRng(563);
  function twig(x,y,X,Y,r,color){
    const a=Math.atan2(Y-y,X-x),dx=r*Math.sin(a),dy=-r*Math.cos(a);
    c.fillStyle=color;
    c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy);
    c.lineTo(X+dx*.22,Y+dy*.22);c.lineTo(X-dx*.22,Y-dy*.22);c.fill();
  }
  function shoot(x,y,angle,len,grade){
    const u=Math.sin(angle)*len,v=-Math.cos(angle)*len;
    twig(x,y,x+u,y+v,2.7,'#7b18df');
    for(let k=0;k<20;k++){
      const f=k/20,a=angle+(k%2?1:-1)*rng.range(.24,1.36)*(1-.45*f);
      const h=(9+rng.next()*14)*(1-.28*f);
      const b=Math.round(grade+rng.range(-43,25)+42*f);
      const X=x+f*u,Y=y+f*v;
      twig(X,Y,X+h*Math.sin(a),Y-h*Math.cos(a),rng.range(1.05,2.26),'rgb('+b+','+(42+Math.round(f*152))+',0)');
    }
  }
  for(let i=0;i<2;i++){
    c.save();c.translate(256,512*(i+1)-10);
    c.beginPath();c.rect(-248,-491,496,495);c.clip();
    const bend=t=>Math.sin(t*4+i*3)*14;
    for(let j=0;j<31;j++){
      const t=j/31,h=(j+1)/31;
      const x=bend(t),y=-435*t;
      twig(x,y+3,bend(h),-435*h-3,4-3*t,'#9141ff');
      if(j<2)continue;
      const a=(j%2?1:-1)*rng.range(.68,1.43)*(1-.61*t);
      const len=(92+100*Math.sin(t*4.1+.2))*(1-t*.33)*rng.range(.67,1.28);
      const u=Math.sin(a)*len,v=-Math.cos(a)*len;
      twig(x,y,x+u,y+v,4,'#8852e0');
      const steps=3+Math.floor(len*.05);
      for(let k=0;k<=steps;k++){
        const w=k/steps;
        shoot(x+u*w,y+v*w,a+(k%2?-1:1)*rng.range(.21,1.1),rng.range(22,56),78+t*33+w*58);
      }
    }
    shoot(bend(1),-426,.11,52,192);
    c.restore();
  }
  // Bake the same sprays together at a distance so their tiny gaps survive the mip chain.
  twig(768,1015,768,11,15,'#8736ff');
  for(let i=0;i<141;i++){
    const t=i/141,r=(1-t)**.75;
    c.save();c.translate(768,785-742*t+rng.range(-14,14));
    const len=39+rng.range(127,225)*r;
    c.rotate((i%2?1:-1)*rng.range(.34,1.96)*(1.02-.32*t));
    c.drawImage(canvas,0,512*(i%2),512,512,-len*.38,-len,len*.76,len+3);
    c.restore();
  }
  atlas=new CanvasTexture(canvas);
  atlas.minFilter=LinearMipmapLinearFilter;
  atlas.anisotropy=4;
  return atlas;
}
