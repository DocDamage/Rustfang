// Crown masks painted channel by channel. Alpha separates leaflets, red and green carry folds and veins.
import {CanvasTexture,LinearMipmapLinearFilter} from 'three';
import {createRng} from '../../core/rng.js';

let atlas;
const SIZE=512,ORIGIN=10,SPAN=SIZE-2*ORIGIN;
export function palmAtlas(){
  if(atlas)return atlas;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*2;
  const brush=canvas.getContext('2d'),rng=createRng(16031131);
  for(let tile=0;tile<4;tile++){
    brush.save();brush.translate(tile%2*SIZE+ORIGIN,Math.floor(tile/2)*SIZE+ORIGIN);
    brush.beginPath();brush.rect(0,0,SPAN,SPAN);brush.clip();
    const dry=tile===3,count=[24,29,21,23][tile];
    const rgb=(shade,vein)=>'rgb('+shade+' '+vein+' 0)';
    for(const sign of [-1,1])for(let i=0;i<count;i++){
      const f=.108+i/count*.813+rng.range(-.011,.011);
      if(dry&&rng.next()<.13)continue;
      const x=f*SPAN,y=SPAN*.5,dy=sign*SPAN*rng.range(.36,.498)*(dry?rng.range(.68,.96):1);
      const dx=Math.min((1-f)*SPAN*.979,SPAN*rng.range(.097,.183)*(1-.24*f));
      const root=rng.range(4,7),shade=Math.round(rng.range(126,233)),gradient=brush.createLinearGradient(x,y,x+dx,y+dy);
      gradient.addColorStop(0,rgb(Math.round(shade*.73),65));
      gradient.addColorStop(.28,rgb(shade,103));
      gradient.addColorStop(1,rgb(dry?92:Math.round(shade*.81),58));
      brush.fillStyle=gradient;
      brush.beginPath();brush.moveTo(x-root*.39,y);
      brush.bezierCurveTo(x+dx*.04,y+dy*.22,x+dx*.42,y+dy*.74,x+dx,y+dy);
      brush.bezierCurveTo(x+dx*.54,y+dy*.61,x+dx*.36,y+dy*.27,x+root*.6,y);
      brush.fill();
      brush.strokeStyle=rgb(Math.min(254,shade+16),227);
      brush.lineWidth=dry?.64:.99;
      brush.beginPath();brush.moveTo(x,y);brush.quadraticCurveTo(x+dx*.18,y+dy*.5,x+dx*.92,y+dy*.91);brush.stroke();
    }
    // Rachis narrows continuously, with a thicker petiole before the first pair of pinnae.
    brush.fillStyle=rgb(dry?167:208,254);brush.beginPath();
    brush.moveTo(0,SPAN*.5-5.8);brush.lineTo(SPAN*.22,SPAN*.5-3.9);brush.lineTo(SPAN,SPAN*.5-.24);
    brush.lineTo(SPAN*.25,SPAN*.5+3.5);brush.lineTo(0,SPAN*.5+5.8);brush.fill();
    brush.restore();
  }
  atlas=new CanvasTexture(canvas);
  atlas.anisotropy=4;
  atlas.minFilter=LinearMipmapLinearFilter;
  return atlas;
}

export function bladeUV(index,s,t){
  return [(index%2*SIZE+ORIGIN+SPAN*s)/(SIZE*2),1-(Math.floor(index/2)*SIZE+ORIGIN+SPAN*t)/(SIZE*2)];
}
