import assert from 'node:assert/strict';
import {gameRound,poker,total,blackjack,slotPay,roulettePay,wheel,deck} from '../../src/stages/river/games.js';
import {createRiverSession,locate} from '../../src/stages/river/session.js';
import {playbill} from '../../src/stages/river/playbill.js';
import {ACT,createCommand} from '../../src/core/input/actions.js';
import {createRng} from '../../src/core/rng.js';
import {createColliders} from '../../src/physics/colliders.js';
import {site} from '../../src/stages/elm-city/region/kit.js';
import {concert} from '../../src/stages/river/concert.js';
import {casino} from '../../src/stages/river/casino.js';
import {places} from '../../src/stages/river/places.js';

const random=createRng(78).next;
assert.equal(new Set(deck(random)).size,52);
assert.equal(new Set(wheel).size,37);
for(let i=0;i<10;i++){
 assert.equal(wheel.reduce((n,v)=>n+roulettePay(i,0,v),0),36);
 if(i!==9)assert.equal(roulettePay(i,0,0),0);
}
assert.equal(slotPay([0,0,0]),24);assert.equal(slotPay([4,2,4]),1);
assert.equal(slotPay([0,1,4]),0);
assert.equal(total([12,25,8,4]),18);
assert.equal(blackjack([12,11],[11,10])[1],2.5);
assert.equal(blackjack([12,11],[25,10])[1],1);
assert.equal(blackjack([8,7,2],[8,11,1])[1],0);
for(const [cards,multiplier] of [
 [[8,9,10,11,12],250],[[12,0,1,2,3],50],[[0,13,26,39,11],25],[[3,16,29,4,17],9],
 [[1,2,4,5,6],6],[[12,13,1,2,3],4],[[0,13,26,2,4],3],[[1,14,2,15,7],2],
 [[9,22,1,2,3],1],[[8,21,4,3,1],0]])assert.equal(poker(cards)[1],multiplier);
for(const type of ['slots','Blackjack','Roulette','Five-card draw']){
 const wallet={chips:200,rounds:0};
 const g=gameRound(type,wallet,()=>{},random);
 for(let i=0;i<300;i++){
  if(wallet.chips<2)g.act(0);
  g.act(1);g.act(0);
  if(type==='Blackjack'&&g.phase==='hand')g.act(i%3);
  if(type==='Five-card draw'){g.act(1);g.act(4);}
  const hand=g.player.slice();g.finish();g.finish();g.tick(10);
  if(type==='Five-card draw'){
   assert.equal(g.player[1],hand[1]);assert.equal(g.player[4],hand[4]);assert.equal(new Set(g.player).size,5);
  }
  assert(wallet.chips>=0&&Number.isSafeInteger(wallet.chips));assert.equal(wallet.rounds,i+1);
 }
}
console.log('PASS rules, payouts, zero, soft aces, natural, doubles, held draws and 1,200 settlements');
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const p={coast:[],riverVenues:[],colliders:createColliders(85000,{heightAt:()=>1})};
for(const o of places.slice(2)){
 const b=site(p,o.x,o.z,o.yaw);b.a.destination=o;
 (['sun','fox'].includes(o.kind)?casino:concert)(p,o,b);
 p.riverVenues.push(b);
}
let s=createRiverSession(p);
assert.equal(s.rooms.length,14);
assert.equal(new Set([...playbill.values()].map(b=>b.path)).size,14);
const f={body:{y:1},alive:true,placement:0},cmd=createCommand();
function tick(pressed=0,enabled=true){
 cmd.pressed=pressed;return s.tick(f,cmd,1/60,enabled);
}
function move(b,u,v){
 [f.body.x,f.body.z]=b.at(u,v);f.placement++;tick();
}
for(const b of p.riverVenues){
 const a=b.a;
 if(a.cabinets){
  for(const machine of a.cabinets)for(const side of [-1,1]){
   move(b,machine.u+side*3.8,machine.v);
   assert.equal(s.target.type,'slots');assert.equal(s.target.side,side);
   assert.equal(s.target.v,machine.v);assert.equal(s.target.u,machine.u);
  }
  for(const table of a.tables){move(b,table.u,table.v+5);assert.equal(s.target.type,'table');}
  move(b,14,5);tick(ACT.horn);tick(ACT.horn);assert.equal(s.game.phase,'spin');
  a.ruin={down:true};tick();assert(!s.menu&&!s.room);
  const {rounds,chips}=s.wallet;a.ruin.down=false;s=createRiverSession(p);tick();
  assert.equal(s.wallet.rounds,rounds);assert.equal(s.wallet.chips,chips);assert(rounds>0);
 }
 move(b,0,a.concertRig.z+10);assert.equal(s.target.type,'concert');
 assert.equal(tick(ACT.horn).pressed,0);
 for(let i=0;i<1400&&!s.show.done;i++)tick(s.show.beat%8>6.6&&s.show.last!==Math.floor(s.show.beat/8)?ACT.horn:0);
 assert(s.show.done);assert.equal(s.show.hits,4);assert.equal(s.wallet.best[s.show.index],4);
 tick(ACT.taunt);assert.equal(s.show.view,1);
 tick(ACT.horn);assert.equal(s.show.hits,0);assert.equal(s.show.seconds,0);
 tick(ACT.jump);assert(!s.menu);
 assert.equal(tick(ACT.horn,false),cmd);assert(!s.target);
}
assert.equal(locate(s.rooms,{x:0,z:0,y:1}),undefined);
console.log('PASS all 288 slot faces, 22 tables, 14 acts, best scores, encore, controls, closure and persisted chips');
