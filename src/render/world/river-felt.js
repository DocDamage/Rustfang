import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {point} from '../../stages/clubs/session.js';
import {cardName,suit,titles} from '../../stages/river/games.js';
import {paintWheel} from '../../stages/river/wheel.js';

export function createFelt(root){
 const paper=document.createElement('canvas'),wheel=document.createElement('canvas');
 paper.width=768;paper.height=512;wheel.width=wheel.height=364;
 const ctx=paper.getContext('2d'),map=new CanvasTexture(paper);
 map.colorSpace=SRGBColorSpace;
 const mesh=new Mesh(new PlaneGeometry(3.49,2.56),new MeshBasicMaterial({map}));
 mesh.rotation.order='YXZ';mesh.rotation.x=-Math.PI/2;mesh.visible=false;root.add(mesh);
 let last='';
 function text(value,x,y,px,ink='#ffe4a2'){
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold '+px+'px Georgia';ctx.fillText(value,x,y);
 }
 function line(cards,y,hole,held){
  const spacing=Math.min(127,674/cards.length);
  cards.forEach((card,i)=>{
   const back=hole&&i===1,x=384+(i-(cards.length-1)/2)*spacing;
   ctx.fillStyle=held?.has(i)?'#fdc352':'#083527';
   ctx.fillRect(x-spacing*.47,y-89,spacing*.94,178);
   ctx.fillStyle=back?'#135476':'#ffefd1';
   ctx.fillRect(x-spacing*.42,y-81,spacing*.84,162);
   text(back?'✦':cardName(card),x,y,Math.min(53,spacing*.43),back?'#ffedbe':suit(card)%2?'#b32843':'#112327');
  });
 }
 return s=>{
  const t=s.target,g=s.game;
  mesh.visible=!!(s.menu&&t?.type==='table');
  if(!mesh.visible){last='';return;}
  const key=[s.bill.venue,t.u,s.selected,g?.type,g?.phase,g?.bet,g?.pick,g?.round,g?.player.join(),
   g&&[...g.held].join(),g?.phase==='spin'?Math.floor(g.elapsed*24):0].join('/');
  if(key===last)return;
  last=key;
  mesh.position.set(...point(s.room,t.u,t.v,1.31));mesh.rotation.y=s.room.angle;
  ctx.fillStyle='#175845';ctx.fillRect(0,0,768,512);
  ctx.strokeStyle='#d5b66c';ctx.lineWidth=4;ctx.strokeRect(9,9,750,494);
  const name=g?.type??titles[s.selected];
  text(name.toUpperCase(),384,56,43);
  if(g?.type==='Roulette'){
   wheel.width=364;paintWheel(wheel,g);
   ctx.drawImage(wheel,179,89,410,410);
  }else if(g?.player.length&&g.phase!=='ready'){
   if(g.dealer.length)line(g.dealer,191,g.phase==='hand');
   line(g.player,g.dealer.length?395:286,false,g.held);
  }else{
   text('♠   ♥   ♣   ♦',384,247,94);
   text(s.room.destination.title,384,403,43);
  }
  map.needsUpdate=true;
 };
}
