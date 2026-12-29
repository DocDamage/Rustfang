import {teamScore} from './team-score.js';
import {describe} from './button-icon.js';
export function sportsHud(root,input){
 const panel=document.createElement('aside');
 panel.className='park-play';panel.hidden=true;root.append(panel);
 const add=(tag,host=panel)=>host.appendChild(document.createElement(tag));
 const heading=add('header'),name=add('b',heading),score=add('strong',heading);
 const prompt=add('div'),track=add('section'),zone=add('span',track),needle=add('i',track),help=add('footer');
 const button=k=>describe(input,'robot',k).text;
 const screen=add('canvas',root);screen.className='sports-score';screen.hidden=true;
 const draw=teamScore(screen,button,()=>button('move'));
 return (world,playing)=>{
  const s=world.sports,a=s?.here,on=playing&&!!a;
  screen.hidden=!on||!s.match;
  panel.hidden=!on||!!s.match;
  draw(screen.hidden?null:s.match);
  root.classList.toggle('sports-focus',on&&s.active);
  if(!on||s.match)return;
  name.textContent=s.problem||a.title;
  const hit=button('horn');
  track.hidden=!s.active||!['aim','power'].includes(s.phase);
  if(!s.active){
   const desk=s.desk;
   if(desk?.near){
    const pass=desk.has(a),entry=desk.near.entry;
    score.textContent=pass?'GRANDSTAND PASS':'$'+desk.balance;
    prompt.textContent=entry?(pass?button('taunt')+'   Watch live match':'Pick up a pass at TICKETS'):
      pass?'Pass issued • Go to ENTRY':desk.message||hit+(desk.confirm?
        '   Confirm purchase':'   Buy season pass')+'   $'+desk.price;
    help.textContent=desk.confirm?button('jump')+'   Cancel':pass?
      'Unlimited spectator entry at this stadium':'Team play and solo challenges remain free';
    return;
   }
   score.textContent=a.sport.toUpperCase();
   prompt.textContent=button('taunt')+'   Team match     '+hit+'   Solo';help.textContent='';return;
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
  help.textContent=(done?hit+'   Play again':!track.hidden?hit+(aim?
    '   Lock aim in gold':'   Set power in gold'):'')+'     '+button('jump')+'   Exit';
 };
}
