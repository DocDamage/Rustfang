import {describe} from './button-icon.js';
export function sportsHud(root,input){
 const panel=document.createElement('aside');
 panel.className='park-play';panel.hidden=true;root.append(panel);
 const add=(tag,host=panel)=>host.appendChild(document.createElement(tag));
 const heading=add('header'),name=add('b',heading),score=add('strong',heading);
 const prompt=add('div'),track=add('section'),zone=add('span',track),needle=add('i',track),help=add('footer');
 const button=k=>describe(input,'robot',k).text;
 return (world,playing)=>{
  const s=world.sports,a=s?.here,on=playing&&!!a;
  panel.hidden=!on;
  root.classList.toggle('sports-focus',on&&s.active);
  if(!on)return;
  name.textContent=a.title;
  const hit=button('horn');
  track.hidden=!s.active||!['aim','power'].includes(s.phase);
  if(!s.active){
   score.textContent=a.sport.toUpperCase();
   prompt.textContent=hit+'   Play '+a.sport;help.textContent='';return;
  }
  const done=s.tries===5;
  score.textContent=s.score+' / 5   •   Best '+s.best;
  const aim=s.phase==='aim';
  if(!track.hidden){
   const mid=aim?s.offset/s.span:0;
   zone.style.width=(!aim&&['baseball','softball'].includes(a.sport)?10:a.sport==='basketball'?14:19)+'%';
   zone.style.left=(50+mid*50)+'%';
   needle.style.left=(50+s.meter*49)+'%';
   prompt.textContent=s.label+'   •   '+(s.tries+1)+' of 5';
  }else prompt.textContent=['windup','flight'].includes(s.phase)?s.label:(done?'Final   •   ':'')+s.result;
  help.textContent=(done?hit+'   Play again':!track.hidden?hit+(aim?'   Lock aim in gold':'   Set power in gold'):'')+'     '+button('jump')+'   Exit';
 };
}
