// Wrap the whole sky around the camera. The city skyline belongs to the streamed geometry below it.
import { CanvasTexture, SphereGeometry, SRGBColorSpace, RepeatWrapping } from 'three';
import { createRng } from '../../core/rng.js';
import { LOOK, WORLD_REACH } from '../../config/look.js';
const W=4096,H=W/2,Y=H/2;
const palettes={
  tokyo:{sky:['#091634','#273e75','#bb718c','#ffac84'],mist:'#a2819c',
    clouds:['#454577','#b26989','#f19b8e','#ffe8aa'],sun:.095,seed:139745},
  vegas:{sky:['#090825','#221453','#742765','#fd7147'],mist:'#744471',
    clouds:['#462257','#902c68','#d83b6a','#fc845c'],sun:.102,seed:702},
  elm:{sky:['#18395e','#3d80a6','#80bad0','#fee2ad'],mist:'#d0d4be',
    clouds:['#86a2b6','#c7d6d9','#ffeecc','#fff9e7'],sun:.33,seed:71},
  timber:{sky:['#142740','#27546c','#6796a0','#f8cd9a'],mist:'#a3bcba',
    clouds:['#5c7286','#91a7ac','#e1c6a9','#ffecc4'],sun:.22,seed:21},
  gilded:{sky:['#201d48','#573d72','#d17076','#ffc875'],mist:'#ebb489',
    clouds:['#6c4463','#b95663','#ff9c6a','#ffda8e'],sun:.14,seed:27},
};
const smooth=t=>t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
function cloudNoise(rng){
  const grid=Float32Array.from({length:65536},rng.next);
  return (x,y,n)=>{
    const u=Math.floor(x),v=Math.floor(y),dx=smooth(x-u),dy=smooth(y-v);
    const at=(a,b)=>grid[((b&255)<<8)+(a&(n-1))];
    return lerp(lerp(at(u,v),at(u+1,v),dx),lerp(at(u,v+1),at(u+1,v+1),dx),dy);
  };
}
function cloudBanks(ctx,p,rng){
  const noise=cloudNoise(rng),layer=document.createElement('canvas');
  const w=layer.width=W/2,h=layer.height=352,c=layer.getContext('2d');
  const pixels=c.createImageData(w,h),rgba=pixels.data;
  const palette=p.clouds.map(hex=>hex.slice(1).match(/../g).map(str=>parseInt(str,16)));
  const height=new Float32Array(w*h);
  for(let j=0;j<h;j++){
    const k=j/h,scale=5*k+6*k**4;
    for(let i=0;i<w;i++){
      const x=i/w,u=x*8,v=scale+7;
      const warp=noise(u*2,v*2,16),y=v+warp*.41;
      let f=noise(u,y,8)*.58+noise(u*2,y*2,16)*.24;
      f+=noise(u*4,y*4,32)*.11+noise(u*8,y*8,64)*.06+noise(u*16,y*16,128)*.035;
      height[j*w+i]=f;
      const t=f-.55-.17*(1-k)**2+.027*Math.sin(scale*4);
      if(t<=0)continue;
      const relief=f-height[Math.max(0,j-5)*w+i];
      const band=relief>.064?3:relief>.028?2:relief>-.016?1:0;
      const index=(j*w+i)*4;
      rgba.set(palette[band],index);
      rgba[index+3]=210*Math.min(1,k*5,(1-k)*12,t*86);
    }
  }
  c.putImageData(pixels,0,0);
  ctx.drawImage(layer,0,Y-h*2,W,h*2);
}
function ridges(ctx,rng){
  for(let k=0;k<3;k++){
    const phase=rng.range(0,7);
    const crest=x=>{
      const t=x/W*Math.PI*2;
      let y=Y+6;
      for(let i=0;i<9;i++)y-=Math.abs(Math.cos(t*(3+k)*2**i+phase*i+phase))*98*.58**i*(1-k*.32);
      return y;
    };
    const g=ctx.createLinearGradient(0,Y-270+k*82,0,Y+5);
    g.addColorStop(0,['#51637a','#31516a','#284f5c'][k]);g.addColorStop(1,'#a3bcba');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,Y+10);
    for(let x=0;x<=W;x+=2)ctx.lineTo(x,crest(x));
    ctx.lineTo(W,Y+10);ctx.closePath();ctx.fill();ctx.save();ctx.clip();
    for(let x=0;x<W;x+=2){
      const y=crest(x),snow=y<Y-164+rng.range(-10,8);
      const bright=crest(x+6)>y;
      ctx.fillStyle=snow?(bright?'#ffe4bdcc':'#c9d6d7af'):bright?'#ffdea22b':'#23436018';
      const l=(snow?Y-158-y:21)*rng.range(.43,1.27);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,crest(x+4));
      ctx.lineTo(x+l*(bright?.53:-.28),y+l);ctx.fill();
    }
    ctx.restore();
  }
}
function skyArt(theme){
  const p=palettes[theme],rng=createRng(p.seed),c=document.createElement('canvas');
  c.width=W;c.height=H;
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,Y);
  [0,.49,.81,1].forEach((t,i)=>g.addColorStop(t,p.sky[i]));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  cloudBanks(ctx,p,rng);
  const x=W*.64,y=Y-p.sun*W/(Math.PI*2),glow=ctx.createRadialGradient(x,y,3,x,y,540);
  glow.addColorStop(0,'#fff7be');glow.addColorStop(.23,'#ffc87785');glow.addColorStop(1,'#ffad6100');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fffbd7';ctx.beginPath();ctx.arc(x,y,theme==='gilded'?45:27,0,Math.PI*2);ctx.fill();
  for(let i=0;i<90;i++){
    const dx=rng.range(-600,600),dy=rng.range(-140,172);
    ctx.fillStyle=i%3?'#ffeacc57':'#bb768528';
    ctx.beginPath();ctx.ellipse(x+dx,y+dy,rng.range(8,109),rng.range(.7,3),.005,0,Math.PI*2);ctx.fill();
  }
  if(theme==='timber')ridges(ctx,rng);
  const haze=ctx.createLinearGradient(0,Y-90,0,Y+18);
  haze.addColorStop(0,p.mist+'00');haze.addColorStop(1,p.mist);
  ctx.fillStyle=haze;ctx.fillRect(0,Y-90,W,H);
  const map=new CanvasTexture(c);
  map.colorSpace=SRGBColorSpace;map.wrapS=RepeatWrapping;
  return map;
}

export function setWorldSky(scene,theme){
  const p=palettes[theme],sky=scene.userData.stageSky;
  const mist=p?.mist??LOOK.haze;
  if(scene.fog){
    scene.fog.color.set(mist);scene.fog.near=p?190:LOOK.fogNear;
    scene.fog.far=theme==='tokyo'?385:p?WORLD_REACH:LOOK.fogFar;
  }
  if(!sky)return;
  scene.background.set(mist);
  const state=sky.userData;
  if(state.theme===theme)return;
  if(!state.defaultMap){state.defaultMap=sky.material.map;state.defaultGeo=sky.geometry;}
  if(sky.material.map!==state.defaultMap)sky.material.map.dispose();
  if(p&&!state.globe)state.globe=new SphereGeometry(480,96,48);
  if(p&&!state.lowGlobe)state.lowGlobe=new SphereGeometry(480,48,24);
  sky.geometry=p?(scene.userData.lowRoad?state.lowGlobe:state.globe):state.defaultGeo;
  sky.material.map=p?skyArt(theme):state.defaultMap;
  state.theme=theme;
}
