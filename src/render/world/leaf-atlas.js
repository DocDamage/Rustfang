import {CanvasTexture, LinearMipmapLinearFilter} from 'three';
import {createRng} from '../../core/rng.js';

let atlas;
// Four twig silhouettes share a texture. The channels store diffuse light, vein colour and stem mask.
export function leafAtlas(){
  if(atlas)return atlas;
  const rng=createRng(12023);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  function stem(x,y,X,Y,width){
    c.strokeStyle='#7743fa';
    c.lineCap='round';
    c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+X)/2+rng.range(-5,5),(y+Y)/2,X,Y);
    c.stroke();
  }
  function leaf(x,y,angle,length){
    c.save();
    c.translate(x,y);c.rotate(angle);
    c.scale(length*rng.range(.19,.39),length);
    const val=rng.range(78,221);
    const color=n=>'rgb('+Math.floor(n)+','+Math.floor(n*.5)+',0)';
    const grad=c.createLinearGradient(-1,0,1,0);
    grad.addColorStop(0,color(val*.66));
    grad.addColorStop(.48,color(val));
    grad.addColorStop(.51,color(val*.73));
    grad.addColorStop(1,color(val*1.12));
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-1.08,-.12,-.8,-.54,.12,-1);
    c.bezierCurveTo(.56,-.71,1.36,-.19,0,0);
    c.fillStyle=grad;c.fill();
    c.fillStyle='rgba(249,215,0,.62)';
    c.beginPath();c.moveTo(-.04,0);c.lineTo(.12,-.98);c.lineTo(.04,0);c.fill();
    c.restore();
  }
  for(let k=0;k<4;k++){
    const x=k%2*512,y=Math.floor(k/2)*512;
    c.save();
    c.translate(x,y);
    c.beginPath();c.rect(7,7,498,498);c.clip();
    const tip=256+rng.range(-60,60);
    stem(256,480,tip,89,5);
    for(let i=0;i<12;i++){
      const side=i%2===0?1:-1, t=i/12, h=438-t*311;
      const X=256+(tip-256)*t;
      const dx=side*(1-t*.58)*rng.range(126,203),dy=rng.range(-108,-36);
      stem(X,h,X+dx,h+dy,3.2);
      for(let j=0;j<11;j++){
        const a=j*.091,b=side*(j%2===0?1:-1);
        const u=X+dx*a,v=h+dy*a;
        const size=rng.range(29,63);
        const theta=side*1.03+b*rng.range(.56,1.46);
        const p=u+Math.sin(theta)*size*.36,q=v-Math.cos(theta)*size*.36;
        stem(u,v,p,q,1.6);
        leaf(p,q,theta,size);
      }
      leaf(X+dx,h+dy,side*.91,53);
    }
    leaf(tip,89,.16,65);
    c.restore();
  }
  atlas=new CanvasTexture(canvas);
  atlas.anisotropy=4;
  atlas.minFilter=LinearMipmapLinearFilter;
  return atlas;
}
