import {describe} from './button-icon.js';
import {moves,phraseAt} from '../stages/clubs/program.js';

export function clubHud(root,input){
 const card=document.createElement('aside');
 card.className='club-panel';card.hidden=true;root.append(card);
 const key=action=>describe(input,'robot',action).text;
 let prev='',lastPanel;
 function add(tag,text,css='',host=card){
  const el=document.createElement(tag);
  el.textContent=text;el.className=css;host.append(el);
  return el;
 }
 function hint(action,label,host){
  add('kbd',key(action),'',host);
  add('span',label,'',host);
 }
 return (world,playing)=>{
  const s=world.clubs;
  const on=playing&&!!s?.target;
  root.classList.toggle('club-focus',on&&!!s.panel);
  card.hidden=!on;
  if(!on){prev='';return;}
  const {story}=s.here,p=s.panel,q=s.show;
  const n=q?Math.floor(q.beat/8):0;
  const cue=q&&q.last!==n&&q.beat%8>=6.25;
  const hash=[key('horn'),key('taunt'),key('jump'),story.title,s.target.label,s.selected,s.cash,
   Math.floor(q?.beat),q?.hits,!!q?.flash,cue,Math.floor(s.order?.time*30)].join('|');
  if(prev===hash&&lastPanel===p)return;
  prev=hash;lastPanel=p;
  card.replaceChildren();
  card.className='club-panel '+(!p?'club-near':q?'club-live':'club-talk');
  if(!p){hint('horn',s.target.label,card);return;}
  const title=add('header',story.title);
  add('strong',q?q.hits+' / 4  CHEERS':'$'+s.cash,'',title);
  if(q){
   const row=add('div','','bill');
   add('b',q.name,'',row);
   add('span',(n+1)+' / 4   ·   '+moves[phraseAt(q)],'',row);
   const meter=add('div','','meter');
   for(let i=0;i<8;i++)add('i','',i<=q.beat%8?'lit':'',meter);
   const help=add('div','',cue?'cue controls':'controls');
   hint('horn',q.flash?(q.good?'Perfect!':'Early'):cue?'Cheer now!':'Cheer at the gold beat',help);
   hint('jump','Exit',help);
   return;
  }
  add('div',p.tag,'job');add('h2',p.name);add('p',p.text);
  if(s.order){
   const track=add('div','','meter');
   add('i','','lit',track).style.width=s.order.time/2.7*100+'%';
  }
  p.choices.forEach((item,i)=>{
   const row=add('div',item.label,i===s.selected?'choice active':'choice');
   if(item.price)add('b',item.price,'',row);
  });
  const help=add('div','','controls');
  if(p.choices.length){hint('taunt','Next',help);hint('horn','Select',help);}
  hint('jump',s.order?'Cancel':'Exit',help);
 };
}
