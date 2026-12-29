// Returns include the stake. The only currency is a local play-chip balance.
export const symbols=['7','♦','★','♣','♥'];
export const cabinetNames=['Ruby','Tidal','Nova','Gold'];
export const triples=[24,14,10,7,5];
export function slotPay([a,b,c]){
 return a===b&&b===c?triples[a]:a===b||b===c||a===c?1:0;
}
export const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,
  14,31,9,22,18,29,7,28,12,35,3,26];
export const color=n=>n===0?'Green':wheel.indexOf(n)%2?'Red':'Black';
export const bets=['Red','Black','Even','Odd','1–18','19–36','1–12','13–24','25–36','Number'];
export function roulettePay(i,pick,n){
 if(i===9)return n===pick?36:0;
 if(!n)return 0;
 if(i>=6)return Math.floor((n-1)/12)===i-6?3:0;
 return [color(n)==='Red',color(n)==='Black',!(n%2),n%2,n<=18,n>18][i]?2:0;
}
export const rank=id=>id%13+2;
export const suit=id=>Math.floor(id/13);
export const cardName=id=>(['J','Q','K','A'][rank(id)-11]??String(rank(id)))+['♠','♥','♣','♦'][suit(id)];
export function deck(random){
 const cards=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [cards[i],cards[j]]=[cards[j],cards[i]];
 }
 return cards;
}
export function total(cards){
 let aces=0,n=0;
 for(const id of cards){
  const v=rank(id);
  if(v===14){aces++;n+=11;}else n+=Math.min(10,v);
 }
 while(n>21&&aces-->0)n-=10;
 return n;
}
export function blackjack(player,dealer){
 const a=total(player),b=total(dealer);
 if(a>21)return ['Bust',0];
 if(b===21&&dealer.length===2)return a===21&&player.length===2?['Push',1]:['Dealer blackjack',0];
 if(a===21&&player.length===2)return ['Blackjack',2.5];
 if(b>21)return ['Dealer busts',2];
 return a===b?['Push',1]:a>b?['You win',2]:['Dealer wins',0];
}
export function poker(cards){
 const r=cards.map(rank).sort((a,b)=>a-b);
 const flush=cards.every(id=>suit(id)===suit(cards[0]));
 const groups=new Map();
 for(const v of r)groups.set(v,(groups.get(v)??0)+1);
 const straight=groups.size===5&&(r[4]-r[0]===4||r.join()==='2,3,4,5,14');
 const counts=[...groups.values()];
 if(straight&&flush)return r[0]===10?['Royal flush',250]:['Straight flush',50];
 if(counts.includes(4))return ['Four of a kind',25];
 if(counts.includes(3)&&counts.includes(2))return ['Full house',9];
 if(flush)return ['Flush',6];
 if(straight)return ['Straight',4];
 if(counts.includes(3))return ['Three of a kind',3];
 const pairs=[...groups.keys()].filter(n=>groups.get(n)===2);
 if(pairs.length===2)return ['Two pair',2];
 if(pairs[0]>=11)return ['Jacks or better',1];
 return [pairs.length?'Low pair':'High card',0];
}
export const titles=['Blackjack','Roulette','Five-card draw'];
export const stakes=[2,4,10,20,50];
export function gameRound(type,wallet,save,random=Math.random){
 const s={type,stake:0,bet:0,pick:0,phase:'ready',message:'',stakePaid:0,
  player:[],dealer:[],held:new Set(),result:null,elapsed:0,round:0,finish,act,choices,tick};
 let shoe;
 function pay(n){
  wallet.chips+=n;save();
 }
 function settle([message,multiplier]){
  if(!s.stakePaid)return;
  const paid=s.stakePaid,amount=paid*multiplier;
  s.stakePaid=0;s.phase='result';s.result=amount-paid;
  s.message=message;wallet.rounds++;pay(amount);
  while(s.stake&&wallet.chips<stakes[s.stake])s.stake--;
 }
 function finish(){
  if(!s.stakePaid)return;
  if(type==='slots')settle([['No match','Pair • stake back'][slotPay(s.reels)]||'Three of a kind',slotPay(s.reels)]);
  if(type==='Roulette')settle([[s.number,color(s.number)].join('  ·  '),roulettePay(s.bet,s.pick,s.number)]);
  if(type==='Blackjack'){
   if(total(s.player)<=21&&!(s.player.length===2&&total(s.player)===21))
    while(total(s.dealer)<17)s.dealer.push(shoe.pop());
   settle(blackjack(s.player,s.dealer));
  }
  if(type==='Five-card draw'){
   s.player=s.player.map((v,i)=>s.held.has(i)?v:shoe.pop());
   settle(poker(s.player));
  }
 }
 function start(){
  if(s.stakePaid||wallet.chips<stakes[s.stake])return;
  s.stakePaid=stakes[s.stake];pay(-s.stakePaid);
  s.elapsed=0;s.result=null;s.message='';s.held.clear();s.round++;
  if(type==='slots'||type==='Roulette'){
   s.phase='spin';
   if(type==='slots')s.reels=Array.from({length:3},()=>Math.floor(random()*symbols.length));
   else s.number=Math.floor(random()*37);
   return;
  }
  shoe=deck(random);s.phase='hand';
  if(type==='Blackjack'){
   s.player=shoe.splice(-2);s.dealer=shoe.splice(-2);
   if(total(s.player)===21||total(s.dealer)===21)finish();
  }else s.player=shoe.splice(-5);
 }
 function choices(){
  if(s.phase==='spin')return [];
  if(s.phase==='hand'){
   if(type==='Blackjack')return ['Hit','Stand',...(s.player.length===2&&wallet.chips>=s.stakePaid?['Double']:[])];
   return [...s.player.map((c,i)=>(s.held.has(i)?'Release ':'Hold ')+cardName(c)),'Draw'];
  }
  if(wallet.chips<2)return ['Refill 100 chips'];
  const actions=[type==='slots'||type==='Roulette'?'Spin':'Deal','Stake '+stakes[s.stake]];
  if(type==='Roulette'){
   actions.push('Bet '+bets[s.bet]);
   if(s.bet===9)actions.push('Pick '+s.pick);
  }
  return actions;
 }
 function act(i){
  const command=choices()[i];
  if(!command)return;
  if(command==='Refill 100 chips'){pay(100);s.phase='ready';s.result=null;s.message='';return;}
  if(s.phase==='hand'){
   if(type==='Five-card draw'){
    if(i===5)finish();
    else if(s.held.has(i))s.held.delete(i);else s.held.add(i);
   }else{
    if(i===2){pay(-s.stakePaid);s.stakePaid*=2;}
    if(i!==1)s.player.push(shoe.pop());
    if(i!==0||total(s.player)>=21)finish();
   }
  }else if(i===0)start();
  else if(i===1)s.stake=stakes[(s.stake+1)%stakes.length]<=wallet.chips?(s.stake+1)%stakes.length:0;
  else if(i===2)s.bet=(s.bet+1)%bets.length;
  else if(i===3)s.pick=(s.pick+1)%37;
 }
 function tick(dt){
  s.elapsed+=dt;
  if(s.phase==='spin'&&s.elapsed>=(type==='slots'?1.55:2.4))finish();
 }
 return s;
}
export function reelFaces(s){
 if(!s?.reels)return [0,1,2];
 return s.reels.map((value,i)=>s.phase==='spin'&&s.elapsed<.72+i*.4?(value+1+Math.floor(s.elapsed*19))%5:value);
}
