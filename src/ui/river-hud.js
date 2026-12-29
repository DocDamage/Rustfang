import {paintWheel} from '../stages/river/wheel.js';
import {describe} from './button-icon.js';
import {bets,cabinetNames,cardName,reelFaces,stakes,symbols,titles,total,triples} from '../stages/river/games.js';

function add(parent,tag,text='',className=''){
 const el=document.createElement(tag);
 el.textContent=text;el.className=className;parent.append(el);return el;
}
function roulette(parent,g,reduced){
 const canvas=add(parent,'canvas','','rf-wheel');
 canvas.width=canvas.height=364;
 paintWheel(canvas,g,reduced);
}
function cards(parent,g){
 function row(text,list,hide=false,select=false){
  add(parent,'small',text);
  const group=add(parent,'div','','rf-hand');
  list.forEach((id,i)=>{
   const concealed=hide&&i===1;
   const card=add(group,'b',concealed?'✦':cardName(id),concealed?'back':Math.floor(id/13)%2?'red':'');
   if(select&&g.held.has(i))add(card,'span','HELD');
  });
 }
 if(g.type==='Blackjack'){
  const play=g.phase==='hand';
  row('Dealer   ·   '+(play?'?':total(g.dealer)),g.dealer,play);
  row('You   ·   '+total(g.player),g.player);
 }else row(g.phase==='hand'?'Mark the cards to keep, then select Draw':'Final hand',g.player,false,true);
}
function floor(card,s,reduced){
 const g=s.game,slots=g?.type==='slots',name=slots?cabinetNames[s.target.i]+' Slots':g?.type??'Dealer’s table';
 const header=add(card,'header',s.room.destination.title);
 add(header,'strong',s.wallet.chips+'  CHIPS');
 add(card,'h2',name);
 if(g){
  const stake=g.stakePaid||stakes[g.stake];
  if(slots){
   const group=add(card,'div','','rf-reels');
   for(const [i,face] of reelFaces(g).entries()){
    const rolling=g.phase==='spin'&&g.elapsed<.72+i*.4;
    add(group,'b',reduced&&rolling?'•':symbols[face],rolling?'spin':'');
   }
   add(card,'p','A pair returns your stake. Three matching symbols pay');
   const row=add(card,'div','','rf-pay');
   for(const [i,n] of triples.entries())add(row,'b',symbols[i]+' '+n+'×');
  }else if(g.type==='Roulette'){
   roulette(card,g,reduced);
   add(card,'p',(g.bet===9?'Number '+g.pick:bets[g.bet])+'   ·   Returns '+(g.bet===9?
     36:g.bet>=6?3:2)+'×   ·   Zero is green');
  }else if(g.player.length&&g.phase!=='ready')cards(card,g);
  else if(g.type==='Blackjack')add(card,'p',
    'Get closer to 21 than the dealer. Aces count as 1 or 11. The dealer stands on all ' +
    '17s. Blackjack pays 3 to 2. Double takes one more card.');
  else add(card,'p','Hold cards and draw once. Jacks or better returns 1×. Two pair 2×, trips 3×, straight ' +
    '4×, flush 6×, full house 9×, quads 25×, straight flush 50×, royal 250×.');
  add(card,'div',g.result!==null?g.message+'   ·   '+(g.result>0?'+':'')+g.result+' chips':
   g.phase==='spin'?'Spinning   ·   '+stake+' chips':g.phase==='hand'?
     stake+' chips in play':'Choose your stake',g.result>0?'rf-note win':'rf-note');
 }else add(card,'p','Choose a game. Your play chips travel between both casino resorts.');
 const actions=g?g.choices():titles;
 const row=add(card,'div','','rf-options');
 actions.forEach((text,i)=>add(row,'span',text,s.selected===i?'chosen':''));
 add(card,'small','Play chips only   ·   No cash value   ·   '+s.wallet.rounds+(s.wallet.rounds===1?
   ' round':' rounds'));
}
export function riverHud(root,input){
 const card=add(root,'aside','','rf-play');card.hidden=true;
 const key=act=>describe(input,'robot',act).text;
 let last='',previous;
 return (world,playing)=>{
  const s=world.river;
  const visible=playing&&s?.room&&!s.room.ruin?.down;
  card.hidden=!visible;
  root.classList.toggle('river-focus',!!(visible&&s.menu));
  if(!visible){last='';return;}
  const g=s.game,q=s.show,hit=q&&q.beat%8>=6.25&&q.last!==Math.floor(q.beat/8);
  const hash=[s.bill.venue,s.menu,s.selected,s.target?.label,s.wallet.chips,s.wallet.rounds,
    input.device,input.bindingVersion,
   g?.phase,g?.stake,g?.bet,g?.pick,g?.player.join(),g&&[...g.held].join(),g?.phase==='spin'?Math.floor(g.elapsed*24):0,
   q&&Math.floor(q.beat),q?.view,q?.done,q?.hits,q?.flash>0,hit].join('|');
  if(hash===last&&previous===(g||q))return;
  previous=g||q;last=hash;
  card.replaceChildren();
  card.className='rf-play '+(!s.menu?'rf-near':q?'rf-show':'rf-game');
  const control=(el,act,text)=>{add(el,'kbd',key(act));add(el,'span',text);};
  if(!s.menu){
   if(s.target)control(card,'horn',s.target.label);
   else add(card,'span','Tables by the lobby   •   Slots along both aisles   •   '+s.bill.venue+' at the back');
   return;
  }
  if(q){
   const h=add(card,'header',q.venue);
   add(h,'strong',q.done?'BEST  '+s.wallet.best[q.index]+' / 4':q.hits+' / 4   CHEERS');
   add(card,'h2',q.artist);add(card,'p',q.song+'  •  '+q.album);
   if(!q.done){
    const meter=add(card,'div','','rf-beats');
    for(let i=0;i<8;i++)add(meter,'b','',i<=q.beat%8?'on':'');
   }
   const hints=add(card,'footer','','');
   control(hints,'horn',q.done?'Encore':q.flash?(q.good?'Perfect!':'Early'):hit?'Cheer now!':'Cheer on gold');
   control(hints,'taunt','Camera '+(q.view+1)+'/3');control(hints,'jump','Leave');
  }else{
   floor(card,s,input.options.reducedMotion);
   const hints=add(card,'footer');
   if(g?.phase!=='spin'){control(hints,'taunt','Next');control(hints,'horn','Select');}
   control(hints,'jump',g?.stakePaid?'Finish & exit':g&&s.target.type==='table'?'Games':'Leave');
  }
 };
}
