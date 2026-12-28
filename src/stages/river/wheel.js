import {color,wheel} from './games.js';
// Shared by the on-table display and enlarged player panel.
export function paintWheel(canvas,g,reduced=false){
 const ctx=canvas.getContext('2d'),tau=Math.PI*2,step=tau/37;
 const t=g.phase==='spin'?Math.min(1,g.elapsed/2.4):1;
 const theta=(g.number==null?0:wheel.indexOf(g.number))*step;
 const moving=t<1&&!reduced;
 const a=moving?-(theta+tau*3)*(1-(1-t)**3):-theta;
 ctx.translate(182,182);
 const disk=(r,col)=>{ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=col;ctx.fill();};
 disk(182,'#b57f45');disk(178,'#301d22');disk(171,'#e5c890');
 ctx.save();ctx.rotate(a);
 ctx.textAlign='center';ctx.font='bold 16px Arial';
 for(const n of wheel){
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,168,-Math.PI/2-step*.5,-Math.PI/2+step*.5);
  ctx.fillStyle=n?(color(n)==='Red'?'#bf3143':'#142226'):'#007860';ctx.fill();ctx.strokeStyle='#d6af6c';ctx.stroke();
  ctx.fillStyle='#fff9dd';ctx.fillText(n,0,-139,22);ctx.rotate(step);
 }
 ctx.restore();disk(109,'#e5c890');disk(104,'#102b29');
 ctx.save();ctx.rotate(moving?tau*5*(1-(1-t)**2):0);ctx.translate(0,-119);
 disk(9,'#fff5db');ctx.restore();
 ctx.fillStyle='#fff4dc';ctx.font='bold 80px Georgia';
 ctx.fillText(t<1?'•':g.number??'–',0,12);ctx.font='bold 22px Arial';
 ctx.fillStyle='#e9c686';ctx.fillText(t<1?'SPINNING':g.number==null?'SINGLE ZERO':color(g.number).toUpperCase(),0,57);
}
